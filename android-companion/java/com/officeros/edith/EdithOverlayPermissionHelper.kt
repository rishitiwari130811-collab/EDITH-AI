package com.officeros.edith

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings

/**
 * Handles explicit user-directed SYSTEM_ALERT_WINDOW permission checks and Settings navigation.
 * Never requests overlay permission automatically on first launch without user confirmation.
 */
object EdithOverlayPermissionHelper {

    fun canDrawOverlays(context: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Settings.canDrawOverlays(context)
        } else {
            true
        }
    }

    fun buildOverlayPermissionIntent(context: Context): Intent {
        return Intent(
            Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
            Uri.parse("package:${context.packageName}")
        ).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
    }

    fun openOverlayPermissionSettings(context: Context) {
        context.startActivity(buildOverlayPermissionIntent(context))
    }
}
