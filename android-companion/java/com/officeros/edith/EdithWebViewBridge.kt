package com.officeros.edith

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.webkit.JavascriptInterface
import android.webkit.WebView

/**
 * Origin-restricted WebView messaging bridge between OFFICER OS web shell and
 * the native Android EdithFloatingOverlayService.
 * Rejects calls from untrusted origins and never exposes API keys to web content.
 */
class EdithWebViewBridge(
    private val context: Context,
    private val webView: WebView,
    private val allowedOrigins: Set<String> = setOf(
        "https://officeros.app",
        "http://localhost:3000",
        "http://10.0.2.2:3000"
    )
) {

    private fun isTrustedOrigin(): Boolean {
        val currentUrl = webView.url ?: return false
        val uri = Uri.parse(currentUrl)
        val origin = "${uri.scheme}://${uri.authority}"
        return allowedOrigins.contains(origin)
    }

    @JavascriptInterface
    fun hasOverlayPermission(): Boolean {
        if (!isTrustedOrigin()) return false
        return EdithOverlayPermissionHelper.canDrawOverlays(context)
    }

    @JavascriptInterface
    fun requestOverlayPermission() {
        if (!isTrustedOrigin()) return
        EdithOverlayPermissionHelper.openOverlayPermissionSettings(context)
    }

    @JavascriptInterface
    fun startOverlayService(payloadJson: String) {
        if (!isTrustedOrigin()) return
        if (!EdithOverlayPermissionHelper.canDrawOverlays(context)) return

        val intent = Intent(context, EdithFloatingOverlayService::class.java).apply {
            action = EdithFloatingOverlayService.ACTION_START
            putExtra(EdithFloatingOverlayService.EXTRA_PAYLOAD_JSON, payloadJson)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(intent)
        } else {
            context.startService(intent)
        }
    }

    @JavascriptInterface
    fun stopOverlayService() {
        if (!isTrustedOrigin()) return
        val intent = Intent(context, EdithFloatingOverlayService::class.java).apply {
            action = EdithFloatingOverlayService.ACTION_STOP
        }
        context.startService(intent)
    }

    @JavascriptInterface
    fun syncCompanionState(payloadJson: String) {
        if (!isTrustedOrigin()) return
        if (!EdithOverlayPermissionHelper.canDrawOverlays(context)) return
        val intent = Intent(context, EdithFloatingOverlayService::class.java).apply {
            action = EdithFloatingOverlayService.ACTION_SYNC_STATE
            putExtra(EdithFloatingOverlayService.EXTRA_PAYLOAD_JSON, payloadJson)
        }
        context.startService(intent)
    }
}
