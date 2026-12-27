package com.deutschflow.app;

import android.annotation.SuppressLint;
import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import android.os.Handler;
import android.os.Looper;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.print.PrintManager;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.File;
import java.io.IOException;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

public class MainActivity extends Activity {
    private static final int RECORD_AUDIO_REQUEST_CODE = 4201;
    private static final int SYSTEM_SPEECH_REQUEST_CODE = 4202;
    private static final int MAX_RECORDING_SECONDS = 60;
    private UpdateBridge updates;
    private WebView webView;
    private WebView printWebView;
    private final Handler recordingHandler = new Handler(Looper.getMainLooper());
    private int activeRecordingPeak = 0;
    private final Runnable recordingMeter = new Runnable() {
        @Override public void run() {
            if (audioRecorder == null) return;
            try {
                int amplitude = audioRecorder.getMaxAmplitude();
                activeRecordingPeak = Math.max(activeRecordingPeak, amplitude);
                if (webView != null) {
                    int level = Math.min(100, (int) Math.round(Math.sqrt(amplitude / 32767.0) * 100));
                    webView.evaluateJavascript("window.onNativeRecordingLevel && window.onNativeRecordingLevel(" + level + ")", null);
                }
            } catch (RuntimeException ignored) { }
            recordingHandler.postDelayed(this, 250);
        }
    };
    private TextToSpeech tts;
    private SpeechRecognizer speechRecognizer;
    private MediaRecorder audioRecorder;
    private MediaPlayer audioPlayer;
    private File activeRecordingFile;
    private String activeRecordingSceneId;
    private int activeRecordingStep = -1;
    private boolean ttsReady = false;
    private boolean pendingListenRequest = false;
    private boolean pendingRecordRequest = false;
    private String pendingRecordSceneId;
    private int pendingRecordStep = -1;
    private boolean activityResumed = false;
    private String resumeRecordSceneId;
    private int resumeRecordStep = -1;
    private boolean recognitionActive = false;
    private boolean suppressNextRecognitionError = false;
    private String pendingSpeech;
    private float pendingRate = 1.0f;
    private boolean pendingPartnerVoice = false;
    private Voice standardVoice;
    private Voice partnerVoice;
    private OnBackInvokedCallback backCallback;

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        setContentView(webView);

        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int languageStatus = tts.setLanguage(Locale.GERMANY);
                ttsReady = languageStatus != TextToSpeech.LANG_MISSING_DATA
                        && languageStatus != TextToSpeech.LANG_NOT_SUPPORTED;
                standardVoice = tts.getVoice();
                partnerVoice = findPartnerVoice(tts.getVoices());
                if (ttsReady && pendingSpeech != null) {
                    speakNow(pendingSpeech, pendingRate, pendingPartnerVoice);
                    pendingSpeech = null;
                }
            }
        });

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setDefaultTextEncodingName("UTF-8");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("file".equals(uri.getScheme())) return !uri.toString().equals("file:///android_asset/www/index.html");
                if (request.isForMainFrame() && request.hasGesture() && "https".equals(uri.getScheme())
                        && isFootballBroadcaster(uri.getHost())) {
                    Intent browser = new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE);
                    try {
                        startActivity(browser);
                    } catch (ActivityNotFoundException error) {
                        Toast.makeText(MainActivity.this, "找不到可以打开网页的浏览器", Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidTTS");
        webView.addJavascriptInterface(new SpeechBridge(), "AndroidSpeech");
        webView.addJavascriptInterface(new RecordingBridge(), "AndroidRecorder");
        webView.addJavascriptInterface(new ExportBridge(), "AndroidExport");
        updates = new UpdateBridge(this, webView);
        webView.addJavascriptInterface(updates, "AndroidUpdates");
        webView.loadUrl("file:///android_asset/www/index.html");

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            backCallback = this::handleBack;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    backCallback
            );
        }
    }

    private static boolean isFootballBroadcaster(String host) {
        return "fcbayern.com".equals(host) || "www.ardsounds.de".equals(host) || "www.sportschau.de".equals(host);
    }

    public class AndroidBridge {
        @JavascriptInterface
        public void speak(String text, float rate) {
            runOnUiThread(() -> {
                if (text == null || text.trim().isEmpty()) {
                    return;
                }
                float safeRate = Math.max(0.5f, Math.min(2.0f, rate));
                if (ttsReady) {
                    speakNow(text, safeRate, false);
                } else {
                    pendingSpeech = text;
                    pendingRate = safeRate;
                    pendingPartnerVoice = false;
                }
            });
        }

        @JavascriptInterface
        public void speakPartner(String text, float rate) {
            runOnUiThread(() -> {
                if (text == null || text.trim().isEmpty()) {
                    return;
                }
                float safeRate = Math.max(0.5f, Math.min(2.0f, rate));
                if (ttsReady) {
                    speakNow(text, safeRate, true);
                } else {
                    pendingSpeech = text;
                    pendingRate = safeRate;
                    pendingPartnerVoice = true;
                }
            });
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> {
                if (tts != null) {
                    tts.stop();
                }
                pendingSpeech = null;
            });
        }
    }

    public class SpeechBridge {
        @JavascriptInterface
        public void startListening() {
            runOnUiThread(MainActivity.this::startSpeechRecognition);
        }

        @JavascriptInterface
        public void stopListening() {
            runOnUiThread(() -> {
                pendingListenRequest = false;
                if (speechRecognizer != null && recognitionActive) {
                    suppressNextRecognitionError = true;
                    recognitionActive = false;
                    speechRecognizer.cancel();
                }
            });
        }

        @JavascriptInterface
        public void startSystemInput() {
            runOnUiThread(() -> launchSystemSpeechInput(null));
        }

        @JavascriptInterface
        public void openMicrophoneSettings() {
            runOnUiThread(MainActivity.this::openApplicationSettings);
        }
    }

    public class RecordingBridge {
        @JavascriptInterface
        public void start(String sceneId, int step) {
            runOnUiThread(() -> startRecording(sceneId, step));
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> {
                pendingRecordRequest = false;
                resumeRecordSceneId = null;
                resumeRecordStep = -1;
                stopRecording(true);
            });
        }

        @JavascriptInterface
        public void cancel() {
            runOnUiThread(() -> cancelRecording(true));
        }

        @JavascriptInterface
        public void play(String sceneId, int step) {
            runOnUiThread(() -> playRecording(sceneId, step));
        }

        @JavascriptInterface
        public boolean hasRecording(String sceneId, int step) {
            File file = recordingFile(sceneId, step);
            return file != null && file.exists() && file.length() > 0;
        }

        @JavascriptInterface
        public String recordingBase64(String sceneId, int step) {
            File file = recordingFile(sceneId, step);
            if (file == null || !file.exists() || file.length() == 0 || file.length() > 2_000_000) return "";
            try {
                return Base64.encodeToString(Files.readAllBytes(file.toPath()), Base64.NO_WRAP);
            } catch (IOException error) {
                return "";
            }
        }

        @JavascriptInterface
        public String pronunciationReferenceBase64(String fileName) {
            if (fileName == null || !fileName.matches("[a-f0-9]{16}\\.mp3")) return "";
            try (InputStream input = getAssets().open("www/pronunciation-audio/" + fileName);
                 ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[8192];
                int read;
                while ((read = input.read(buffer)) != -1) {
                    output.write(buffer, 0, read);
                    if (output.size() > 500_000) return "";
                }
                return Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP);
            } catch (IOException error) {
                return "";
            }
        }

        @JavascriptInterface
        public String roleplayReferenceBase64(String fileName) {
            if (fileName == null || !fileName.matches("[a-f0-9]{16}\\.mp3")) return "";
            try (InputStream input = getAssets().open("www/audio-roleplay-practice/" + fileName);
                 ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[8192];
                int read;
                while ((read = input.read(buffer)) != -1) {
                    output.write(buffer, 0, read);
                    if (output.size() > 500_000) return "";
                }
                return Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP);
            } catch (IOException error) {
                return "";
            }
        }

        @JavascriptInterface
        public void deleteSceneRecordings(String sceneId) {
            clearSceneRecordings(sceneId);
        }
    }

    public class ExportBridge {
        @JavascriptInterface
        public void exportPdf(String html) {
            if (html == null || html.length() > 200_000) return;
            runOnUiThread(() -> {
                if (printWebView != null) printWebView.destroy();
                printWebView = new WebView(MainActivity.this);
                printWebView.getSettings().setDefaultTextEncodingName("UTF-8");
                printWebView.setWebViewClient(new WebViewClient() {
                    @Override public void onPageFinished(WebView view, String url) {
                        PrintManager manager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                        if (manager != null) manager.print("DeutschFlow 学习词表", view.createPrintDocumentAdapter("DeutschFlow 学习词表"), null);
                    }
                });
                printWebView.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
            });
        }
    }

    private File recordingFile(String sceneId, int step) {
        if (sceneId == null || !sceneId.matches("[a-z0-9-]{1,64}") || step < 0 || step > 30) {
            return null;
        }
        return new File(new File(getFilesDir(), "roleplay-recordings"), sceneId + "-" + step + ".m4a");
    }

    private void notifyRecording(String state, String message) {
        if (webView == null) return;
        String script = "window.onNativeRecordingState && window.onNativeRecordingState("
                + JSONObject.quote(state) + "," + JSONObject.quote(message) + ")";
        webView.evaluateJavascript(script, null);
    }

    private void startRecording(String sceneId, int step) {
        File destination = recordingFile(sceneId, step);
        if (destination == null) {
            notifyRecording("error", "无效的录音场景");
            return;
        }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            pendingRecordRequest = true;
            pendingRecordSceneId = sceneId;
            pendingRecordStep = step;
            notifyRecording("permission", "请允许麦克风权限，授权后将自动开始录音");
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, RECORD_AUDIO_REQUEST_CODE);
            return;
        }
        if (audioRecorder != null) {
            notifyRecording("recording", "正在录音，请说德语");
            return;
        }
        if (speechRecognizer != null && recognitionActive) {
            suppressNextRecognitionError = true;
            speechRecognizer.cancel();
            recognitionActive = false;
        }
        stopPlayback();
        File directory = destination.getParentFile();
        if (directory == null || (!directory.exists() && !directory.mkdirs())) {
            notifyRecording("error", "无法创建录音目录，请检查手机存储空间");
            return;
        }
        activeRecordingFile = new File(directory, sceneId + "-" + step + ".pending.m4a");
        activeRecordingSceneId = sceneId;
        activeRecordingStep = step;
        if (tryStartRecording(MediaRecorder.AudioSource.MIC, true)
                || tryStartRecording(MediaRecorder.AudioSource.VOICE_RECOGNITION, false)) {
            activeRecordingPeak = 0;
            recordingHandler.post(recordingMeter);
            notifyRecording("recording", "正在录音 · 最长 60 秒；再点一次结束");
        } else {
            if (activeRecordingFile != null) activeRecordingFile.delete();
            activeRecordingFile = null;
            activeRecordingSceneId = null;
            activeRecordingStep = -1;
            notifyRecording("error", "录音启动失败，请检查系统麦克风开关或是否被其他应用占用");
        }
    }

    private boolean tryStartRecording(int source, boolean setQuality) {
        try {
            audioRecorder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
                    ? new MediaRecorder(this) : new MediaRecorder();
            audioRecorder.setAudioSource(source);
            audioRecorder.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
            audioRecorder.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
            if (setQuality) {
                audioRecorder.setAudioEncodingBitRate(64000);
                audioRecorder.setAudioSamplingRate(44100);
            }
            audioRecorder.setMaxDuration(MAX_RECORDING_SECONDS * 1000);
            audioRecorder.setOutputFile(activeRecordingFile.getAbsolutePath());
            audioRecorder.setOnInfoListener((recorder, what, extra) -> {
                if (what == MediaRecorder.MEDIA_RECORDER_INFO_MAX_DURATION_REACHED) stopRecording(true);
            });
            audioRecorder.prepare();
            audioRecorder.start();
            return true;
        } catch (IOException | RuntimeException error) {
            releaseRecorder();
            if (activeRecordingFile != null) activeRecordingFile.delete();
            return false;
        }
    }

    private void stopRecording(boolean notify) {
        if (audioRecorder == null) return;
        recordingHandler.removeCallbacks(recordingMeter);
        try { activeRecordingPeak = Math.max(activeRecordingPeak, audioRecorder.getMaxAmplitude()); }
        catch (RuntimeException ignored) { }
        boolean saved = true;
        try {
            audioRecorder.stop();
        } catch (RuntimeException error) {
            saved = false;
        }
        releaseRecorder();
        File destination = recordingFile(activeRecordingSceneId, activeRecordingStep);
        boolean lowVolume = activeRecordingPeak < 500;
        if (saved && !lowVolume && activeRecordingFile != null && activeRecordingFile.length() > 0 && destination != null) {
            try {
                java.nio.file.Files.move(activeRecordingFile.toPath(), destination.toPath(),
                        java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException error) {
                saved = false;
            }
        } else {
            saved = false;
        }
        if (!saved && activeRecordingFile != null) activeRecordingFile.delete();
        activeRecordingFile = null;
        activeRecordingSceneId = null;
        activeRecordingStep = -1;
        if (notify) notifyRecording(saved ? "recorded" : lowVolume ? "low_volume" : "error",
                saved ? "录好了，可以回放或完成本轮" : lowVolume
                        ? "收音音量太低，请靠近麦克风重录；上一条录音已保留"
                        : "录音太短或保存失败，请至少说一秒再结束");
    }

    private void cancelRecording(boolean notify) {
        pendingRecordRequest = false;
        pendingRecordSceneId = null;
        pendingRecordStep = -1;
        resumeRecordSceneId = null;
        resumeRecordStep = -1;
        recordingHandler.removeCallbacks(recordingMeter);
        if (audioRecorder != null) {
            try { audioRecorder.stop(); } catch (RuntimeException ignored) { }
            releaseRecorder();
        }
        if (activeRecordingFile != null) activeRecordingFile.delete();
        activeRecordingFile = null;
        activeRecordingSceneId = null;
        activeRecordingStep = -1;
        if (notify) notifyRecording("cancelled", "已取消本次录音，上一条录音保留");
    }

    private void releaseRecorder() {
        if (audioRecorder == null) return;
        audioRecorder.release();
        audioRecorder = null;
    }

    private void playRecording(String sceneId, int step) {
        File file = recordingFile(sceneId, step);
        if (file == null || !file.exists() || file.length() == 0) {
            notifyRecording("error", "这轮还没有录音");
            return;
        }
        stopPlayback();
        try {
            audioPlayer = new MediaPlayer();
            audioPlayer.setDataSource(file.getAbsolutePath());
            audioPlayer.setOnCompletionListener(player -> {
                stopPlayback();
                notifyRecording("played", "播放完成，可继续对话");
            });
            audioPlayer.prepare();
            audioPlayer.start();
            notifyRecording("playing", "正在回放你的录音…");
        } catch (IOException | RuntimeException error) {
            stopPlayback();
            notifyRecording("error", "录音回放失败，请重新录制");
        }
    }

    private void stopPlayback() {
        if (audioPlayer == null) return;
        audioPlayer.release();
        audioPlayer = null;
    }

    private void clearSceneRecordings(String sceneId) {
        if (recordingFile(sceneId, 0) == null) return;
        File directory = new File(getFilesDir(), "roleplay-recordings");
        File[] files = directory.listFiles();
        if (files == null) return;
        for (File file : files) {
            if (file.getName().matches(java.util.regex.Pattern.quote(sceneId) + "-[0-9]+(?:\\.pending)?\\.m4a")) {
                file.delete();
            }
        }
    }

    private Voice findPartnerVoice(Set<Voice> voices) {
        if (voices == null) {
            return null;
        }
        Voice fallback = null;
        for (Voice voice : voices) {
            Locale locale = voice.getLocale();
            if (locale == null || !"de".equalsIgnoreCase(locale.getLanguage())) {
                continue;
            }
            if (fallback == null && !voice.isNetworkConnectionRequired()) {
                fallback = voice;
            }
            String name = voice.getName().toLowerCase(Locale.ROOT);
            if (name.contains("male") || name.contains("männlich")
                    || name.contains("conrad") || name.contains("stefan")
                    || name.contains("karl")) {
                return voice;
            }
        }
        return fallback;
    }

    private void speakNow(String text, float rate, boolean usePartnerVoice) {
        if (tts == null) {
            return;
        }
        tts.stop();
        Voice selectedVoice = usePartnerVoice ? partnerVoice : standardVoice;
        if (selectedVoice != null) {
            tts.setVoice(selectedVoice);
        } else {
            tts.setLanguage(Locale.GERMANY);
        }
        tts.setPitch(usePartnerVoice ? 0.94f : 1.0f);
        tts.setSpeechRate(rate);
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null,
                "deutschflow-" + UUID.randomUUID());
    }

    private void startSpeechRecognition() {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            pendingListenRequest = true;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, RECORD_AUDIO_REQUEST_CODE);
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            launchSystemSpeechInput("应用内语音识别不可用，已切换到系统语音输入");
            return;
        }
        if (speechRecognizer == null) {
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle params) {
                    notifySpeechStatus("正在听，请用德语说话…");
                }
                @Override public void onBeginningOfSpeech() { }
                @Override public void onRmsChanged(float rmsdB) { }
                @Override public void onBufferReceived(byte[] buffer) { }
                @Override public void onEndOfSpeech() { }
                @Override public void onEvent(int eventType, Bundle params) { }

                @Override
                public void onError(int error) {
                    recognitionActive = false;
                    if (suppressNextRecognitionError) {
                        suppressNextRecognitionError = false;
                        return;
                    }
                    String message;
                    if (error == SpeechRecognizer.ERROR_NO_MATCH) {
                        message = "没有听清，请再试一次";
                    } else if (error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) {
                        message = "没有检测到语音，请再试一次";
                    } else if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                        notifySpeechError("麦克风权限未开启，请打开权限设置", "settings");
                        return;
                    } else {
                        launchSystemSpeechInput("应用内识别失败，已切换到系统语音输入");
                        return;
                    }
                    notifySpeechError(message, "retry");
                }

                @Override
                public void onResults(Bundle results) {
                    recognitionActive = false;
                    sendSpeechResults(results, true);
                }

                @Override
                public void onPartialResults(Bundle partialResults) {
                    sendSpeechResults(partialResults, false);
                }
            });
        }
        if (recognitionActive) {
            notifySpeechStatus("语音识别已在运行，请直接说德语");
            return;
        }
        beginInlineSpeechRecognition();
    }

    private void beginInlineSpeechRecognition() {
        suppressNextRecognitionError = false;
        if (speechRecognizer == null) {
            launchSystemSpeechInput("应用内识别初始化失败，已切换到系统语音输入");
            return;
        }
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "de-DE");
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "de-DE");
        intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        try {
            recognitionActive = true;
            notifySpeechStatus("正在启动德语语音识别…");
            speechRecognizer.startListening(intent);
        } catch (RuntimeException error) {
            recognitionActive = false;
            launchSystemSpeechInput("应用内识别启动失败，已切换到系统语音输入");
        }
    }

    private void sendSpeechResults(Bundle bundle, boolean isFinal) {
        if (bundle == null) {
            return;
        }
        ArrayList<String> matches = bundle.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if (matches == null || matches.isEmpty()) {
            if (isFinal) {
                notifySpeechError("没有听清，请再试一次", "retry");
            }
            return;
        }
        String script = "window.onNativeSpeechResult && window.onNativeSpeechResult("
                + JSONObject.quote(matches.get(0)) + "," + isFinal + ")";
        webView.evaluateJavascript(script, null);
    }

    private void notifySpeechStatus(String message) {
        if (webView == null) {
            return;
        }
        String script = "window.onNativeSpeechStatus && window.onNativeSpeechStatus("
                + JSONObject.quote(message) + ")";
        webView.evaluateJavascript(script, null);
    }

    private void notifySpeechError(String message, String action) {
        if (webView == null) {
            return;
        }
        String script = "window.onNativeSpeechError && window.onNativeSpeechError("
                + JSONObject.quote(message) + "," + JSONObject.quote(action) + ")";
        webView.evaluateJavascript(script, null);
    }

    private void launchSystemSpeechInput(String statusMessage) {
        if (speechRecognizer != null && recognitionActive) {
            suppressNextRecognitionError = true;
            speechRecognizer.cancel();
            recognitionActive = false;
        }
        if (statusMessage != null && !statusMessage.isEmpty()) {
            notifySpeechStatus(statusMessage);
        }
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "de-DE");
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "de-DE");
        intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "请用德语回答");
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        try {
            startActivityForResult(intent, SYSTEM_SPEECH_REQUEST_CODE);
        } catch (ActivityNotFoundException error) {
            notifySpeechError("手机没有安装语音识别服务，请安装或启用系统语音助手", "settings");
        }
    }

    private void openApplicationSettings() {
        Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        intent.setData(Uri.parse("package:" + getPackageName()));
        startActivity(intent);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (updates != null && updates.result(requestCode, resultCode, data)) return;
        if (requestCode != SYSTEM_SPEECH_REQUEST_CODE) {
            return;
        }
        if (resultCode != RESULT_OK || data == null) {
            notifySpeechError("系统语音输入已取消", "retry");
            return;
        }
        ArrayList<String> matches = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (matches == null || matches.isEmpty()) {
            notifySpeechError("没有识别到德语内容，请再试一次", "retry");
            return;
        }
        String script = "window.onNativeSpeechResult && window.onNativeSpeechResult("
                + JSONObject.quote(matches.get(0)) + ",true)";
        webView.evaluateJavascript(script, null);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode != RECORD_AUDIO_REQUEST_CODE) {
            return;
        }
        boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
        if (pendingRecordRequest) {
            pendingRecordRequest = false;
            if (granted) {
                resumeRecordSceneId = pendingRecordSceneId;
                resumeRecordStep = pendingRecordStep;
                startPendingRecordingIfResumed();
            } else {
                notifyRecording("denied", "麦克风权限未开启，请在权限设置中允许录音");
            }
            pendingRecordSceneId = null;
            pendingRecordStep = -1;
            return;
        }
        if (!pendingListenRequest) return;
        if (granted && pendingListenRequest) {
            pendingListenRequest = false;
            startSpeechRecognition();
        } else {
            pendingListenRequest = false;
            notifySpeechError("麦克风权限未开启；可点“系统语音输入”，或打开权限设置", "settings");
        }
    }

    private void startPendingRecordingIfResumed() {
        if (!activityResumed || resumeRecordSceneId == null) return;
        String sceneId = resumeRecordSceneId;
        int step = resumeRecordStep;
        resumeRecordSceneId = null;
        resumeRecordStep = -1;
        startRecording(sceneId, step);
    }

    @Override
    protected void onResume() {
        super.onResume();
        activityResumed = true;
        startPendingRecordingIfResumed();
    }

    @Override
    protected void onPause() {
        activityResumed = false;
        stopRecording(true);
        stopPlayback();
        super.onPause();
    }

    private void handleBack() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        if (webView == null) {
            finish();
            return;
        }
        webView.evaluateJavascript(
                "Boolean(window.handleAppBack && window.handleAppBack())",
                handled -> {
                    if (!"true".equals(handled)) {
                        finish();
                    }
                }
        );
    }

    @Override
    protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(backCallback);
        }
        if (tts != null) {
            tts.stop();
            tts.shutdown();
        }
        if (speechRecognizer != null) {
            speechRecognizer.cancel();
            speechRecognizer.destroy();
            speechRecognizer = null;
        }
        stopRecording(false);
        recordingHandler.removeCallbacks(recordingMeter);
        stopPlayback();
        if (printWebView != null) printWebView.destroy();
        if (updates != null) updates.close();
        if (webView != null) webView.destroy();
        super.onDestroy();
    }
}
