package com.chesspot.app;

import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;

import com.getcapacitor.BridgeActivity;

/**
 * Registers ChesspotHotspotPlugin (offline Hotspot/LAN server), permits local
 * LAN ws:// traffic in WebView, and preserves the native Back button exit bridge.
 */
public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ChesspotHotspotPlugin.class);
        super.onCreate(savedInstanceState);

        final WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) {
            webView.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            webView.addJavascriptInterface(new Object() {
                @JavascriptInterface
                public void exitApp() {
                    runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            finishAffinity();
                        }
                    });
                }
            }, "ChesspotNative");
        }

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                final WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                if (wv == null) {
                    finishAffinity();
                    return;
                }
                wv.evaluateJavascript(
                        "(function(){ if (typeof window.__chesspotHandleBack === 'function') { window.__chesspotHandleBack(); return 'ok'; } return 'missing'; })()",
                        value -> {
                            if (value == null || !value.contains("ok")) {
                                finishAffinity();
                            }
                        }
                );
            }
        });
    }
}
