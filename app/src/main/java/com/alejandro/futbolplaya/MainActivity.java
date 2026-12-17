package com.alejandro.futbolplaya;

import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.graphics.Color;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.widget.TextView;
import java.io.InputStreamReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    // Stable localStorage origin for the packaged, self-contained document.
    // loadDataWithBaseURL supplies the body directly. No network permission is used.
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    private WebView game;

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        immersive();
        StringBuilder html = new StringBuilder();
        try (InputStreamReader reader = new InputStreamReader(
                getAssets().open("index.html"), StandardCharsets.UTF_8)) {
            char[] buffer = new char[8192];
            int count;
            while ((count = reader.read(buffer)) != -1) html.append(buffer, 0, count);
        } catch (IOException e) {
            TextView error = new TextView(this);
            error.setText(R.string.game_unavailable);
            setContentView(error);
            return;
        }
        game = new WebView(this);
        game.setBackgroundColor(Color.rgb(3,36,56));
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setBlockNetworkLoads(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
        });
        setContentView(game);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        game.loadDataWithBaseURL(ORIGIN, html.toString(), "text/html", "UTF-8", null);
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
    }

    @Override protected void onPause() {
        if (game != null) {
            game.evaluateJavascript("window.pauseGame && window.pauseGame()", null);
            game.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
    }

    @Override public void onBackPressed() {
        handleBack();
    }

    private void handleBack() {
        if (game == null) {
            super.onBackPressed();
            return;
        }
        game.evaluateJavascript("window.backGame && window.backGame()", result -> {
            if ("true".equals(result)) finish();
        });
    }

    @Override protected void onDestroy() {
        if (game != null) {
            if (game.getParent() instanceof ViewGroup)
                ((ViewGroup) game.getParent()).removeView(game);
            game.destroy();
            game = null;
        }
        super.onDestroy();
    }
}
