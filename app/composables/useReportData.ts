export type PeriodKey = 'june' | 'july' | 'august'
export type FunnelMode = 'warm' | 'hot'
export type ShiftStatus = 'deficit' | 'balance' | 'reserve'

export const periods = [
  { key: 'june' as const, label: 'Июнь' },
  { key: 'july' as const, label: 'Июль' },
  { key: 'august' as const, label: 'Август' },
]

export const periodStats = {
  june: { warm: 92, hot: 9 },
  july: { warm: 127, hot: 14 },
  august: { warm: 176, hot: 30 },
} as const

export const funnelByMode = {
  warm: [
    { label: 'Начало диалога', value: 64 },
    { label: 'Оформление заявки / звонок', value: 18 },
    { label: 'Оплата / запись', value: 7 },
  ],
  hot: [
    { label: 'Начало диалога', value: 82 },
    { label: 'Оформление заявки / звонок', value: 61 },
    { label: 'Оплата / запись', value: 43 },
  ],
} as const

/** 48 ч полезной работы / день, 7 ч на менеджера */
export const DAILY_WORK_HOURS = 48
export const HOURS_PER_MANAGER = 7
export const SHIFTS_PER_WEEK = 6

export function calcStaffing() {
  const dailyFte = DAILY_WORK_HOURS / HOURS_PER_MANAGER
  const weeklyShifts = dailyFte * 7
  const baseStaff52 = Math.ceil(weeklyShifts / 5)
  const withReserve = Math.ceil(baseStaff52 * 1.25)
  return {
    dailyFte: Math.round(dailyFte * 100) / 100,
    weeklyShifts: Math.round(weeklyShifts * 10) / 10,
    baseStaff52,
    withReserve,
  }
}

export function calcShiftLoad(managersOnShift: number) {
  const capacity = managersOnShift * HOURS_PER_MANAGER
  const loadPerPerson = managersOnShift > 0 ? DAILY_WORK_HOURS / managersOnShift : Infinity
  let status: ShiftStatus = 'balance'
  if (capacity < DAILY_WORK_HOURS * 0.9) status = 'deficit'
  else if (capacity > DAILY_WORK_HOURS * 1.1) status = 'reserve'

  return {
    capacity: Math.round(capacity * 10) / 10,
    loadPerPerson: Math.round(loadPerPerson * 10) / 10,
    status,
  }
}

export function useReportData() {
  const selectedPeriod = useState<PeriodKey>('report-period', () => 'august')
  const funnelMode = useState<FunnelMode>('funnel-mode', () => 'warm')
  const managersOnShift = useState<number>('managers-shift', () => 3.2)
  const showRecommendations = useState<boolean>('show-recs', () => false)

  const currentKpi = computed(() => periodStats[selectedPeriod.value])
  const funnelSteps = computed(() => funnelByMode[funnelMode.value])
  const staffing = computed(() => calcStaffing())
  const shiftLoad = computed(() => calcShiftLoad(managersOnShift.value))

  const growthWarm = computed(() => {
    const from = periodStats.june.warm
    const to = periodStats.august.warm
    return Math.round(((to - from) / from) * 100)
  })

  return {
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
  }
}
