package com.officeros.edith

import android.animation.ValueAnimator
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.view.animation.DecelerateInterpolator
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import kotlin.math.hypot

/**
 * Native Android WindowManager overlay service using TYPE_APPLICATION_OVERLAY.
 * Renders the floating EDITH orb bubble and expandable compact panel over other apps,
 * persists position in SharedPreferences, snaps to screen edges, and communicates with
 * the existing OFFICER OS /api/edith/stream backend without embedding API secrets.
 */
class EdithFloatingOverlayService : Service() {

    companion object {
        const val ACTION_START = "com.officeros.edith.ACTION_START"
        const val ACTION_STOP = "com.officeros.edith.ACTION_STOP"
        const val ACTION_SYNC_STATE = "com.officeros.edith.ACTION_SYNC_STATE"
        const val EXTRA_PAYLOAD_JSON = "extra_payload_json"

        private const val CHANNEL_ID = "edith_overlay_channel"
        private const val NOTIFICATION_ID = 4042
        private const val PREFS_NAME = "officer_edith_native_overlay_prefs"
        private const val KEY_POS_X = "pos_x"
        private const val KEY_POS_Y = "pos_y"
    }

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private lateinit var windowManager: WindowManager
    private var rootView: FrameLayout? = null
    private var compactPanelView: LinearLayout? = null
    private var statusTextView: TextView? = null
    private lateinit var layoutParams: WindowManager.LayoutParams
    private var isExpanded = false

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                removeOverlayView()
                stopForeground(STOP_FOREGROUND_REMOVE)
                stopSelf()
                return START_NOT_STICKY
            }
            ACTION_SYNC_STATE -> {
                val payload = intent.getStringExtra(EXTRA_PAYLOAD_JSON)
                if (!payload.isNullOrBlank()) {
                    applySyncedState(payload)
                }
            }
            else -> {
                if (!EdithOverlayPermissionHelper.canDrawOverlays(this)) {
                    stopSelf()
                    return START_NOT_STICKY
                }
                startForeground(NOTIFICATION_ID, buildForegroundNotification())
                ensureOverlayAttached()
                val payload = intent?.getStringExtra(EXTRA_PAYLOAD_JSON)
                if (!payload.isNullOrBlank()) {
                    applySyncedState(payload)
                }
            }
        }
        return START_STICKY
    }

    private fun ensureOverlayAttached() {
        if (rootView != null) return

        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val displayMetrics = resources.displayMetrics
        val initialX = prefs.getInt(KEY_POS_X, displayMetrics.widthPixels - 168)
        val initialY = prefs.getInt(KEY_POS_Y, 240)

        val overlayType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        layoutParams = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = initialX
            y = initialY
        }

        val container = FrameLayout(this)
        val bubbleButton = TextView(this).apply {
            text = "EDITH"
            textSize = 11f
            setTextColor(0xFF67E8F9.toInt())
            setBackgroundColor(0xE6090F1E.toInt())
            setPadding(28, 28, 28, 28)
        }

        val panel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            visibility = View.GONE
            setBackgroundColor(0xF20B1120.toInt())
            setPadding(32, 28, 32, 28)
        }

        val statusText = TextView(this).apply {
            text = "EDITH Companion · Synced with OFFICER OS"
            textSize = 12f
            setTextColor(0xFFE2E8F0.toInt())
        }
        statusTextView = statusText

        val offSwitchBtn = TextView(this).apply {
            text = "Turn Off Overlay"
            textSize = 11f
            setTextColor(0xFFFDA4AF.toInt())
            setPadding(0, 16, 0, 0)
            setOnClickListener {
                removeOverlayView()
                stopForeground(STOP_FOREGROUND_REMOVE)
                stopSelf()
            }
        }

        panel.addView(statusText)
        panel.addView(offSwitchBtn)
        compactPanelView = panel

        container.addView(bubbleButton)
        container.addView(panel)

        attachDragAndEdgeSnapListener(bubbleButton)

        rootView = container
        windowManager.addView(container, layoutParams)
    }

    private fun attachDragAndEdgeSnapListener(handleView: View) {
        var downRawX = 0f
        var downRawY = 0f
        var startX = 0
        var startY = 0
        var dragging = false

        handleView.setOnTouchListener { _, event ->
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    downRawX = event.rawX
                    downRawY = event.rawY
                    startX = layoutParams.x
                    startY = layoutParams.y
                    dragging = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = event.rawX - downRawX
                    val dy = event.rawY - downRawY
                    if (hypot(dx, dy) > 12f) {
                        dragging = true
                        layoutParams.x = (startX + dx).toInt()
                        layoutParams.y = (startY + dy).toInt()
                        rootView?.let { windowManager.updateViewLayout(it, layoutParams) }
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (dragging) {
                        snapToNearestEdge()
                    } else {
                        togglePanelExpansion()
                    }
                    true
                }
                else -> false
            }
        }
    }

    private fun snapToNearestEdge() {
        val screenWidth = resources.displayMetrics.widthPixels
        val screenHeight = resources.displayMetrics.heightPixels
        val targetX = if (layoutParams.x + 72 < screenWidth / 2) 16 else screenWidth - 156
        val clampedY = layoutParams.y.coerceIn(96, screenHeight - 220)

        ValueAnimator.ofInt(layoutParams.x, targetX).apply {
            duration = 220L
            interpolator = DecelerateInterpolator()
            addUpdateListener { anim ->
                layoutParams.x = anim.animatedValue as Int
                layoutParams.y = clampedY
                rootView?.let { windowManager.updateViewLayout(it, layoutParams) }
            }
            start()
        }

        getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putInt(KEY_POS_X, targetX)
            .putInt(KEY_POS_Y, clampedY)
            .apply()
    }

    private fun togglePanelExpansion() {
        isExpanded = !isExpanded
        compactPanelView?.visibility = if (isExpanded) View.VISIBLE else View.GONE
    }

    private fun applySyncedState(payloadJson: String) {
        try {
            val json = JSONObject(payloadJson)
            val section = json.optString("section", "Command Center")
            val days = json.optInt("daysUntilExam", 142)
            val nextTask = json.optString("nextTask", "NDA PYQ Drill")
            statusTextView?.text = "$section · NDA ${days}d\nNext: $nextTask"
        } catch (_: Exception) {
            // ignore malformed payload
        }
    }

    fun sendAuthenticatedEdithPrompt(
        backendOrigin: String,
        bearerToken: String?,
        prompt: String,
        onComplete: (String) -> Unit
    ) {
        serviceScope.launch(Dispatchers.IO) {
            try {
                val url = URL("$backendOrigin/api/edith/stream")
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"
                    doOutput = true
                    setRequestProperty("Content-Type", "application/json")
                    if (!bearerToken.isNullOrBlank()) {
                        setRequestProperty("Authorization", "Bearer $bearerToken")
                    }
                }
                val body = JSONObject().apply {
                    put("mode", "chat")
                    put("prompt", prompt)
                }
                conn.outputStream.use { it.write(body.toString().toByteArray()) }
                val responseText = conn.inputStream.bufferedReader().use { it.readText() }
                launch(Dispatchers.Main) { onComplete(responseText) }
            } catch (e: Exception) {
                launch(Dispatchers.Main) {
                    onComplete("Uplink interrupted. Tap to retry when online.")
                }
            }
        }
    }

    private fun removeOverlayView() {
        rootView?.let {
            try {
                windowManager.removeView(it)
            } catch (_: Exception) {
            }
        }
        rootView = null
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "EDITH Tactical Companion Overlay",
                NotificationManager.IMPORTANCE_LOW
            )
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
        }
    }

    private fun buildForegroundNotification(): Notification {
        val stopIntent = Intent(this, EdithFloatingOverlayService::class.java).apply {
            action = ACTION_STOP
        }
        val stopPendingIntent = PendingIntent.getService(
            this,
            0,
            stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Notification.Builder(this, CHANNEL_ID)
        } else {
            @Suppress("DEPRECATION")
            Notification.Builder(this)
        }

        return builder
            .setContentTitle("EDITH Companion Active")
            .setContentText("Floating over apps · Tap Stop to dismiss")
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .addAction(
                Notification.Action.Builder(
                    android.R.drawable.ic_menu_close_clear_cancel,
                    "Turn Off",
                    stopPendingIntent
                ).build()
            )
            .build()
    }

    override fun onDestroy() {
        removeOverlayView()
        serviceScope.cancel()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
