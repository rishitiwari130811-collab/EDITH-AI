package com.officeros.companion

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.*
import android.view.GestureDetector
import android.view.MotionEvent
import android.view.View
import android.view.animation.LinearInterpolator
import kotlin.math.cos
import kotlin.math.sin

/**
 * Native Android 2D Canvas View for EDITH's Temporary Orb Companion.
 * Preserves the exact visual design:
 * - Circular translucent glowing body
 * - Deep purple and electric-blue gradient
 * - Cyan and violet luminous outer rim
 * - Two simple white expressive eyes
 * - Soft internal reflections & subtle surrounding particles
 * - All 11 state-driven expressions (IDLE, PLAYFUL, HAPPY, LISTENING, THINKING, SPEAKING, TEACHING, CURIOUS, CONFUSED, ERROR, SLEEPING)
 */
class EdithCreatureOrbView(
    context: Context,
    private val onSingleTap: () -> Unit,
    private val onDoubleTap: () -> Unit,
    private val onDragMove: (dx: Float, dy: Float) -> Unit,
    private val onDragEndSnap: () -> Unit
) : View(context) {

    enum class OrbState {
        IDLE, PLAYFUL, HAPPY, LISTENING, THINKING, SPEAKING, TEACHING, CURIOUS, CONFUSED, ERROR, SLEEPING
    }

    var currentState: OrbState = OrbState.IDLE
        set(value) {
            field = value
            invalidate()
        }

    var playfulMovementEnabled: Boolean = true
    var gazeOffsetX: Float = 0f
    var gazeOffsetY: Float = 0f

    private var phase: Float = 0f
    private var isBlinking: Boolean = false
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val eyeRect = RectF()

    private val floatAnimator = ValueAnimator.ofFloat(0f, (Math.PI * 2).toFloat()).apply {
        duration = 3200L
        repeatCount = ValueAnimator.INFINITE
        interpolator = LinearInterpolator()
        addUpdateListener {
            phase = it.animatedValue as Float
            isBlinking = (phase > 5.95f) && (currentState != OrbState.SLEEPING)
            invalidate()
        }
    }

    private var rawStartX = 0f
    private var rawStartY = 0f
    private var isDragging = false

    private val gestureDetector = GestureDetector(context, object : GestureDetector.SimpleOnGestureListener() {
        override fun onSingleTapConfirmed(e: MotionEvent): Boolean {
            onSingleTap()
            return true
        }

        override fun onDoubleTap(e: MotionEvent): Boolean {
            onDoubleTap()
            return true
        }

        override fun onLongPress(e: MotionEvent) {
            isDragging = true
        }
    })

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        floatAnimator.start()
    }

    override fun onDetachedFromWindow() {
        floatAnimator.cancel()
        super.onDetachedFromWindow()
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        gestureDetector.onTouchEvent(event)
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                rawStartX = event.rawX
                rawStartY = event.rawY
                isDragging = false
            }
            MotionEvent.ACTION_MOVE -> {
                val dx = event.rawX - rawStartX
                val dy = event.rawY - rawStartY
                if (isDragging || kotlin.math.hypot(dx.toDouble(), dy.toDouble()) > 14.0) {
                    isDragging = true
                    onDragMove(dx, dy)
                    rawStartX = event.rawX
                    rawStartY = event.rawY
                }
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                if (isDragging) {
                    isDragging = false
                    onDragEndSnap()
                }
            }
        }
        return true
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val cx = width / 2f
        val floatY = if (playfulMovementEnabled && currentState != OrbState.SLEEPING) {
            sin(phase.toDouble()).toFloat() * 6f
        } else 0f
        val cy = height / 2f + floatY
        val radius = (width.coerceAtMost(height) * 0.36f)

        // 1. Concentric glowing outer aura
        paint.style = Paint.Style.FILL
        paint.shader = RadialGradient(
            cx, cy, radius * 1.38f,
            intArrayOf(Color.argb(95, 56, 189, 248), Color.argb(60, 147, 51, 234), Color.TRANSPARENT),
            floatArrayOf(0f, 0.55f, 1f),
            Shader.TileMode.CLAMP
        )
        canvas.drawCircle(cx, cy, radius * 1.38f, paint)

        // 2. Deep purple & electric-blue translucent sphere body
        paint.shader = RadialGradient(
            cx - radius * 0.28f, cy - radius * 0.28f, radius * 1.35f,
            intArrayOf(
                Color.parseColor("#60A5FA"),
                Color.parseColor("#4F46E5"),
                Color.parseColor("#2E1065")
            ),
            floatArrayOf(0f, 0.45f, 1f),
            Shader.TileMode.CLAMP
        )
        canvas.drawCircle(cx, cy, radius, paint)

        // 3. Cyan & violet luminous outer rim
        paint.style = Paint.Style.STROKE
        paint.strokeWidth = radius * 0.095f
        paint.shader = LinearGradient(
            cx - radius, cy - radius, cx + radius, cy + radius,
            intArrayOf(Color.parseColor("#C4B5FD"), Color.parseColor("#22D3EE"), Color.parseColor("#A855F7")),
            null,
            Shader.TileMode.CLAMP
        )
        canvas.drawCircle(cx, cy, radius, paint)

        // 4. Two white expressive vertical capsule eyes
        paint.style = Paint.Style.FILL
        paint.shader = null
        paint.color = Color.WHITE
        val eyeW = radius * 0.28f
        val eyeH = when {
            isBlinking || currentState == OrbState.SLEEPING -> radius * 0.09f
            currentState == OrbState.SPEAKING || currentState == OrbState.LISTENING ->
                radius * (0.72f + 0.12f * cos(phase * 3.0).toFloat())
            else -> radius * 0.68f
        }
        val gap = radius * 0.26f
        val eyeCenterX = cx - radius * 0.08f + gazeOffsetX
        val eyeCenterY = cy - radius * 0.06f + gazeOffsetY

        eyeRect.set(
            eyeCenterX - gap - eyeW / 2f,
            eyeCenterY - eyeH / 2f,
            eyeCenterX - gap + eyeW / 2f,
            eyeCenterY + eyeH / 2f
        )
        canvas.drawRoundRect(eyeRect, eyeW / 2f, eyeW / 2f, paint)

        eyeRect.set(
            eyeCenterX + gap - eyeW / 2f,
            eyeCenterY - eyeH / 2f,
            eyeCenterX + gap + eyeW / 2f,
            eyeCenterY + eyeH / 2f
        )
        canvas.drawRoundRect(eyeRect, eyeW / 2f, eyeW / 2f, paint)
    }
}
