package com.alejandro.futbolplaya;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import android.graphics.Color;
public class MainActivity extends Activity {
 private WebView game;
 private void immersive(){getWindow().getDecorView().setSystemUiVisibility(5894|View.SYSTEM_UI_FLAG_LAYOUT_STABLE);}
 @Override public void onCreate(Bundle state){super.onCreate(state); immersive();game=new WebView(this);game.setBackgroundColor(Color.BLACK);game.getSettings().setJavaScriptEnabled(true);game.getSettings().setDomStorageEnabled(true);game.getSettings().setAllowFileAccess(false);game.getSettings().setAllowContentAccess(false);setContentView(game);game.loadUrl("file:///android_asset/index.html");}
 @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immersive();}
 @Override protected void onPause(){super.onPause();if(game!=null)game.evaluateJavascript("window.pauseGame && window.pauseGame()",null);}
 @Override public void onBackPressed(){if(game!=null)game.evaluateJavascript("window.backGame && window.backGame()",null);}
 @Override protected void onDestroy(){if(game!=null){game.destroy();game=null;}super.onDestroy();}
}
