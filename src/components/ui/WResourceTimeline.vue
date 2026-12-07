<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { CalendarEventState } from '@/types/calendar'
import type { TimelineEvent, TimelineResource } from '@/types/viz'

/**
 * Linha do tempo por recurso: uma fila por sala, professor ou quadra e os blocos do dia sobre a
 * régua de horas. Controlada: o app dá `events` e ouve `select`. Blocos que se sobrepõem no
 * mesmo recurso descem para outra faixa. Pensada para um dia (a régua marca horas cheias).
 * Abre rolada para o "agora" (`now`), sem animação se o usuário pede menos movimento.
 */
const props = withDefaults(
  defineProps<{
    resources: TimelineResource[]
    events: TimelineEvent[]
    /** Início da régua. */
    from: string | Date
    /** Fim da régua. */
    to: string | Date
    /** Instante atual: desenha a linha do "agora" e define a rolagem inicial. */
    now?: string | Date
    /** Nome da região rolável. */
    label?: string
    /** Texto quando não há recursos. */
    emptyLabel?: string
  }>(),
  { label: 'Linha do tempo', emptyLabel: 'Nada para mostrar' },
)

const emit = defineEmits<{
  /** Clique ou Enter/Espaço num bloco. */
  select: [event: TimelineEvent]
}>()

defineSlots<{
  /** Conteúdo de um bloco; sem ele: ícone de estado e título. */
  event?: (props: { event: TimelineEvent }) => unknown
}>()

const STATE_ICON: Partial<Record<CalendarEventState, string>> = {
  done: 'pi pi-check',
  missed: 'pi pi-ban',
  attention: 'pi pi-exclamation-circle',
}

/** Largura mínima de um bloco, em % da régua: abaixo disso o título não se lê. */
const MIN_PCT = 12

const ms = (v: string | Date) => new Date(v).getTime()
const inicio = computed(() => ms(props.from))
const duracao = computed(() => Math.max(1, ms(props.to) - inicio.value))
const pct = (v: string | Date) => ((ms(v) - inicio.value) / duracao.value) * 100
const hora = (v: string | Date) =>
  new Date(v).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

const horas = computed(() => {
  const marcas: { label: string; left: number }[] = []
  const t = new Date(inicio.value)
  if (t.getMinutes() || t.getSeconds() || t.getMilliseconds()) t.setHours(t.getHours() + 1, 0, 0, 0)
  for (; t.getTime() <= ms(props.to); t.setHours(t.getHours() + 1)) {
    marcas.push({ label: hora(t), left: pct(t) })
  }
  return marcas
})

const agora = computed(() => {
  if (!props.now) return null
  const p = pct(props.now)
  return p >= 0 && p <= 100 ? p : null
})

/** Faixas por recurso: o bloco vai para a primeira faixa cujo último bloco já terminou. */
const linhas = computed(() =>
  props.resources.map((recurso) => {
    const doRecurso = props.events
      .filter((e) => e.resourceId === recurso.id)
      .sort((a, b) => ms(a.start) - ms(b.start))
    const fins: number[] = []
    const blocos = doRecurso.map((evento) => {
      const esquerda = Math.max(0, pct(evento.start))
      // shortcut: bloco curto cresce até MIN_PCT para o título caber; a proporção de tempo só é exata acima disso.
      const largura = Math.min(100 - esquerda, Math.max(MIN_PCT, pct(evento.end) - esquerda))
      let faixa = fins.findIndex((fim) => fim <= esquerda)
      if (faixa < 0) faixa = fins.length
      fins[faixa] = esquerda + largura
      return { evento, faixa, esquerda, largura }
    })
    return { recurso, blocos, faixas: Math.max(1, fins.length) }
  }),
)

const nome = (evento: TimelineEvent, recurso: TimelineResource) =>
  `${evento.title}, ${recurso.label}, ${hora(evento.start)} às ${hora(evento.end)}`

const rolavel = ref<HTMLElement | null>(null)
onMounted(() => {
  const el = rolavel.value
  if (!el || agora.value === null || typeof el.scrollTo !== 'function') return
  const reduzido =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const alvo = (el.scrollWidth * agora.value) / 100 - el.clientWidth / 3
  el.scrollTo({ left: Math.max(0, alvo), behavior: reduzido ? 'auto' : 'smooth' })
})
</script>

<template>
  <div ref="rolavel" class="w-resource-timeline" role="region" :aria-label="label" tabindex="0">
    <p v-if="!resources.length" class="w-resource-timeline__empty">{{ emptyLabel }}</p>
    <div v-else class="w-resource-timeline__plane">
      <div class="w-resource-timeline__row w-resource-timeline__row--head">
        <span class="w-resource-timeline__name" />
        <div class="w-resource-timeline__track" aria-hidden="true">
          <span
            v-for="h in horas"
            :key="h.label"
            class="w-resource-timeline__hour"
            :style="{ '--w-tl-left': `${h.left}%` }"
          >
            {{ h.label }}
          </span>
        </div>
      </div>

      <div v-for="linha in linhas" :key="linha.recurso.id" class="w-resource-timeline__row">
        <span class="w-resource-timeline__name">{{ linha.recurso.label }}</span>
        <div class="w-resource-timeline__track">
          <span
            v-if="agora !== null"
            class="w-resource-timeline__now"
            :style="{ '--w-tl-left': `${agora}%` }"
            aria-hidden="true"
          />
          <button
            v-for="b in linha.blocos"
            :key="b.evento.id"
            type="button"
            class="w-resource-timeline__event"
            :class="b.evento.state ? `w-resource-timeline__event--${b.evento.state}` : ''"
            :style="{
              '--w-tl-left': `${b.esquerda}%`,
              '--w-tl-span': `${b.largura}%`,
              '--w-tl-lane': b.faixa + 1,
            }"
            :aria-label="nome(b.evento, linha.recurso)"
            :title="nome(b.evento, linha.recurso)"
            @click="emit('select', b.evento)"
          >
            <slot name="event" :event="b.evento">
              <i
                v-if="b.evento.state && STATE_ICON[b.evento.state]"
                :class="['w-resource-timeline__state', STATE_ICON[b.evento.state]]"
                aria-hidden="true"
              />
              <span class="w-resource-timeline__title">{{ b.evento.title }}</span>
            </slot>
          </button>
        </div>
      </div>
      <span v-if="agora !== null && now" class="w-resource-timeline__sr"
        >Agora: {{ hora(now) }}</span
      >
    </div>
  </div>
</template>
