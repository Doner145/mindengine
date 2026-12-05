package pe.comparataxi.service

import android.accessibilityservice.AccessibilityService
import android.annotation.SuppressLint
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView

/**
 * Panel flotante que se ve encima de Uber/Cabify/Yango/inDrive mientras se
 * compara. Se puede arrastrar si tapa algo.
 */
class OverlayPanel(
    private val service: AccessibilityService,
    private val onNext: () -> Unit,
    private val onStop: () -> Unit,
) {
    private val wm = service.getSystemService(WindowManager::class.java)
    private val density = service.resources.displayMetrics.density
    private fun dp(v: Int) = (v * density).toInt()

    private val title = text(14f, bold = true)
    private val status = text(13f)
    private val detail = text(16f, bold = true)

    private val root = LinearLayout(service).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(dp(14), dp(10), dp(14), dp(10))
        background = GradientDrawable().apply {
            setColor(0xEE1F1F1F.toInt())
            cornerRadius = dp(16).toFloat()
        }
        addView(title)
        addView(status)
        addView(detail)
        addView(
            LinearLayout(service).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.END
                setPadding(0, dp(6), 0, 0)
                addView(button("Detener", 0xFF5F5F5F.toInt(), onStop))
                addView(View(service), LinearLayout.LayoutParams(dp(8), 1))
                addView(button("Siguiente ▶", 0xFFFFC107.toInt(), onNext, dark = true))
            },
        )
    }

    private val params = WindowManager.LayoutParams(
        WindowManager.LayoutParams.WRAP_CONTENT,
        WindowManager.LayoutParams.WRAP_CONTENT,
        WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
        PixelFormat.TRANSLUCENT,
    ).apply {
        gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
        y = dp(48)
    }

    private var attached = false

    init {
        enableDrag()
    }

    fun show() {
        if (attached) return
        runCatching { wm.addView(root, params) }.onSuccess { attached = true }
    }

    fun remove() {
        if (!attached) return
        runCatching { wm.removeView(root) }
        attached = false
    }

    fun render(titleText: String, statusText: String, detailText: String?) {
        title.text = titleText
        status.text = statusText
        detail.text = detailText.orEmpty()
        detail.visibility = if (detailText.isNullOrBlank()) View.GONE else View.VISIBLE
    }

    private fun text(size: Float, bold: Boolean = false) = TextView(service).apply {
        setTextColor(0xFFFFFFFF.toInt())
        textSize = size
        maxWidth = dp(300)
        if (bold) setTypeface(typeface, Typeface.BOLD)
    }

    private fun button(label: String, color: Int, onClick: () -> Unit, dark: Boolean = false) =
        TextView(service).apply {
            text = label
            textSize = 14f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(if (dark) 0xFF000000.toInt() else 0xFFFFFFFF.toInt())
            setPadding(dp(14), dp(8), dp(14), dp(8))
            background = GradientDrawable().apply {
                setColor(color)
                cornerRadius = dp(20).toFloat()
            }
            isClickable = true
            setOnClickListener { onClick() }
        }

    @SuppressLint("ClickableViewAccessibility")
    private fun enableDrag() {
        var startX = 0
        var startY = 0
        var touchX = 0f
        var touchY = 0f
        root.setOnTouchListener { _, e ->
            when (e.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    startX = params.x
                    startY = params.y
                    touchX = e.rawX
                    touchY = e.rawY
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    params.x = startX + (e.rawX - touchX).toInt()
                    params.y = (startY + (e.rawY - touchY).toInt()).coerceAtLeast(0)
                    if (attached) runCatching { wm.updateViewLayout(root, params) }
                    true
                }
                else -> false
            }
        }
    }
}
