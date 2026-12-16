<script setup lang="ts">
const {
  selectedPeriod,
  funnelMode,
  managersOnShift,
  showRecommendations,
  currentKpi,
  funnelSteps,
  staffing,
  shiftLoad,
  growthWarm,
  periods,
  periodStats,
} = useReportData()

const statusLabel = computed(() => {
  if (shiftLoad.value.status === 'deficit') return 'Дефицит'
  if (shiftLoad.value.status === 'reserve') return 'Резерв'
  return 'Баланс'
})

const statusClass = computed(() => {
  if (shiftLoad.value.status === 'deficit') return 'text-coral border-coral/40 bg-coral/10'
  if (shiftLoad.value.status === 'reserve') return 'text-mint border-mint/40 bg-mint/10'
  return 'text-amber border-amber/40 bg-amber/10'
})

const maxWarm = Math.max(...Object.values(periodStats).map((p) => p.warm), 420)

function openRecommendations() {
  showRecommendations.value = true
}

function closeRecommendations() {
  showRecommendations.value = false
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') closeRecommendations()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="min-h-screen font-sans text-snow">
    <!-- 1. Hero / вердикт -->
    <header class="relative overflow-hidden border-b border-line">
      <div
        class="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,rgba(228,160,58,0.08),transparent_45%),radial-gradient(ellipse_at_bottom_right,rgba(63,173,122,0.12),transparent_55%)]"
      />
      <div class="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
        <p class="animate-rise font-display text-sm font-semibold tracking-[0.22em] text-amber uppercase">
          NovaSkill · отчёт май–август 2026
        </p>
        <h1
          class="animate-rise mt-4 max-w-3xl font-display text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
          style="animation-delay: 80ms"
        >
          Переходить на собственный отдел продаж — да.
        </h1>
        <p
          class="animate-rise mt-5 max-w-2xl text-base text-fog sm:text-lg"
          style="animation-delay: 140ms"
        >
          Поток вырос на {{ growthWarm }}% с июня по август, 64% лидов приходит вечером, первое касание —
          8&nbsp;ч&nbsp;40&nbsp;мин. Аутсорс с ~3,2 менеджерами в смене не закрывает скорость и пики запусков.
        </p>
        <div class="animate-rise mt-8 flex flex-wrap gap-3" style="animation-delay: 200ms">
          <button
            type="button"
            class="cursor-pointer rounded-md bg-amber px-5 py-3 text-sm font-semibold text-ink transition hover:bg-amber-soft"
            @click="openRecommendations"
          >
            Показать рекомендации
          </button>
          <a
            href="#staff"
            class="cursor-pointer rounded-md border border-line px-5 py-3 text-sm font-medium text-snow transition hover:border-fog/50"
          >
            Расчёт штата
          </a>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 sm:py-16 lg:space-y-20">
      <!-- 2. KPI + period switcher -->
      <section id="kpi" class="animate-rise" aria-labelledby="kpi-title">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="kpi-title" class="font-display text-2xl font-bold sm:text-3xl">
              Ключевые показатели
            </h2>
            <p class="mt-2 text-sm text-fog">Переключите месяц — KPI обновятся.</p>
          </div>
          <div class="flex flex-wrap gap-2" role="tablist" aria-label="Период">
            <button
              v-for="p in periods"
              :key="p.key"
              type="button"
              role="tab"
              class="cursor-pointer rounded-md px-3 py-2 text-sm font-medium transition"
              :class="
                selectedPeriod === p.key
                  ? 'bg-snow text-ink'
                  : 'border border-line text-fog hover:border-fog/40'
              "
              :aria-selected="selectedPeriod === p.key"
              @click="selectedPeriod = p.key"
            >
              {{ p.label }}
            </button>
          </div>
        </div>

        <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="rounded-lg border border-line bg-panel/80 p-5">
            <p class="text-xs tracking-wide text-fog uppercase">Тёплые контакты / день</p>
            <p class="mt-2 font-display text-3xl font-bold text-amber">{{ currentKpi.warm }}</p>
          </div>
          <div class="rounded-lg border border-line bg-panel/80 p-5">
            <p class="text-xs tracking-wide text-fog uppercase">Горячие заявки / день</p>
            <p class="mt-2 font-display text-3xl font-bold">{{ currentKpi.hot }}</p>
          </div>
          <div class="rounded-lg border border-line bg-panel/80 p-5">
            <p class="text-xs tracking-wide text-fog uppercase">Первое касание</p>
            <p class="mt-2 font-display text-3xl font-bold">8 ч 40 м</p>
          </div>
          <div class="rounded-lg border border-line bg-panel/80 p-5">
            <p class="text-xs tracking-wide text-fog uppercase">Ответ ≤ 15 мин</p>
            <p class="mt-2 font-display text-3xl font-bold text-coral">6%</p>
          </div>
        </div>
        <p class="mt-4 text-sm text-fog">
          За 3 рабочих часа отвечают 34%. На 66% сообщений сначала отвечает только автоматика.
        </p>
      </section>

      <!-- 3. Dynamics -->
      <section id="dynamics" aria-labelledby="dyn-title">
        <h2 id="dyn-title" class="font-display text-2xl font-bold sm:text-3xl">Динамика потока</h2>
        <p class="mt-2 max-w-2xl text-sm text-fog">
          Рост тёплых контактов июнь → август. В дни запуска — в среднем 420, пик 690; пик горячих заявок —
          86/день.
        </p>
        <div class="mt-8 space-y-4">
          <div
            v-for="p in periods"
            :key="p.key"
            class="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 sm:grid-cols-[6rem_1fr_auto]"
          >
            <span class="text-sm text-fog">{{ p.label }}</span>
            <div class="h-3 overflow-hidden rounded-full bg-panel-2">
              <div
                class="animate-grow h-full rounded-full bg-gradient-to-r from-amber to-amber-soft"
                :class="selectedPeriod === p.key ? 'opacity-100' : 'opacity-55'"
                :style="{ width: `${(periodStats[p.key].warm / maxWarm) * 100}%` }"
              />
            </div>
            <span class="w-10 text-right text-sm font-semibold tabular-nums">{{
              periodStats[p.key].warm
            }}</span>
          </div>
          <div class="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 sm:grid-cols-[6rem_1fr_auto]">
            <span class="text-sm text-sand">Запуск</span>
            <div class="h-3 overflow-hidden rounded-full bg-panel-2">
              <div
                class="h-full rounded-full bg-sand/80"
                :style="{ width: `${(420 / maxWarm) * 100}%` }"
              />
            </div>
            <span class="w-10 text-right text-sm font-semibold text-sand tabular-nums">420</span>
          </div>
        </div>
        <p class="mt-4 text-sm text-fog">
          В августе ≈ 1 горячая заявка на 9,3 тёплого контакта.
        </p>
      </section>

      <!-- 4. When flow arrives -->
      <section id="timing" aria-labelledby="timing-title">
        <h2 id="timing-title" class="font-display text-2xl font-bold sm:text-3xl">
          Когда приходит поток
        </h2>
        <div class="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div class="rounded-lg border border-line bg-panel/80 p-6">
            <p class="text-sm text-fog">Доля контактов 18:00–23:00</p>
            <p class="mt-2 font-display text-5xl font-extrabold text-amber">64%</p>
            <div class="mt-6 flex h-4 overflow-hidden rounded-full bg-panel-2">
              <div class="h-full bg-amber" style="width: 64%" />
              <div class="h-full bg-line" style="width: 36%" />
            </div>
            <div class="mt-2 flex justify-between text-xs text-fog">
              <span>Вечер</span>
              <span>Остальное время</span>
            </div>
          </div>
          <div class="space-y-4 text-sm leading-relaxed text-fog">
            <p>
              Команда работает <span class="font-semibold text-snow">7 дней в неделю</span>. Стандартный
              график 5/2 даёт 2 выходных — без вечерних смен и покрытия выходных скорость ответа не
              вырастет.
            </p>
            <p>
              Сейчас у подрядчика 12 менеджеров в штате, в смене в среднем
              <span class="font-semibold text-snow">3,2</span>, активность 6,2 ч/день, телефонная нагрузка
              120 мин исходящих гудков.
            </p>
          </div>
        </div>
      </section>

      <!-- 5. Funnel -->
      <section id="funnel" aria-labelledby="funnel-title">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="funnel-title" class="font-display text-2xl font-bold sm:text-3xl">Воронка</h2>
            <p class="mt-2 text-sm text-fog">На 100 входящих — этапы конверсии.</p>
          </div>
          <div class="flex flex-wrap gap-2" role="tablist" aria-label="Тип воронки">
            <button
              type="button"
              role="tab"
              class="cursor-pointer rounded-md px-3 py-2 text-sm font-medium transition"
              :class="
                funnelMode === 'warm'
                  ? 'bg-snow text-ink'
                  : 'border border-line text-fog hover:border-fog/40'
              "
              :aria-selected="funnelMode === 'warm'"
              @click="funnelMode = 'warm'"
            >
              Тёплые контакты
            </button>
            <button
              type="button"
              role="tab"
              class="cursor-pointer rounded-md px-3 py-2 text-sm font-medium transition"
              :class="
                funnelMode === 'hot'
                  ? 'bg-snow text-ink'
                  : 'border border-line text-fog hover:border-fog/40'
              "
              :aria-selected="funnelMode === 'hot'"
              @click="funnelMode = 'hot'"
            >
              Горячие заявки
            </button>
          </div>
        </div>

        <div class="mt-8 space-y-5">
          <div v-for="(step, i) in funnelSteps" :key="step.label">
            <div class="mb-2 flex items-baseline justify-between gap-3">
              <span class="text-sm">{{ step.label }}</span>
              <span class="font-display text-lg font-bold tabular-nums">{{ step.value }}</span>
            </div>
            <div class="h-4 overflow-hidden rounded-md bg-panel-2">
              <div
                class="animate-grow h-full rounded-md bg-mint/80"
                :style="{
                  width: `${step.value}%`,
                  animationDelay: `${i * 80}ms`,
                  opacity: 1 - i * 0.15,
                }"
              />
            </div>
          </div>
        </div>
      </section>

      <!-- 6. Staff + simulator -->
      <section id="staff" aria-labelledby="staff-title">
        <h2 id="staff-title" class="font-display text-2xl font-bold sm:text-3xl">
          Нагрузка и штат
        </h2>
        <p class="mt-2 max-w-2xl text-sm text-fog">
          Поток требует ~48 ч полезной работы в день. Один менеджер даёт ~7 ч за смену; покрытие без
          выходных — 6 смен/нед.
        </p>

        <div class="mt-8 grid gap-4 sm:grid-cols-3">
          <div class="rounded-lg border border-line bg-panel/80 p-5">
            <p class="text-xs text-fog uppercase">Потребность в день</p>
            <p class="mt-2 font-display text-3xl font-bold">{{ staffing.dailyFte }}</p>
            <p class="mt-1 text-xs text-fog">FTE ≈ 48 ÷ 7</p>
          </div>
          <div class="rounded-lg border border-line bg-panel/80 p-5">
            <p class="text-xs text-fog uppercase">Базовый штат 5/2</p>
            <p class="mt-2 font-display text-3xl font-bold text-amber">{{ staffing.baseStaff52 }}</p>
            <p class="mt-1 text-xs text-fog">ceil((FTE×7) ÷ 5)</p>
          </div>
          <div class="rounded-lg border border-line bg-panel/80 p-5">
            <p class="text-xs text-fog uppercase">Со резервом +25%</p>
            <p class="mt-2 font-display text-3xl font-bold text-mint">{{ staffing.withReserve }}</p>
            <p class="mt-1 text-xs text-fog">отпуска, болезни, пики</p>
          </div>
        </div>

        <div class="mt-8 rounded-lg border border-line bg-panel-2/60 p-5 sm:p-6">
          <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 class="font-display text-lg font-bold">Симулятор смены</h3>
              <p class="text-sm text-fog">Менеджеров в смене (сейчас у аутсорса ≈ 3,2)</p>
            </div>
            <span
              class="inline-flex w-fit rounded-md border px-3 py-1 text-sm font-semibold"
              :class="statusClass"
            >
              {{ statusLabel }}
            </span>
          </div>

          <div class="mt-6">
            <div class="mb-2 flex justify-between text-sm">
              <span>В смене: <strong class="text-snow">{{ managersOnShift.toFixed(1) }}</strong></span>
              <span class="text-fog"
                >{{ shiftLoad.loadPerPerson }} ч нагрузки / чел · ёмкость
                {{ shiftLoad.capacity }} ч</span
              >
            </div>
            <input
              v-model.number="managersOnShift"
              type="range"
              min="1"
              max="12"
              step="0.1"
              class="h-2 w-full cursor-pointer appearance-none rounded-full bg-line accent-amber"
              aria-label="Количество менеджеров в смене"
            />
            <div class="mt-2 flex justify-between text-xs text-fog">
              <span>1</span>
              <span>12</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 7. CTA recommendations -->
      <section id="recs" class="border-t border-line pt-12 pb-8" aria-labelledby="recs-title">
        <h2 id="recs-title" class="font-display text-2xl font-bold sm:text-3xl">Решение</h2>
        <p class="mt-3 max-w-2xl text-fog">
          Формат: собственный отдел на графике 5/2 с базой ~{{ staffing.baseStaff52 }} и резервом до
          ~{{ staffing.withReserve }} человек, плюс обязательные вечерние смены под 64% вечернего
          потока.
        </p>
        <button
          type="button"
          class="mt-6 cursor-pointer rounded-md bg-amber px-5 py-3 text-sm font-semibold text-ink transition hover:bg-amber-soft"
          @click="openRecommendations"
        >
          Показать рекомендации
        </button>
      </section>
    </main>

    <footer class="border-t border-line py-8 text-center text-xs text-fog">
      NovaSkill · учебные данные тестового задания · май–август 2026
    </footer>

    <!-- Modal -->
    <div
      v-if="showRecommendations"
      class="fixed inset-0 z-50 flex items-end justify-center bg-ink/70 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      @click.self="closeRecommendations"
    >
      <div
        class="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl border border-line bg-panel p-6 shadow-2xl animate-rise"
      >
        <h3 id="modal-title" class="font-display text-xl font-bold">Рекомендации руководству</h3>
        <ol class="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-fog">
          <li>
            <span class="font-semibold text-snow">Переходить на собственный отдел.</span>
            Аутсорс не обеспечивает SLA: 8 ч 40 мин до первого касания, 6% ответов за 15 минут.
          </li>
          <li>
            Штат: база <span class="text-snow">{{ staffing.baseStaff52 }}</span> на 5/2, с резервом
            <span class="text-snow">{{ staffing.withReserve }}</span> под отпуска и пики запусков (420–690
            контактов/день).
          </li>
          <li>
            Обязательные вечерние смены (18:00–23:00) — там 64% потока. Иначе рост лидов не конвертируется.
          </li>
          <li>
            Цель по скорости: человек в диалоге раньше автоматики на горячих заявках (сейчас 66% сначала
            закрывает бот).
          </li>
        </ol>
        <button
          type="button"
          class="mt-6 w-full cursor-pointer rounded-md border border-line px-4 py-3 text-sm font-medium transition hover:border-fog/50"
          @click="closeRecommendations"
        >
          Закрыть
        </button>
      </div>
    </div>
  </div>
</template>
