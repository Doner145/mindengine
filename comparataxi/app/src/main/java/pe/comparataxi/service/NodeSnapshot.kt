package pe.comparataxi.service

import android.view.accessibility.AccessibilityNodeInfo
import pe.comparataxi.core.UiNode

/** Copia el árbol de accesibilidad de otra app a [UiNode] (con límites de tamaño). */
object NodeSnapshot {
    private const val MAX_NODES = 2500
    private const val MAX_DEPTH = 60

    fun from(roots: List<AccessibilityNodeInfo>): UiNode {
        val counter = intArrayOf(0)
        return UiNode(className = "ventanas", children = roots.map { build(it, 0, counter) })
    }

    private fun build(n: AccessibilityNodeInfo, depth: Int, counter: IntArray): UiNode {
        counter[0]++
        val kids = ArrayList<UiNode>()
        if (depth < MAX_DEPTH) {
            for (i in 0 until n.childCount) {
                if (counter[0] >= MAX_NODES) break
                val c = runCatching { n.getChild(i) }.getOrNull() ?: continue
                kids += build(c, depth + 1, counter)
            }
        }
        return UiNode(
            text = n.text?.toString(),
            desc = n.contentDescription?.toString(),
            viewId = n.viewIdResourceName,
            className = n.className?.toString()?.substringAfterLast('.'),
            visible = n.isVisibleToUser,
            children = kids,
        )
    }
}
