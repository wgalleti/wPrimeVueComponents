<script setup lang="ts">
import { ref } from 'vue'
import InputNumber from 'primevue/inputnumber'
import ToggleSwitch from 'primevue/toggleswitch'
import { WMapSelect, formatRadius } from '@wgalleti/primevue-components'
import type { MapSelectFeature, MapSelectId, MapSelectPoint } from '@wgalleti/primevue-components'

function quadra(lng: number, lat: number, w: number, h: number): MapSelectFeature['geometria'] {
  return {
    type: 'Polygon',
    coordinates: [
      [
        [lng, lat],
        [lng + w, lat],
        [lng + w, lat - h],
        [lng, lat - h],
        [lng, lat],
      ],
    ],
  }
}

const talhoes: MapSelectFeature[] = [
  { id: 'P41', nome: 'P41', area: 82, geometria: quadra(-52.852, -27.856, 0.009, 0.007) },
  { id: 'P42', nome: 'P42', area: 160, geometria: quadra(-52.843, -27.856, 0.01, 0.007) },
  { id: 'P43', nome: 'P43', area: 74, geometria: quadra(-52.833, -27.856, 0.009, 0.007) },
]

const selecionados = ref<MapSelectId[]>([])
const ponto = ref<MapSelectPoint | null>({ lat: -27.8595, lng: -52.8435 })
const raio = ref<number | null>(350)
const editavel = ref(true)
const pulsar = ref(true)

// O mapa não tem teclado: estes campos são o caminho acessível para o mesmo valor.
function setLat(lat: number | null) {
  if (lat != null && ponto.value) ponto.value = { ...ponto.value, lat }
}
function setLng(lng: number | null) {
  if (lng != null && ponto.value) ponto.value = { ...ponto.value, lng }
}
</script>

<template>
  <div class="mx-auto flex max-w-5xl flex-col gap-4 p-6">
    <h1 class="text-xl font-semibold">Ponto de medição e raio</h1>
    <p>
      Clique no mapa (inclusive sobre um talhão) para posicionar o ponto, arraste o marcador e a alça
      da borda leste para mudar o raio. Raio atual: <strong>{{ raio ? formatRadius(raio) : '—' }}</strong>
    </p>

    <div class="flex flex-wrap items-center gap-4">
      <label class="flex items-center gap-2"><ToggleSwitch v-model="editavel" /> Editável</label>
      <label class="flex items-center gap-2"><ToggleSwitch v-model="pulsar" /> Pulsar</label>
      <label class="flex items-center gap-2">
        Latitude
        <InputNumber
          :model-value="ponto?.lat ?? null"
          :min-fraction-digits="5"
          :max-fraction-digits="6"
          @update:model-value="setLat"
        />
      </label>
      <label class="flex items-center gap-2">
        Longitude
        <InputNumber
          :model-value="ponto?.lng ?? null"
          :min-fraction-digits="5"
          :max-fraction-digits="6"
          @update:model-value="setLng"
        />
      </label>
      <label class="flex items-center gap-2">
        Raio (m)
        <InputNumber v-model="raio" :min="50" :max="20000" />
      </label>
    </div>

    <WMapSelect
      v-model="selecionados"
      v-model:point="ponto"
      v-model:radius="raio"
      :features="talhoes"
      :point-editable="editavel"
      :pulse="pulsar"
      :radius-min="50"
      :radius-max="20000"
      height="460px"
    />
  </div>
</template>
