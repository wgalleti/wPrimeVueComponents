<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import {
  WCountUp,
  WEmptyState,
  WDock,
  WFrequencyDots,
  WOccupancyRing,
  WProgressFlow,
  WQuestionCard,
  WResourceTimeline,
  WSplitBar,
  WStackDrawer,
} from '@wgalleti/primevue-components'
import HairlineFigure from '../components/HairlineFigure.vue'
import type { StackDrawerItem } from '@wgalleti/primevue-components'

const dia = (h: number, m = 0) => new Date(2026, 11, 7, h, m)
const recursos = [
  { id: 'a', label: 'Tatame 1' },
  { id: 'b', label: 'Tatame 2' },
]
const aulas = [
  { id: 1, resourceId: 'a', start: dia(7), end: dia(8), title: 'Adulto manhã', state: 'done' as const },
  { id: 2, resourceId: 'a', start: dia(18), end: dia(19), title: 'Kids' },
  { id: 3, resourceId: 'b', start: dia(18), end: dia(19, 30), title: 'Competição', state: 'attention' as const },
  { id: 4, resourceId: 'b', start: dia(19), end: dia(20), title: 'Judô', state: 'canceled' as const },
]
const placar = [
  { value: 18, tone: 'success' as const, label: 'presentes' },
  { value: 4, tone: 'hatched' as const, label: 'faltas' },
  { value: 2, tone: 'neutral' as const, label: 'justificadas' },
]
const mes = ['present', 'present', 'missed', 'present', 'canceled', 'present', 'present', null] as const

const aberta = ref(false)
const pilha = ref<StackDrawerItem[]>([])
const abrir = () => {
  pilha.value = [{ id: 1, label: 'Marina Souza' }]
  aberta.value = true
}
const empilhar = () => pilha.value.push({ id: pilha.value.length + 1, label: `Cobrança ${pilha.value.length}` })
const voltar = (i: number) => {
  pilha.value = pilha.value.slice(0, i + 1)
  if (!pilha.value.length) aberta.value = false
}
const comando = ref('')

const etapas = [
  { key: 'recebido', label: 'Recebido' },
  { key: 'separacao', label: 'Em separação' },
  { key: 'faturado', label: 'Faturado' },
  { key: 'entregue', label: 'Entregue' },
]
const etapaAtual = ref('recebido')
// Simula o servidor avançando o pedido: é o caso em que o passo muda sem a pessoa clicar nele.
const avancarEtapa = () => {
  const i = etapas.findIndex((e) => e.key === etapaAtual.value)
  etapaAtual.value = etapas[(i + 1) % etapas.length].key
}
</script>

<template>
  <div class="p-6 flex flex-col gap-8">
    <h1 class="text-2xl font-bold">Novidades visuais (2.8.0)</h1>

    <section class="grid gap-4" style="grid-template-columns: repeat(3, minmax(0, 1fr))">
      <WQuestionCard tone="dark" title="Aula agora" question="Quem está no tatame?" @click="abrir">
        <WSplitBar label="Chamada de hoje" :segments="placar" />
        <template #aside><WOccupancyRing :value="18" :total="24" label="Turma Kids" /></template>
      </WQuestionCard>
      <WQuestionCard tone="soft" title="Frequência" question="Como foi o mês?">
        <WFrequencyDots label="Maio" :values="[...mes]" />
      </WQuestionCard>
      <WQuestionCard tone="highlight" title="Alunos ativos" question="Quantos treinam?">
        <b style="font-size: 2.25rem"><WCountUp :value="128" /></b>
      </WQuestionCard>
    </section>

    <WResourceTimeline
      :resources="recursos"
      :events="aulas"
      :from="dia(6)"
      :to="dia(22)"
      :now="dia(18, 30)"
      @select="(e) => (comando = `Aula: ${e.title}`)"
    />
    <p>{{ comando }}</p>

    <section class="flex flex-col gap-4">
      <h2 class="text-xl font-bold">Estado vazio com figura viva</h2>
      <WEmptyState
        title="Nenhuma ficha arquivada"
        description="As fichas que você criar ficam guardadas aqui, por gaveta."
        action-label="Nova ficha"
        action-icon="pi pi-plus"
      >
        <template #illustration><HairlineFigure /></template>
      </WEmptyState>
    </section>

    <section class="flex flex-col gap-4">
      <h2 class="text-xl font-bold">Passo que o servidor avançou</h2>
      <WProgressFlow :steps="etapas" :current-step="etapaAtual" />
      <Button
        class="self-start"
        severity="secondary"
        label="Simular avanço do servidor"
        @click="avancarEtapa"
      />
    </section>

    <Button label="Abrir gaveta" @click="abrir" />
    <WStackDrawer v-model:visible="aberta" :stack="pilha" root-label="Alunos" @navigate="voltar">
      <Button label="Abrir cobrança" @click="empilhar" />
    </WStackDrawer>

    <WDock shortcut="Ctrl K" @command="comando = 'Paleta'" @menu="comando = 'Menu'">
      <template #context><b>18</b> presentes</template>
    </WDock>
  </div>
</template>
