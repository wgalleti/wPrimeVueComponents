import type { CalendarEventState } from './calendar'

/** Tom de um indicador (anel, barra dividida). `hatched` é a forma hachurada: "sem valor" ou "faltou". */
export type VizTone =
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'highlight'
  | 'hatched'

/** Um trecho da `WSplitBar`. Valor `<= 0` não ocupa espaço. */
export interface SplitSegment {
  value: number
  tone?: VizTone
  /** Nome do trecho: entra na descrição acessível ("12 presentes"). */
  label: string
}

/** Uma ocorrência na `WFrequencyDots`: veio, faltou, foi cancelada ou ainda não aconteceu (`null`). */
export type FrequencyState = 'present' | 'missed' | 'canceled'

/** Uma linha da `WResourceTimeline` (sala, professor, quadra). */
export interface TimelineResource {
  id: string | number
  label: string
}

/** Um bloco da `WResourceTimeline`. `state` é o mesmo vocabulário do `WCalendarGrid`. */
export interface TimelineEvent<T = Record<string, unknown>> {
  id: string | number
  resourceId: string | number
  /** ISO 8601 (sem fuso vale o local) ou Date. */
  start: string | Date
  end: string | Date
  title: string
  state?: CalendarEventState
  /** Carga livre do consumidor, devolvida no `select`. */
  data?: T
}

/** Um nível da pilha do `WStackDrawer`: ficha aberta sobre ficha. */
export interface StackDrawerItem {
  id: string | number
  label: string
}

/** Tom do `WQuestionCard`. */
export type QuestionCardTone = 'default' | 'dark' | 'soft' | 'highlight'
