package com.deutschflow.app;

import android.app.Activity;
import android.content.*;
import android.content.pm.*;
import android.net.*;
import android.provider.Settings;
import android.util.AtomicFile;
import android.webkit.*;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;
import javax.net.ssl.HttpsURLConnection;

final class UpdateBridge {
    private final Activity host;
    private final WebView page;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final AtomicFile snapshot;
    private static final int SAVE = 821, LOAD = 822, ALLOW = 823, LIMIT = 12 * 1024 * 1024;
    private String exportData;
    private String version, digest, downloadUrl;
    private long size;
    private volatile boolean closed;

    UpdateBridge(Activity a, WebView view) {
        host = a;
        page = view;
        snapshot = new AtomicFile(new File(a.getNoBackupFilesDir(), "before-update.json"));
    }
    void close() { closed = true; worker.shutdownNow(); }
    private void event(String type, String text) {
        host.runOnUiThread(() -> {
            if (!closed) page.evaluateJavascript("window.updateEvent(" + JSONObject.quote(type)
                + "," + JSONObject.quote(text) + ")", null);
        });
    }
    private static String read(InputStream stream, int limit) throws IOException {
        try (InputStream input = stream; ByteArrayOutputStream bytes = new ByteArrayOutputStream()) {
            byte[] b = new byte[16384];
            int n;
            while ((n = input.read(b)) != -1) {
                if (bytes.size() + n > limit) throw new IOException();
                bytes.write(b, 0, n);
            }
            return bytes.toString("UTF-8");
        }
    }
    private HttpsURLConnection connect(String address) throws IOException {
        URL url = new URL(address);
        for (int i = 0; i < 5; i++) {
            String domain = url.getHost();
            if (!"https".equals(url.getProtocol()) || !(domain.equals("api.github.com")
                || domain.equals("github.com") || domain.endsWith(".githubusercontent.com"))) throw new IOException();
            HttpsURLConnection c = (HttpsURLConnection)url.openConnection();
            c.setConnectTimeout(12000);
            c.setReadTimeout(25000);
            c.setUseCaches(false);
            c.setInstanceFollowRedirects(false);
            c.setRequestProperty("User-Agent", "DeutschFlow-Android");
            int code = c.getResponseCode();
            if (code == 200) return c;
            String next = c.getHeaderField("Location");
            c.disconnect();
            if (code == 404) throw new FileNotFoundException();
            if (code < 300 || code >= 400 || next == null) throw new IOException();
            url = new URL(url, next);
        }
        throw new IOException();
    }
    @JavascriptInterface public void check(String repo) {
        worker.execute(() -> {
            version = null;
            try {
                if (!repo.matches("[a-zA-Z0-9-]+/[a-zA-Z0-9_][a-zA-Z0-9_.-]*")) throw new JSONException("repo");
                HttpsURLConnection c = connect("https://api.github.com/repos/" + repo + "/releases/latest");
                JSONObject release;
                try { release = new JSONObject(read(c.getInputStream(), 1024 * 1024)); }
                finally { c.disconnect(); }
                String tag = release.getString("tag_name");
                if (!tag.matches("v[0-9]+\\.[0-9]+\\.[0-9]+")) throw new JSONException("tag");
                String v = tag.substring(1);
                String current = host.getPackageManager().getPackageInfo(host.getPackageName(), 0).versionName;
                String[] a = v.split("\\."), b = current.split("\\.");
                int diff = 0;
                for (int i=0; i<3 && diff==0; i++) diff = Integer.compare(Integer.parseInt(a[i]), Integer.parseInt(b[i]));
                if (diff <= 0) { event("current", "已是最新版本"); return; }
                JSONArray files = release.getJSONArray("assets");
                for (int i=0; i<files.length(); i++) {
                    JSONObject asset = files.getJSONObject(i);
                    String name = asset.getString("name");
                    if (!name.equals("DeutschFlow_" + tag + "_debug.apk") && !name.equals("DeutschFlow_" + tag + ".apk")) continue;
                    size = asset.getLong("size");
                    digest = asset.getString("digest");
                    if (size <= 0 || size > 300L*1024*1024 || !digest.matches("sha256:[a-fA-F0-9]{64}")) throw new JSONException("asset");
                    downloadUrl = "https://github.com/" + repo + "/releases/download/" + tag + "/" + name;
                    version = v;
                    File cached = UpdateProvider.file(host);
                    boolean ready = cached.length() == size && valid(cached);
                    event("release", new JSONObject().put("version",v).put("size",size)
                        .put("notes",release.optString("body","")).put("ready",ready).toString());
                    return;
                }
                event("error","发布页缺少匹配的安卓安装包");
            } catch (FileNotFoundException e) { event("error","未找到公开正式版本，请核对仓库或等待发布"); }
            catch (JSONException | NumberFormatException e) { event("error","发布信息不完整，请检查版本标签和文件校验值"); }
            catch (Exception e) { event("error","无法连接 GitHub，请稍后重试"); }
        });
    }
    private boolean wifi() {
        ConnectivityManager cm = host.getSystemService(ConnectivityManager.class);
        NetworkCapabilities n = cm.getNetworkCapabilities(cm.getActiveNetwork());
        return n != null && n.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) && !cm.isActiveNetworkMetered();
    }
    @SuppressWarnings("deprecation")
    private boolean valid(File file) {
        try {
            if (version == null || file.length() != size) return false;
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            try (InputStream in = new FileInputStream(file)) {
                int n;
                byte[] block = new byte[65536];
                while ((n=in.read(block)) != -1) sha.update(block,0,n);
            }
            StringBuilder actual = new StringBuilder("sha256:");
            for (byte b : sha.digest()) actual.append(String.format(Locale.ROOT,"%02x",b & 255));
            if (!digest.equalsIgnoreCase(actual.toString())) return false;
            PackageManager pm = host.getPackageManager();
            int flags = android.os.Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
            PackageInfo old = pm.getPackageInfo(host.getPackageName(), flags);
            PackageInfo next = pm.getPackageArchiveInfo(file.getPath(), flags);
            if (next == null || !old.packageName.equals(next.packageName) || !version.equals(next.versionName)) return false;
            if (android.os.Build.VERSION.SDK_INT >= 28) {
                return next.getLongVersionCode() > old.getLongVersionCode() && old.signingInfo != null && next.signingInfo != null
                    && old.signingInfo.getApkContentsSigners().length > 0
                    && Arrays.equals(old.signingInfo.getApkContentsSigners(),next.signingInfo.getApkContentsSigners());
            }
            return next.versionCode > old.versionCode && old.signatures != null && old.signatures.length > 0
                && Arrays.equals(old.signatures,next.signatures);
        } catch (Exception e) { return false; }
    }
    @JavascriptInterface public void download(boolean automatic) {
        worker.execute(() -> {
            if (version == null) { event("error","请重新检查更新"); return; }
            File tmp = new File(host.getCacheDir(),"update.part");
            try {
                for (int attempt=0; attempt<2; attempt++) {
                    if (automatic && !wifi()) { event("waiting","请连接非计费 Wi-Fi 或手动下载"); return; }
                    HttpsURLConnection c = null;
                    try {
                        c = connect(downloadUrl);
                        try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(tmp)) {
                            byte[] buf = new byte[65536];
                            long count = 0;
                            int n, last = -1;
                            while ((n = in.read(buf)) != -1) {
                                count += n;
                                if (closed || count > size) throw new IOException();
                                int pct = (int)(count * 100 / size);
                                if (pct != last) {
                                    if (automatic && !wifi()) { event("waiting","网络已切换，自动下载停止"); return; }
                                    event("progress","正在下载 " + pct + "%");
                                    last = pct;
                                }
                                out.write(buf,0,n);
                            }
                            if (count != size) throw new IOException();
                        }
                        break;
                    } catch (IOException e) { if (attempt == 1 || closed) throw e; }
                    finally { if (c != null) c.disconnect(); }
                }
                if (!valid(tmp)) { event("waiting","安装包校验失败，已阻止安装"); return; }
                if (!tmp.renameTo(UpdateProvider.file(host))) throw new IOException();
                event("ready","校验通过，可以安装");
            } catch (Exception e) { event("waiting","下载失败，请检查网络和剩余空间后重试"); }
            finally { tmp.delete(); }
        });
    }
    @JavascriptInterface public void install(String data) {
        worker.execute(() -> {
            if (!valid(UpdateProvider.file(host))) { event("waiting","安装包失效，请重新下载"); return; }
            try {
                if (!"DeutschFlow".equals(new JSONObject(data).getString("app"))) throw new IOException();
                FileOutputStream out = snapshot.startWrite();
                try { out.write(data.getBytes(StandardCharsets.UTF_8)); snapshot.finishWrite(out); }
                catch (IOException e) { snapshot.failWrite(out); throw e; }
                host.runOnUiThread(this::launch);
            } catch (Exception e) { event("ready","备份失败，已停止安装，请检查存储空间"); }
        });
    }
    private void launch() {
        if (closed) return;
        try {
            if (!host.getPackageManager().canRequestPackageInstalls()) {
                event("ready","已备份。请允许安装此来源的应用，返回后再次点安装");
                host.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + host.getPackageName())),ALLOW);
                return;
            }
            host.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateProvider.uri(host),
                "application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
            event("ready","已备份，请在系统界面确认安装");
        } catch (Exception e) { event("ready","无法打开安装界面，请检查系统权限"); }
    }
    @JavascriptInterface public void backup(String data) {
        host.runOnUiThread(() -> {
            exportData = data;
            try { host.startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/json").putExtra(Intent.EXTRA_TITLE,"DeutschFlow-"+System.currentTimeMillis()+".json"),SAVE); }
            catch (Exception e) { exportData = null; event("notice","无法打开文件选择器"); }
        });
    }
    @JavascriptInterface public void restore(boolean local) {
        if (local) worker.execute(() -> {
            try { event("import",read(snapshot.openRead(),LIMIT)); }
            catch (Exception e) { event("notice","未找到安装前备份"); }
        });
        else host.runOnUiThread(() -> {
            try { host.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("*/*"),LOAD); }
            catch (Exception e) { event("notice","无法打开文件选择器"); }
        });
    }
    boolean result(int request, int result, Intent intent) {
        if (request == ALLOW) return true;
        if (request != SAVE && request != LOAD) return false;
        String data = exportData;
        exportData = null;
        if (result != Activity.RESULT_OK || intent == null || intent.getData() == null) return true;
        Uri uri = intent.getData();
        if (!"content".equals(uri.getScheme())) return true;
        worker.execute(() -> {
            try {
                ContentResolver cr = host.getContentResolver();
                if (request == LOAD) event("import",read(cr.openInputStream(uri),LIMIT));
                else {
                    try (OutputStream out = cr.openOutputStream(uri,"wt")) { out.write(data.getBytes(StandardCharsets.UTF_8)); }
                    event("notice","备份已保存");
                }
            } catch (Exception e) { event("notice","文件读写失败，请重试或换一个位置"); }
        });
        return true;
    }
}
