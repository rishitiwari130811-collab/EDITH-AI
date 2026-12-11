package com.officeros.companion

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.view.Gravity
import android.view.WindowManager

/**
 * Native Android System Overlay Service (TYPE_APPLICATION_OVERLAY).
 * Respects Android lifecycle, battery, foreground-service, and explicit overlay permission.
 */
class EdithOverlayService : Service() {
    private var windowManager: WindowManager? = null
    private var orbView: EdithCreatureOrbView? = null
    private var layoutParams: WindowManager.LayoutParams? = null

    override fun onCreate() {
        super.onCreate()
        startForegroundIfRequired()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        // Explicit overlay permission gate
        if (!Settings.canDrawOverlays(this)) {
            stopSelf()
            return START_NOT_STICKY
        }

        if (orbView == null) {
            windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
            val overlayType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            } else {
                @Suppress("DEPRECATION")
                WindowManager.LayoutParams.TYPE_PHONE
            }

            val sizePx = (76 * resources.displayMetrics.density).toInt()
            layoutParams = WindowManager.LayoutParams(
                sizePx,
                sizePx,
                overlayType,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                        WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                PixelFormat.TRANSLUCENT
            ).apply {
                gravity = Gravity.TOP or Gravity.START
                x = resources.displayMetrics.widthPixels - sizePx - 24
                y = (180 * resources.displayMetrics.density).toInt()
            }

            orbView = EdithCreatureOrbView(
                context = this,
                onSingleTap = {
                    // Expand Touch-to-Action Command Center inside Officer OS
                    val launchIntent = packageManager.getLaunchIntentForPackage(packageName)?.apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                        putExtra("EDITH_OPEN_COMMAND_PANEL", true)
                    }
                    if (launchIntent != null) startActivity(launchIntent)
                },
                onDoubleTap = {
                    orbView?.currentState = if (orbView?.currentState == EdithCreatureOrbView.OrbState.LISTENING) {
                        EdithCreatureOrbView.OrbState.IDLE
                    } else {
                        EdithCreatureOrbView.OrbState.LISTENING
                    }
                },
                onDragMove = { dx, dy ->
                    layoutParams?.let { lp ->
                        lp.x = (lp.x + dx.toInt()).coerceIn(0, resources.displayMetrics.widthPixels - sizePx)
                        lp.y = (lp.y + dy.toInt()).coerceIn(96, resources.displayMetrics.heightPixels - sizePx - 120)
                        windowManager?.updateViewLayout(orbView, lp)
                    }
                },
                onDragEndSnap = {
                    layoutParams?.let { lp ->
                        val screenW = resources.displayMetrics.widthPixels
                        lp.x = if (lp.x + sizePx / 2 < screenW / 2) 16 else screenW - sizePx - 16
                        windowManager?.updateViewLayout(orbView, lp)
                    }
                }
            )

            windowManager?.addView(orbView, layoutParams)
        }

        // Sync state if passed via intent extras
        intent?.getStringExtra("ORB_STATE")?.let { stateName ->
            runCatching {
                orbView?.currentState = EdithCreatureOrbView.OrbState.valueOf(stateName)
            }
        }

        return START_STICKY
    }

    private fun startForegroundIfRequired() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channelId = "edith_companion_overlay_channel"
            val channel = NotificationChannel(
                channelId,
                "EDITH Floating Orb Companion",
                NotificationManager.IMPORTANCE_LOW
            )
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
            val notification = Notification.Builder(this, channelId)
                .setContentTitle("EDITH Orb Companion Active")
                .setContentText("Tap orb for Touch-to-Action Command Center or revoke anytime.")
                .setSmallIcon(android.R.drawable.ic_dialog_info)
                .build()
            startForeground(1042, notification)
        }
    }

    override fun onDestroy() {
        orbView?.let { windowManager?.removeView(it) }
        orbView = null
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
