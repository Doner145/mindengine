package pe.comparataxi.core

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

enum class ResultStatus { PENDING, READING, FOUND, NOT_FOUND, NOT_INSTALLED, SKIPPED }

data class AppResult(
    val app: RideApp,
    val status: ResultStatus = ResultStatus.PENDING,
    val options: List<PriceOption> = emptyList(),
    val manualPrice: Double? = null,
    val usedDeepLink: Boolean = false,
) {
    val bestOption: PriceOption? get() = options.minByOrNull { it.amount }
    val price: Double? get() = manualPrice ?: bestOption?.amount
}

data class ComparisonState(
    val running: Boolean = false,
    val finished: Boolean = false,
    val from: Place? = null,
    val to: Place? = null,
    val order: List<RideApp> = emptyList(),
    val index: Int = 0,
    val results: Map<RideApp, AppResult> = emptyMap(),
) {
    val currentApp: RideApp? get() = if (running) order.getOrNull(index) else null

    /** Resultados ordenados: primero los que tienen precio, del más barato al más caro. */
    val sorted: List<AppResult>
        get() = order.mapNotNull { results[it] }.sortedWith(
            compareBy<AppResult> { it.status == ResultStatus.NOT_INSTALLED }
                .thenBy(nullsLast()) { it.price },
        )
}

/** Estado compartido entre el servicio de accesibilidad y la pantalla principal. */
object Comparison {
    private val _state = MutableStateFlow(ComparisonState())
    val state: StateFlow<ComparisonState> = _state.asStateFlow()

    fun start(from: Place, to: Place, apps: List<RideApp>) {
        _state.value = ComparisonState(
            running = true,
            from = from,
            to = to,
            order = apps,
            results = apps.associateWith { AppResult(it) },
        )
    }

    fun update(app: RideApp, f: (AppResult) -> AppResult) {
        _state.update { s ->
            val cur = s.results[app] ?: return@update s
            s.copy(results = s.results + (app to f(cur)))
        }
    }

    /** Pasa a la siguiente app. Devuelve false si ya no quedan. */
    fun next(): Boolean {
        val s = _state.updateAndGet { it.copy(index = it.index + 1) }
        return s.index < s.order.size
    }

    fun finish() = _state.update { it.copy(running = false, finished = true) }

    fun cancel() = _state.update { s ->
        s.copy(
            running = false,
            finished = true,
            results = s.results.mapValues { (_, r) ->
                if (r.status == ResultStatus.PENDING || r.status == ResultStatus.READING) {
                    r.copy(status = if (r.options.isNotEmpty()) ResultStatus.FOUND else ResultStatus.SKIPPED)
                } else {
                    r
                }
            },
        )
    }

    fun setManualPrice(app: RideApp, price: Double?) = update(app) { it.copy(manualPrice = price) }

    fun clear() {
        _state.value = ComparisonState()
    }

    private inline fun <T> MutableStateFlow<T>.updateAndGet(f: (T) -> T): T {
        while (true) {
            val prev = value
            val next = f(prev)
            if (compareAndSet(prev, next)) return next
        }
    }
}
