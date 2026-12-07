<script setup lang="ts">
// `readonly` do Vue entra com apelido: existe uma PROP chamada `readonly`, e no
// template o binding do import ganharia dela — a função é sempre truthy, então
// `v-if="!readonly"` nunca renderizaria painel nem rodapé.
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  readonly as somenteLeitura,
  ref,
  useSlots,
  watch,
} from 'vue'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import type { Geometry } from 'geojson'
import type {
  Circle as LeafletCircle,
  GeoJSON as LeafletGeoJSON,
  LatLng,
  Map as LeafletMap,
  Marker as LeafletMarker,
  Renderer as LeafletRenderer,
} from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useFormatters } from '@/composables/useFormatters'
import { formatRadius, metrosParaGrausLng } from '@/utils/mapRadius'
import { escolherNivelRotulo, FOLGA_ROTULO_PADRAO, type MedidaRotulo } from '@/utils/mapLabels'
import type {
  MapSelectDetailPlacement,
  MapSelectFeature,
  MapSelectFeatureDetail,
  MapSelectFeatureLabel,
  MapSelectFeatureStyle,
  MapSelectGeometry,
  MapSelectId,
  MapSelectPoint,
  MapSelectPolygonStyle,
  MapSelectPosition,
  MapSelectSelectionMode,
  MapSelectTooltips,
} from '@/types/mapSelect'

/** Aviso de Leaflet fora do ar. Extraído porque o `readonly` precisa reconhecê-lo:
 *  ali não existe lista ao lado para onde mandar o usuário. */
const ERRO_MAPA_PADRAO = 'O mapa não pôde ser carregado. Selecione os talhões pela lista ao lado.'
const ERRO_MAPA_READONLY = 'O mapa não pôde ser carregado.'
const ROTULO_PONTO = 'Ponto de medição'

/**
 * Seleção múltipla de polígonos num mapa de satélite, com painel lateral de busca.
 *
 * O componente NÃO é dono da seleção: `modelValue` é a fonte da verdade e todo
 * clique (no polígono ou na lista) sai como `update:modelValue`. Isso mantém o
 * mapa e a lista sempre coerentes — os dois leem o mesmo array.
 *
 * O Leaflet entra por `import()` dinâmico: o mapa costuma viver dentro de um
 * Dialog, e carregar ~150 kB de biblioteca de mapa no bundle de quem só abre um
 * CRUD é desperdício. Se o `import()` falhar (offline, CSP), o mapa é substituído
 * por um aviso e o painel lateral continua funcionando — selecionar talhão pela
 * lista nunca depende do mapa ter subido.
 *
 * `layout` só troca POSICIONAMENTO (CSS): a marcação é a mesma nos dois modos.
 * No `'sobreposto'` o mapa ocupa tudo e o painel/rodapé flutuam por cima em
 * vidro. Eles continuam FORA do container do Leaflet (irmãos, não filhos), então
 * o mapa nunca vê os cliques do painel e o painel nunca precisa de
 * `L.DomEvent.disableClickPropagation` — arrastar/zoom por baixo segue intacto.
 *
 * `readonly` é a via de EXIBIÇÃO: sem painel e sem rodapé, sobra o mapa. Diferente
 * de `disabled`, que mantém os controles à vista, só travados.
 */
const props = withDefaults(
  defineProps<{
    /** Ids selecionados (`v-model`). */
    modelValue?: MapSelectId[]
    /** Itens selecionáveis. Sem `geometria` o item some do mapa, não da lista. */
    features?: MapSelectFeature[]
    /** Geometria do escopo (ex.: o setor) usada no `fitBounds` inicial.
     *  Sem ela, o enquadramento é a união das geometrias das `features`. */
    scopeGeometry?: MapSelectGeometry | null
    /** Tiles. Default: satélite World_Imagery (ArcGIS/Esri). */
    tileUrl?: string
    /** Atribuição do provedor dos tiles, no canto do mapa. `''` remove a caixa
     *  inteira — o mapa fica limpo, e a obrigação de creditar a imagem passa a
     *  ser de quem chama (os termos de uso do provedor continuam valendo). */
    tileAttribution?: string
    /** Zoom máximo do tile layer (o World_Imagery vai até 19). */
    maxZoom?: number
    searchPlaceholder?: string
    /** Rótulo do rodapé, à esquerda da área somada. `''` esconde o rodapé inteiro
     *  — mapa de escolha única, onde somar área não diz nada, não precisa da barra.
     *  Um `#footer` próprio continua valendo, com ou sem rótulo. */
    areaLabel?: string
    /** Unidade da área, no rodapé e no tooltip do polígono. */
    areaSuffix?: string
    /** Casas decimais da área. */
    areaDecimals?: number
    /** Altura do mapa (qualquer unidade CSS). */
    height?: string
    /** Arranjo do componente.
     *  - `'lado-a-lado'`: mapa à esquerda, painel de 300 px à direita, rodapé embaixo.
     *  - `'sobreposto'`: o mapa ocupa tudo; painel e rodapé flutuam sobre ele em vidro. */
    layout?: 'lado-a-lado' | 'sobreposto'
    /** Texto do contador. Default em pt-BR: "N talhões selecionados". */
    selectionLabel?: (count: number) => string
    clearLabel?: string
    /** `layout="sobreposto"`: rótulo acessível do botão que recolhe o painel. */
    collapseLabel?: string
    /** `layout="sobreposto"`: rótulo acessível do botão que reabre o painel. */
    expandLabel?: string
    /** Painel recolhido (`v-model:collapsed`). Omitido, o estado é interno — o
     *  padrão. Passe quando a tela precisar decidir por contexto (ex.: uma camada
     *  em que a lista atrapalha mais do que ajuda); o botão continua funcionando
     *  e devolve a troca pelo `update:collapsed`. */
    collapsed?: boolean
    /** Selo sobre o mapa (canto superior direito). `''` esconde. */
    badgeLabel?: string
    emptyMessage?: string
    /** Mensagem quando o Leaflet não carregou. */
    mapErrorMessage?: string
    disabled?: boolean
    /** Só o desenho: esconde o painel de busca e a barra de área, e nenhum clique
     *  seleciona. Para **exibir** geometrias (uma listagem, a conferência de um
     *  cadastro) — quando o mapa não é o controle de escolha, o painel de busca
     *  duplica a busca da própria tela e a área somada não tem o que somar.
     *  `modelValue` continua valendo: dá para destacar um polígono de fora. */
    readonly?: boolean
    /** Tooltip dos polígonos. `'permanent'` (default) mantém o rótulo sempre
     *  visível; `'auto'` é o permanente que se ajusta ao zoom — texto completo
     *  quando cabe no polígono, `featureLabelShort` quando só ele cabe, nada
     *  quando nem isso (afastado, o desenho fica limpo); `'hover'` só mostra sob
     *  o cursor — com muitos polígonos (100+), o permanente vira um nó DOM por
     *  talhão reposicionado a cada pan/zoom, e o `'hover'` devolve a fluidez. */
    tooltips?: MapSelectTooltips
    /** Modo de seleção por clique. Sem valor, o default preserva o comportamento
     *  de sempre: interativo → `'multiple'`, `readonly` → `'none'`. Definido
     *  explicitamente, vale MESMO com `readonly` (que segue escondendo painel e
     *  rodapé): o clique no polígono emite `update:modelValue`. Em `'single'` o
     *  clique substitui a seleção (`[id]`) e clicar no selecionado desmarca. */
    selectionMode?: MapSelectSelectionMode
    /** Feature destacada de fora, por cima de tudo (recebe o estilo de
     *  selecionado mesclado sobre o estado atual). É o feedback do arrasto:
     *  enquanto o dedo passeia com um item "na mão", quem chama liga o
     *  `hitTest` no `pointermove` e publica o id aqui — o polígono sob o dedo
     *  acende sem mexer na seleção. `null` desliga. */
    highlightFeature?: MapSelectId | null
    /** Estilo do polígono não selecionado. */
    polygonStyle?: MapSelectPolygonStyle
    /** Estilo do polígono selecionado. */
    polygonSelectedStyle?: MapSelectPolygonStyle
    /** Destaque por feature: recebe a feature (e se está selecionada) e devolve
     *  só o que muda, mesclado sobre o estilo base. Para o mapa mostrar um dado
     *  do domínio — ex.: contorno verde no talhão que a recomendação prevê —
     *  sem o consumidor ter que reescrever os dois estilos inteiros. */
    featureStyle?: MapSelectFeatureStyle
    /** Texto do rótulo do polígono. Default: `"<nome> · <área>"`. Devolver `''`
     *  esconde o rótulo daquele polígono — útil quando o mapa é temático e o
     *  número do talhão já basta. */
    featureLabel?: MapSelectFeatureLabel
    /** Só com `tooltips="auto"`: o texto de recuo, usado quando o rótulo
     *  completo não cabe no polígono. Default: o `nome` da feature. Devolver o
     *  mesmo texto do `featureLabel` tira o degrau do meio (ou cabe inteiro, ou
     *  some). */
    featureLabelShort?: MapSelectFeatureLabel
    /** Só com `tooltips="auto"`: fração da caixa do polígono que o rótulo pode
     *  ocupar (default `0.85`). Polígono não é retângulo — a caixa envolvente
     *  promete mais espaço do que o desenho tem no meio. Menor = mais rigoroso. */
    labelFitScale?: number
    /** Só com `tooltips="auto"`: a partir deste zoom TODOS os rótulos aparecem
     *  inteiros, caibam ou não (default `13`). De perto o mapa já está espaçado
     *  — o texto que vaza a borda do talhão não cobre o vizinho, e esconder o
     *  nome de quem o usuário foi ver de propósito é pior do que deixá-lo vazar.
     *  `null` desliga o piso: só a medida decide, em qualquer zoom. */
    labelFullFromZoom?: number | null
    /** Abre o cartão do slot `#feature-detail` no hover ou no clique. `'none'`
     *  (default) não muda nada: sem slot e sem custo. O conteúdo do cartão é
     *  inteiro de quem chama — o componente só cuida de QUANDO e ONDE mostrar. */
    featureDetail?: MapSelectFeatureDetail
    /** Onde o cartão de detalhe aparece: junto do cursor ou fixo no canto. */
    detailPlacement?: MapSelectDetailPlacement
    /** Ponto de medição (`v-model:point`): marcador + círculo de `radius` metros.
     *  `null` remove marcador, círculo e alça. Mudar por prop move tudo sem
     *  recriar o mapa. */
    point?: MapSelectPoint | null
    /** Raio do círculo em metros (`v-model:radius`). Sem ele só o marcador. */
    radius?: number | null
    /** Liga a edição: clique no mapa (vazio OU sobre polígono — aí NÃO alterna
     *  seleção) emite `update:point`; o marcador arrasta e emite ao soltar; a
     *  alça na borda leste do círculo emite `update:radius`. O mapa não tem
     *  operação por teclado — a tela deve oferecer campos numéricos. */
    pointEditable?: boolean
    /** Menor raio (m) que a alça aceita. */
    radiusMin?: number
    /** Maior raio (m) que a alça aceita. */
    radiusMax?: number
    /** O círculo pulsa (só opacidade, por CSS; desligado com movimento reduzido). */
    pulse?: boolean
  }>(),
  {
    modelValue: () => [],
    features: () => [],
    scopeGeometry: null,
    tileUrl:
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    tileAttribution: 'Imagery © Esri, Maxar, Earthstar Geographics',
    maxZoom: 19,
    searchPlaceholder: 'Buscar talhão ou setor',
    areaLabel: 'Área selecionada',
    areaSuffix: 'ha',
    areaDecimals: 0,
    height: '460px',
    layout: 'lado-a-lado',
    selectionLabel: (count: number) =>
      count === 1 ? '1 talhão selecionado' : `${count} talhões selecionados`,
    clearLabel: 'Limpar seleção',
    collapseLabel: 'Recolher painel de seleção',
    expandLabel: 'Mostrar painel de seleção',
    badgeLabel: 'Satélite',
    emptyMessage: 'Nenhum talhão encontrado',
    mapErrorMessage: ERRO_MAPA_PADRAO,
    disabled: false,
    readonly: false,
    tooltips: 'permanent',
    selectionMode: undefined,
    // `undefined` explícito: sem isso o Vue converte o booleano ausente em
    // `false`, e o componente nasceria "controlado" por engano.
    collapsed: undefined,
    highlightFeature: null,
    // Tinta de mapa, não cor de UI: estes valores são lidos sobre a imagem de
    // satélite, onde os tokens do tema (claro/escuro) não valem. São props para
    // quem tiver outro fundo poder trocar.
    polygonStyle: () => ({
      color: '#ffffff',
      weight: 2,
      opacity: 0.85,
      fillColor: '#ffffff',
      fillOpacity: 0.06,
    }),
    polygonSelectedStyle: () => ({
      color: '#8fb6e4',
      weight: 3,
      opacity: 1,
      fillColor: '#1f5092',
      fillOpacity: 0.48,
    }),
    featureStyle: undefined,
    featureLabel: undefined,
    featureLabelShort: undefined,
    labelFitScale: FOLGA_ROTULO_PADRAO,
    labelFullFromZoom: 13,
    featureDetail: 'none',
    detailPlacement: 'cursor',
    point: null,
    radius: null,
    pointEditable: false,
    radiusMin: 10,
    radiusMax: 50000,
    pulse: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [ids: MapSelectId[]]
  /** Clique num polígono — SEMPRE, inclusive com `selectionMode="none"`. É o
   *  gancho para o mapa de leitura abrir um dialog, navegar para o documento ou
   *  o que a tela precisar, sem que isso vire regra dentro do componente. */
  'feature-click': [feature: MapSelectFeature]
  /** O cursor entrou num polígono (só com `featureDetail="hover"`). */
  'feature-enter': [feature: MapSelectFeature]
  /** O cursor saiu do polígono / o cartão fechou. */
  'feature-leave': []
  /** O painel foi recolhido/reaberto — o outro lado do `v-model:collapsed`. */
  'update:collapsed': [collapsed: boolean]
  /** Novo ponto de medição (clique no mapa ou fim do arrasto do marcador). */
  'update:point': [point: MapSelectPoint]
  /** Novo raio em metros, inteiro, dentro de `[radiusMin, radiusMax]` (fim do arrasto da alça). */
  'update:radius': [radius: number]
}>()

const slots = useSlots()

const { formatNumber } = useFormatters()

// --- Arranjo e painel flutuante --------------------------------------------

const isOverlay = computed(() => props.layout === 'sobreposto')

/** O rodapé existe quando há o que pôr nele: o rótulo de área ou um slot próprio. */
const temRodape = computed(() => !props.readonly && (!!slots.footer || props.areaLabel !== ''))

/** Texto customizado sempre vence; só o default é trocado no `readonly`. */
const mapErrorText = computed(() =>
  props.readonly && props.mapErrorMessage === ERRO_MAPA_PADRAO
    ? ERRO_MAPA_READONLY
    : props.mapErrorMessage,
)

/** Estado do painel flutuante — interno por padrão: recolher é gesto de
 *  visualização ("quero ver o mapa"), não dado do formulário.
 *
 *  Com a prop `collapsed` presente o componente vira CONTROLADO: quem manda é a
 *  tela, e o botão só avisa a troca. Guardar uma cópia interna nesse caso faria o
 *  painel divergir da prop no primeiro clique que o pai decidisse não acatar. */
const collapsedInterno = ref(false)
const collapsedControlado = computed(() => props.collapsed != null)
const collapsed = computed(() =>
  collapsedControlado.value ? !!props.collapsed : collapsedInterno.value,
)

function setCollapsed(value: boolean) {
  if (collapsed.value === value) return
  if (!collapsedControlado.value) collapsedInterno.value = value
  emit('update:collapsed', value)
}

/** Recolher devolve o mapa inteiro: o próprio painel vira a pílula (ícone +
 *  contador) e cabeçalho/lista saem por `display:none` — somem junto da ordem
 *  de tabulação e da árvore de acessibilidade, sem precisar de `inert`. */
function toggleCollapsed() {
  setCollapsed(!collapsed.value)
}

const collapseTitle = computed(() => (collapsed.value ? props.expandLabel : props.collapseLabel))

// --- Seleção ---------------------------------------------------------------

const selected = computed(() => new Set(props.modelValue))

/** `selectionMode` explícito manda — inclusive com `readonly` (que só esconde
 *  painel/rodapé). Sem ele, o default de sempre: interativo → múltipla,
 *  `readonly` → nada seleciona. */
const effectiveSelectionMode = computed<MapSelectSelectionMode>(
  () => props.selectionMode ?? (props.readonly ? 'none' : 'multiple'),
)

function isSelected(id: MapSelectId): boolean {
  return selected.value.has(id)
}

function toggle(id: MapSelectId) {
  if (props.disabled) return
  const mode = effectiveSelectionMode.value
  if (mode === 'none') return
  const next =
    mode === 'single'
      ? isSelected(id)
        ? []
        : [id]
      : isSelected(id)
        ? props.modelValue.filter((x) => x !== id)
        : [...props.modelValue, id]
  emit('update:modelValue', next)
}

function clear() {
  if (props.disabled || effectiveSelectionMode.value === 'none' || !props.modelValue.length) return
  emit('update:modelValue', [])
}

const selectedFeatures = computed(() => props.features.filter((f) => isSelected(f.id)))

const selectedArea = computed(() =>
  selectedFeatures.value.reduce((total, f) => total + (f.area ?? 0), 0),
)

const countText = computed(() => props.selectionLabel(selectedFeatures.value.length))

// --- Busca -----------------------------------------------------------------

const term = ref('')

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

const visibleFeatures = computed(() => {
  const needle = normalize(term.value.trim())
  if (!needle) return props.features
  return props.features.filter((f) => normalize(`${f.nome} ${f.subtitulo ?? ''}`).includes(needle))
})

function areaText(feature: MapSelectFeature): string {
  if (feature.area == null) return ''
  return `${formatNumber(feature.area, props.areaDecimals)} ${props.areaSuffix}`.trim()
}

const areaTotalText = computed(() => formatNumber(selectedArea.value, props.areaDecimals))

// --- Mapa ------------------------------------------------------------------

type Leaflet = typeof import('leaflet')

const container = ref<HTMLDivElement | null>(null)
const root = ref<HTMLDivElement | null>(null)
const footer = ref<HTMLDivElement | null>(null)
const mapError = ref(false)

let leaflet: Leaflet | null = null
let map: LeafletMap | null = null
let observer: ResizeObserver | null = null
let footerObserver: ResizeObserver | null = null
const layers = new Map<MapSelectId, LeafletGeoJSON>()
/** Geometria com que cada layer foi desenhada — a comparação é por REFERÊNCIA:
 *  consumidor que trocar o contorno manda um objeto novo. */
const layerGeoms = new Map<MapSelectId, MapSelectGeometry>()
/** Caixa envolvente de cada layer, guardada na criação. O ajuste de rótulo roda
 *  a cada zoom e percorre TODAS as layers; `getBounds()` do Leaflet recalcula
 *  varrendo os anéis, e a geometria não muda sem a layer ser recriada. */
const layerBounds = new Map<MapSelectId, ReturnType<LeafletGeoJSON['getBounds']>>()

/** O enquadramento acontece UMA vez — na primeira leva de features (ou quando a
 *  `scopeGeometry` chegar). `features` alimentado por páginas não pode refazer o
 *  `fitBounds` a cada leva: o mapa pularia na frente do usuário. Reenquadrar de
 *  novo é gesto explícito, pelo `fitToScope()` exposto. */
let fitted = false
/** O primeiro fit pode ter sido só pela união das features; quando a
 *  `scopeGeometry` chegar depois, ela ainda vale UM reenquadramento. */
let fittedToScope = false

/** Índice `id → feature` para o `featureStyle`: o restyle percorre as LAYERS
 *  (que só conhecem o id), então sem este mapa o destaque por dado não teria
 *  como olhar a feature. */
const featuresById = computed(() => {
  const indice = new Map<MapSelectId, MapSelectFeature>()
  for (const feature of props.features) indice.set(feature.id, feature)
  return indice
})

function styleFor(id: MapSelectId): MapSelectPolygonStyle {
  const on = isSelected(id)
  const base = on ? props.polygonSelectedStyle : props.polygonStyle
  let estilo = base
  if (props.featureStyle) {
    const feature = featuresById.value.get(id)
    const ajuste = feature ? props.featureStyle(feature, on) : null
    if (ajuste) estilo = { ...estilo, ...ajuste }
  }
  // O destaque de arrasto vence tudo: é feedback transitório do gesto, não dado.
  if (props.highlightFeature != null && props.highlightFeature === id) {
    estilo = { ...estilo, ...props.polygonSelectedStyle }
  }
  return estilo
}

// --- Cartão de detalhe (slot `#feature-detail`) -----------------------------
//
// O componente decide QUANDO abrir e ONDE posicionar; o CONTEÚDO é do slot. É a
// divisão que faz o mapa servir a qualquer domínio: a tela evolui o cartão (mais
// um dado, um botão, outro arranjo) sem que a suite precise de um prop novo.

const detalhe = ref<MapSelectFeature | null>(null)
const detalhePos = ref<{ x: number; y: number }>({ x: 0, y: 0 })

/** O pedaço do MouseEvent do Leaflet que interessa aqui: só o ponto em pixels
 *  dentro do container. Evento de layer nem sempre é de mouse (o tipo do
 *  Leaflet é o genérico), daí o estreitamento em `comoPonto`. */
type PontoDoMapa = { containerPoint?: { x: number; y: number } }

function comoPonto(evento: unknown): PontoDoMapa | undefined {
  return (evento ?? undefined) as PontoDoMapa | undefined
}

/** Guarda o ponto já preso à caixa do mapa: perto da borda, o cartão encosta em
 *  vez de vazar para fora do componente. */
function posicionarDetalhe(evento?: PontoDoMapa) {
  const ponto = evento?.containerPoint
  if (!ponto) return
  const largura = container.value?.clientWidth ?? 0
  const altura = container.value?.clientHeight ?? 0
  detalhePos.value = {
    x: largura ? Math.min(Math.max(ponto.x, 12), largura - 12) : ponto.x,
    y: altura ? Math.min(Math.max(ponto.y, 12), altura - 12) : ponto.y,
  }
}

function abrirDetalhe(feature: MapSelectFeature, evento?: PontoDoMapa) {
  posicionarDetalhe(evento)
  // `mouseover` repete enquanto o cursor passeia pelo mesmo polígono: reemitir
  // `feature-enter` faria a tela recarregar dado a cada tremida do mouse.
  if (detalhe.value?.id === feature.id) return
  detalhe.value = feature
  emit('feature-enter', feature)
}

function moverDetalhe(evento?: PontoDoMapa) {
  if (detalhe.value) posicionarDetalhe(evento)
}

function fecharDetalhe() {
  if (!detalhe.value) return
  detalhe.value = null
  emit('feature-leave')
}

/** Clique no mesmo polígono fecha — é como o usuário desfaz o que abriu. */
function alternarDetalhe(feature: MapSelectFeature, evento?: PontoDoMapa) {
  if (detalhe.value?.id === feature.id) {
    fecharDetalhe()
    return
  }
  detalhe.value = null
  abrirDetalhe(feature, evento)
}

/** Perto do topo o cartão vira para baixo: acima não haveria espaço. */
const detalheAbaixo = computed(() => detalhePos.value.y < 150)

const detalheStyle = computed(() =>
  props.detailPlacement === 'canto'
    ? undefined
    : { left: `${detalhePos.value.x}px`, top: `${detalhePos.value.y}px` },
)

function onEsc(evento: KeyboardEvent) {
  if (evento.key === 'Escape') fecharDetalhe()
}

function tooltipText(feature: MapSelectFeature): string {
  if (props.featureLabel) return props.featureLabel(feature)
  const area = areaText(feature)
  return area ? `${feature.nome} · ${area}` : feature.nome
}

/** Texto de recuo do `tooltips="auto"`: o que sobra quando o rótulo completo
 *  não cabe no polígono. Default: o nome — o número do talhão é o que orienta. */
function tooltipTextShort(feature: MapSelectFeature): string {
  return props.featureLabelShort ? props.featureLabelShort(feature) : feature.nome
}

const rotuloAuto = computed(() => props.tooltips === 'auto')

function bindTip(layer: LeafletGeoJSON, feature: MapSelectFeature) {
  const texto = tooltipText(feature)
  // Rótulo vazio é escolha de quem chama ("este polígono não tem legenda"), e
  // um tooltip vazio ainda pintaria uma sombra de texto sobre o satélite.
  if (!texto) return
  layer.bindTooltip(
    texto,
    props.tooltips === 'hover'
      ? {
          permanent: false,
          sticky: true,
          direction: 'center',
          className: 'w-map-select__tip',
          opacity: 1,
        }
      : { permanent: true, direction: 'center', className: 'w-map-select__tip', opacity: 1 },
  )
}

/** `interactive: false` tira o polígono do hit-test do Leaflet (e o cursor de
 *  mão junto). Com tooltip `'hover'`, com cartão de detalhe ou com alguém
 *  ouvindo `feature-click`, a layer precisa continuar interativa mesmo sem
 *  seleção — o cursor é suprimido via CSS (`--unselectable`). */
const layersInteractive = computed(
  () =>
    effectiveSelectionMode.value !== 'none' ||
    props.tooltips === 'hover' ||
    props.featureDetail !== 'none',
)

function createLayer(feature: MapSelectFeature) {
  if (!leaflet || !map || !feature.geometria) return
  const layer = leaflet.geoJSON(feature.geometria as unknown as Geometry, {
    style: () => styleFor(feature.id),
    interactive: layersInteractive.value,
  })
  layer.on('click', (evento) => {
    // Editando o ponto, o clique sobre o polígono define o ponto (o evento
    // borbulha até o `map.on('click')`) e não alterna a seleção.
    if (!props.pointEditable) toggle(feature.id)
    // Clique SEMPRE avisa quem chama — inclusive no mapa de leitura, onde
    // `toggle` não faz nada. Abrir dialog é decisão da tela, não do componente.
    emit('feature-click', feature)
    if (props.featureDetail === 'click' && !props.pointEditable) alternarDetalhe(feature, comoPonto(evento))
  })
  if (props.featureDetail === 'hover') {
    layer.on('mouseover', (evento) => abrirDetalhe(feature, comoPonto(evento)))
    layer.on('mousemove', (evento) => moverDetalhe(comoPonto(evento)))
    layer.on('mouseout', () => fecharDetalhe())
  }
  bindTip(layer, feature)
  layer.addTo(map)
  layers.set(feature.id, layer)
  layerGeoms.set(feature.id, feature.geometria)
  layerBounds.set(feature.id, layer.getBounds())
}

/** Sincroniza as layers com `features` por DIFF de `id`: remove as que saíram,
 *  cria só as novas e recria a que trocou de `geometria` (referência). Páginas
 *  chegando incrementalmente não destroem o que já está desenhado. */
function drawFeatures() {
  if (!leaflet || !map) return

  const current = new Map<MapSelectId, MapSelectFeature>()
  for (const feature of props.features) {
    if (feature.geometria) current.set(feature.id, feature)
  }

  layers.forEach((layer, id) => {
    if (current.has(id)) return
    layer.remove()
    layers.delete(id)
    layerGeoms.delete(id)
    layerBounds.delete(id)
  })

  current.forEach((feature, id) => {
    const existing = layers.get(id)
    if (existing && layerGeoms.get(id) === feature.geometria) {
      // Mesma geometria: só o texto do rótulo pode ter mudado (nome/área/label).
      const texto = tooltipText(feature)
      const tooltip = existing.getTooltip()
      if (!texto) existing.unbindTooltip()
      else if (tooltip) tooltip.setContent(texto)
      else bindTip(existing, feature)
      return
    }
    if (existing) {
      existing.remove()
      layers.delete(id)
      layerGeoms.delete(id)
      layerBounds.delete(id)
    }
    createLayer(feature)
  })

  syncStyles()

  if (!fitted && (layers.size || props.scopeGeometry || props.point)) {
    fitToScope()
    fitted = true
    fittedToScope = Boolean(props.scopeGeometry)
  }

  // Depois do fit: antes dele o mapa pode ainda não ter view, e sem view não há
  // pixel para medir. O `fitBounds` que acabou de rodar dispara `zoomend` e
  // ajustaria de novo — esta chamada cobre a leva que chega com o mapa parado.
  ajustarRotulos()
}

// --- Rótulo que se ajusta ao zoom (`tooltips="auto"`) ----------------------
//
// A régua é o próprio polígono: se o texto não cabe dentro dele na escala atual,
// ele não é legenda, é sujeira sobre o desenho. Nada aqui recria layer nem
// refaz tooltip — a cada zoom só há conta de pixel, `setContent` e uma classe.

/** Nó escondido que empresta o CSS do rótulo para medir texto. Um só, para
 *  todas as features: o que importa é o TEXTO, e textos se repetem. */
let medidor: HTMLDivElement | null = null
/** Medida por texto (a fonte é fixa — não muda com o zoom). */
const medidas = new Map<string, MedidaRotulo>()

function medirRotulo(texto: string): MedidaRotulo | null {
  if (!texto) return null
  const cache = medidas.get(texto)
  if (cache) return cache
  if (typeof document === 'undefined' || !root.value) return null
  if (!medidor) {
    medidor = document.createElement('div')
    medidor.className = 'leaflet-tooltip w-map-select__tip w-map-select__tip--medida'
    medidor.setAttribute('aria-hidden', 'true')
    root.value.appendChild(medidor)
  }
  medidor.textContent = texto
  const medida: MedidaRotulo = { largura: medidor.offsetWidth, altura: medidor.offsetHeight }
  // Antes do primeiro layout (ou sem layout nenhum, nos testes) a medida é
  // 0 × 0: é um "não sei", e não vale guardar para sempre.
  if (medida.largura > 0 && medida.altura > 0) medidas.set(texto, medida)
  return medida
}

/** Caixa do polígono em pixels de tela, no zoom atual. */
function caixaDaLayer(id: MapSelectId): MedidaRotulo {
  const bounds = layerBounds.get(id)
  if (!map || !bounds?.isValid()) return { largura: 0, altura: 0 }
  const sw = map.latLngToContainerPoint(bounds.getSouthWest())
  const ne = map.latLngToContainerPoint(bounds.getNorthEast())
  return { largura: Math.abs(ne.x - sw.x), altura: Math.abs(sw.y - ne.y) }
}

/** O Leaflet só projeta lat/lng depois de ter centro e zoom — antes disso
 *  qualquer conversão para pixel LANÇA ("Set map center and zoom first"). E o
 *  primeiro `drawFeatures()` acontece justamente antes do fit inicial. */
function mapaProjeta(): boolean {
  if (!map) return false
  try {
    map.getCenter()
    return true
  } catch {
    return false
  }
}

/** Escolhe o nível de cada rótulo para o zoom atual. No-op fora do `'auto'`. */
function ajustarRotulos() {
  if (!rotuloAuto.value || !mapaProjeta()) return
  // Piso de zoom: de perto, mostra tudo sem medir. Aproximar é o gesto de quem
  // quer LER o mapa — e nessa escala os talhões estão longe uns dos outros.
  const piso = props.labelFullFromZoom
  const tudoAVista = piso != null && (map?.getZoom() ?? 0) >= piso
  layers.forEach((layer, id) => {
    const tooltip = layer.getTooltip()
    const feature = featuresById.value.get(id)
    if (!tooltip || !feature) return
    const completo = tooltipText(feature)
    if (!completo) return
    const curto = tooltipTextShort(feature)
    const nivel = tudoAVista
      ? 'completo'
      : escolherNivelRotulo(
          caixaDaLayer(id),
          medirRotulo(completo),
          curto && curto !== completo ? medirRotulo(curto) : null,
          props.labelFitScale,
        )
    // Oculto não mexe no texto: ninguém lê o que está em `display:none`, e
    // reescrever à toa só custaria layout.
    if (nivel !== 'oculto') tooltip.setContent(nivel === 'curto' ? curto : completo)
    tooltip.getElement()?.classList.toggle('w-map-select__tip--fora', nivel === 'oculto')
  })
}

/** Reaplica o estilo (e a classe do tooltip) conforme a seleção atual. */
function syncStyles() {
  layers.forEach((layer, id) => {
    const on = isSelected(id)
    layer.setStyle(styleFor(id))
    const element = layer.getTooltip()?.getElement()
    element?.classList.toggle('w-map-select__tip--on', on)
  })
}

function fitToScope() {
  if (!leaflet || !map) return
  const corners: LatLng[] = []

  if (props.scopeGeometry) {
    const scope = leaflet.geoJSON(props.scopeGeometry as unknown as Geometry).getBounds()
    if (scope.isValid()) corners.push(scope.getSouthWest(), scope.getNorthEast())
  }

  if (!corners.length) {
    layers.forEach((layer) => {
      const bounds = layer.getBounds()
      if (bounds.isValid()) corners.push(bounds.getSouthWest(), bounds.getNorthEast())
    })
  }

  // O ponto de medição (e o círculo) entram no enquadramento junto do resto.
  // `circle.getBounds()` precisa do círculo já no mapa (e o mapa ainda sem vista não o liga):
  // `LatLng.toBounds` calcula a caixa só com centro e raio.
  if (radiusCircle) {
    const bounds = radiusCircle.getLatLng().toBounds(radiusCircle.getRadius() * 2)
    corners.push(bounds.getSouthWest(), bounds.getNorthEast())
  } else if (props.point) {
    corners.push(leaflet.latLng(props.point.lat, props.point.lng))
  }

  if (corners.length) map.fitBounds(leaflet.latLngBounds(corners), { padding: [20, 20] })
  else map.setView([0, 0], 2)
}

/** Enquadra a layer de um id, com o mesmo padding do escopo. No-op se o id não
 *  tem layer (sem geometria, ainda não chegou, mapa fora do ar). */
function fitToFeature(id: MapSelectId, options?: { padding?: [number, number]; maxZoom?: number }) {
  if (!map) return
  const layer = layers.get(id)
  if (!layer) return
  const bounds = layer.getBounds()
  // `maxZoom` limita a aproximação: enquadrar UM talhão sem teto cola a câmera
  // nele e o usuário perde a vizinhança — quem chama escolhe o quão perto.
  if (bounds.isValid()) map.fitBounds(bounds, { padding: [20, 20], ...options })
}

// --- Ponto de medição: marcador + círculo + alça de raio ---------------------
//
// O círculo vai num renderer SVG próprio: o mapa usa `preferCanvas`, onde um
// path não tem nó DOM e a `className` (o pulso) não teria onde pousar.

let pointMarker: LeafletMarker | null = null
let radiusCircle: LeafletCircle | null = null
let radiusHandle: LeafletMarker | null = null
let svgRenderer: LeafletRenderer | null = null

const CLASSE_CIRCULO = 'w-map-select__radius'
const CLASSE_PULSO = 'w-map-select__radius--pulse'

const raioValido = computed(() => (props.radius != null && props.radius > 0 ? props.radius : null))

function limitarRaio(metros: number): number {
  return Math.min(props.radiusMax, Math.max(props.radiusMin, Math.round(metros)))
}

function posicaoAlca(ponto: MapSelectPoint, raio: number): [number, number] {
  return [ponto.lat, ponto.lng + metrosParaGrausLng(raio, ponto.lat)]
}

function limparPonto() {
  pointMarker?.remove()
  radiusCircle?.remove()
  radiusHandle?.remove()
  pointMarker = radiusCircle = radiusHandle = null
}

function criarMarcador(ponto: MapSelectPoint) {
  if (!leaflet || !map) return
  const marcador = leaflet.marker([ponto.lat, ponto.lng], {
    draggable: props.pointEditable,
    title: ROTULO_PONTO,
    alt: ROTULO_PONTO,
    // Sem operação por teclado no mapa: um foco que não faz nada é pior que nenhum.
    keyboard: false,
    icon: leaflet.divIcon({ className: 'w-map-select__pin', iconSize: [20, 20] }),
  })
  marcador.on('dragend', () => {
    const { lat, lng } = marcador.getLatLng()
    emit('update:point', { lat, lng })
    // Pai que não acatou: devolve o marcador ao valor da prop.
    void nextTick(desenharPonto)
  })
  marcador.addTo(map)
  marcador.getElement()?.setAttribute('aria-label', ROTULO_PONTO)
  pointMarker = marcador
}

function criarAlca(ponto: MapSelectPoint, raio: number) {
  if (!leaflet || !map) return
  const alca = leaflet.marker(posicaoAlca(ponto, raio), {
    draggable: props.pointEditable,
    interactive: props.pointEditable,
    keyboard: false,
    icon: leaflet.divIcon({ className: 'w-map-select__handle', iconSize: [14, 14] }),
  })
  alca.bindTooltip(formatRadius(raio), {
    permanent: true,
    direction: 'right',
    offset: [10, 0],
    className: 'w-map-select__tip w-map-select__tip--on w-map-select__tip--raio',
    opacity: 1,
  })
  // Durante o arrasto só o desenho local acompanha; quem decide é o `dragend`.
  alca.on('drag', () => {
    if (!radiusCircle || !pointMarker || !map) return
    const raioNovo = limitarRaio(map.distance(pointMarker.getLatLng(), alca.getLatLng()))
    radiusCircle.setRadius(raioNovo)
    alca.setTooltipContent(formatRadius(raioNovo))
  })
  alca.on('dragend', () => {
    if (!pointMarker || !map) return
    emit('update:radius', limitarRaio(map.distance(pointMarker.getLatLng(), alca.getLatLng())))
    void nextTick(desenharPonto)
  })
  alca.addTo(map)
  radiusHandle = alca
}

/** Sincroniza marcador, círculo e alça com `point`/`radius` — move o que existe,
 *  cria o que falta e remove o que sobrou. Não toca no enquadramento. */
function desenharPonto() {
  if (!leaflet || !map) return
  const ponto = props.point
  if (!ponto) {
    limparPonto()
    return
  }
  const latlng: [number, number] = [ponto.lat, ponto.lng]

  if (pointMarker) {
    pointMarker.setLatLng(latlng)
    pointMarker.dragging?.[props.pointEditable ? 'enable' : 'disable']()
  } else criarMarcador(ponto)

  const raio = raioValido.value
  if (raio == null) {
    radiusCircle?.remove()
    radiusHandle?.remove()
    radiusCircle = radiusHandle = null
    return
  }

  if (radiusCircle) {
    radiusCircle.setLatLng(latlng)
    radiusCircle.setRadius(raio)
    radiusCircle.getElement()?.classList.toggle(CLASSE_PULSO, props.pulse)
  } else {
    svgRenderer ??= leaflet.svg()
    radiusCircle = leaflet
      .circle(latlng, {
        radius: raio,
        renderer: svgRenderer,
        interactive: false,
        weight: 2,
        fillOpacity: 0.15,
        className: props.pulse ? `${CLASSE_CIRCULO} ${CLASSE_PULSO}` : CLASSE_CIRCULO,
      })
      .addTo(map)
  }

  if (radiusHandle) {
    radiusHandle.setLatLng(posicaoAlca(ponto, raio))
    radiusHandle.setTooltipContent(formatRadius(raio))
    radiusHandle.dragging?.[props.pointEditable ? 'enable' : 'disable']()
    radiusHandle.getElement()?.classList.toggle('w-map-select__handle--off', !props.pointEditable)
  } else criarAlca(ponto, raio)
  radiusHandle?.getElement()?.classList.toggle('w-map-select__handle--off', !props.pointEditable)
}

// --- Hit-test por coordenada ------------------------------------------------
//
// O renderer canvas pinta todos os polígonos num único elemento — não existe
// "elemento sob o dedo" para um arrasto consultar. O teste é geométrico:
// ray casting sobre as coordenadas GeoJSON das próprias features, independente
// de renderer e de layer.

function pontoNoAnel(lng: number, lat: number, anel: MapSelectPosition[]): boolean {
  let dentro = false
  for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
    const [xi, yi] = anel[i]
    const [xj, yj] = anel[j]
    const cruza = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi
    if (cruza) dentro = !dentro
  }
  return dentro
}

function pontoNaGeometria(lng: number, lat: number, geometria: MapSelectGeometry): boolean {
  const poligonos = (
    geometria.type === 'Polygon' ? [geometria.coordinates] : geometria.coordinates
  ) as MapSelectPosition[][][]
  for (const aneis of poligonos) {
    if (!aneis.length || !pontoNoAnel(lng, lat, aneis[0])) continue
    // Dentro do contorno externo: só não conta se caiu num buraco.
    const noBuraco = aneis.slice(1).some((anel) => pontoNoAnel(lng, lat, anel))
    if (!noBuraco) return true
  }
  return false
}

/** Feature sob um ponto da TELA (`clientX/clientY` de um PointerEvent) — o
 *  gancho do arrasto: soltar/passar um item por cima do mapa e descobrir qual
 *  polígono está sob o dedo. `null` fora do mapa, fora de qualquer polígono ou
 *  com o Leaflet fora do ar. */
function hitTest(clientX: number, clientY: number): MapSelectId | null {
  if (!map || !container.value) return null
  const rect = container.value.getBoundingClientRect()
  const x = clientX - rect.left
  const y = clientY - rect.top
  // Com o container medido, ponto fora dele não é candidato. (Em ambiente sem
  // layout — testes — o rect é 0×0 e a checagem não se aplica.)
  if (rect.width > 0 && rect.height > 0 && (x < 0 || y < 0 || x > rect.width || y > rect.height))
    return null
  const latlng = map.containerPointToLatLng([x, y])
  for (const feature of props.features) {
    if (feature.geometria && pontoNaGeometria(latlng.lng, latlng.lat, feature.geometria))
      return feature.id
  }
  return null
}

/** Recria todas as layers (opções de criação — tooltip/interatividade —
 *  mudaram). Não mexe no enquadramento. */
function rebuildLayers() {
  if (!leaflet || !map) return
  layers.forEach((layer) => layer.remove())
  layers.clear()
  layerGeoms.clear()
  layerBounds.clear()
  drawFeatures()
}

/** O mapa costuma nascer escondido (dentro de um Dialog): sem isto o Leaflet
 *  calcula 0×0 e desenha só um pedaço quando o container aparece. */
function refreshSize() {
  if (!map || !container.value) return
  if (container.value.clientWidth > 0 && container.value.clientHeight > 0) map.invalidateSize()
}

/** No `sobreposto` o rodapé é uma barra flutuante: o painel precisa parar acima
 *  dela e a atribuição do Leaflet precisa subir. Como a altura depende do que o
 *  consumidor põe no `#footer`, ela é MEDIDA e publicada em `--w-map-foot-h` —
 *  chutar um valor fixo quebraria com dois botões empilhados. */
function measureFooter() {
  if (!root.value) return
  if (!footer.value) {
    root.value.style.setProperty('--w-map-foot-h', '0px')
    return
  }
  if (!isOverlay.value) {
    root.value.style.removeProperty('--w-map-foot-h')
    return
  }
  const h = footer.value.offsetHeight
  if (h > 0) root.value.style.setProperty('--w-map-foot-h', `${h}px`)
}

async function setupMap() {
  if (!container.value) return
  try {
    const mod = (await import('leaflet')) as unknown as Leaflet & { default?: Leaflet }
    leaflet = mod.default ?? mod
  } catch {
    mapError.value = true
    return
  }

  // O componente pode ter sido desmontado durante o import().
  if (!container.value) return

  try {
    // `preferCanvas`: com 100+ polígonos o renderer SVG vira uma árvore DOM
    // pesada; no canvas os paths são pintados num único elemento.
    map = leaflet.map(container.value, {
      zoomControl: true,
      // Sem texto de atribuição não há caixa: o controle vazio ainda pintaria
      // um retângulo claro sobre a imagem.
      attributionControl: Boolean(props.tileAttribution),
      preferCanvas: true,
    })
    // A atribuição que a licença exige é a do PROVEDOR da imagem; o "Leaflet"
    // do prefixo é propaganda da biblioteca e só rouba espaço do mapa.
    map.attributionControl?.setPrefix(false)
    leaflet
      .tileLayer(props.tileUrl, {
        maxZoom: props.maxZoom,
        attribution: props.tileAttribution,
      })
      .addTo(map)
    // O rótulo do `'auto'` depende da escala: cada zoom refaz a conta de quem
    // cabe. `zoomend` basta — pan move os rótulos, não muda o tamanho deles.
    map.on('zoomend', ajustarRotulos)
    map.on('click', (evento) => {
      if (!props.pointEditable || props.disabled) return
      emit('update:point', { lat: evento.latlng.lat, lng: evento.latlng.lng })
    })
    // Antes das features: o primeiro fit já precisa enxergar o círculo.
    desenharPonto()
    drawFeatures()
    // Sem feature e sem escopo ainda não houve fit: o mapa precisa de UMA view
    // inicial (o Leaflet não opera sem centro/zoom definidos).
    if (!fitted) map.setView([0, 0], 2)
    refreshSize()

    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => refreshSize())
      observer.observe(container.value)
    }
  } catch {
    mapError.value = true
  }
}

onMounted(() => {
  // `Esc` fecha o cartão — o mesmo gesto de qualquer overlay do sistema.
  if (typeof window !== 'undefined') window.addEventListener('keydown', onEsc)
  void setupMap()
  measureFooter()
  if (typeof ResizeObserver !== 'undefined' && footer.value) {
    footerObserver = new ResizeObserver(() => measureFooter())
    footerObserver.observe(footer.value)
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onEsc)
  observer?.disconnect()
  observer = null
  footerObserver?.disconnect()
  footerObserver = null
  layers.clear()
  layerGeoms.clear()
  layerBounds.clear()
  pointMarker = radiusCircle = radiusHandle = svgRenderer = null
  medidas.clear()
  medidor?.remove()
  medidor = null
  map?.remove()
  map = null
})

watch(() => props.features, drawFeatures)
// Trocar quando/como o cartão abre recria as layers (os handlers são de
// criação) e fecha o que estiver aberto — o modo antigo não vale mais.
watch([() => props.featureDetail, () => props.detailPlacement], () => {
  fecharDetalhe()
  rebuildLayers()
})
watch(() => props.modelValue, syncStyles, { deep: true })
// Trocar a regra de destaque repinta o que já está desenhado — sem isto o mapa
// só mostraria a regra nova nas features que chegassem depois.
watch(() => props.featureStyle, syncStyles)
// O destaque de arrasto muda a cada pointermove — repinta só estilos.
watch(() => props.highlightFeature, syncStyles)

// A `scopeGeometry` pode chegar DEPOIS da primeira página de features (duas
// requests em paralelo): ela ainda vale um único reenquadramento.
watch(
  () => props.scopeGeometry,
  (geo) => {
    if (!map || !geo || fittedToScope) return
    fitToScope()
    fitted = true
    fittedToScope = true
  },
)

// Ponto/raio vêm por prop: move o que já está desenhado. Se o mapa ainda não
// tinha enquadramento (sem features nem escopo), o primeiro ponto o define.
watch(
  [
    () => props.point?.lat,
    () => props.point?.lng,
    () => props.radius,
    () => props.pointEditable,
    () => props.pulse,
  ],
  () => {
    desenharPonto()
    if (map && !fitted && props.point) {
      fitToScope()
      fitted = true
    }
  },
)

// Tooltip e interatividade são opções de CRIAÇÃO da layer: mudou, recria tudo.
watch([() => props.tooltips, layersInteractive], () => rebuildLayers())

// Trocar o texto do rótulo (ou o rigor do encaixe) refaz só a decisão de quem
// cabe — sem recriar layer: o desenho é o mesmo, muda o que está escrito nele.
watch([() => props.featureLabel, () => props.featureLabelShort, () => props.labelFitScale], () =>
  ajustarRotulos(),
)

// Recolher/expandir e trocar de arranjo mexem na caixa do mapa. O
// ResizeObserver do canvas já pegaria, mas ele dispara no frame seguinte: sem o
// invalidateSize explícito o Leaflet chega a pintar um quadro com tile cortado.
watch([collapsed, isOverlay], () => {
  void nextTick(() => {
    measureFooter()
    refreshSize()
  })
})

defineExpose({
  refreshSize,
  /** Painel flutuante recolhido? (só faz sentido no `layout="sobreposto"`.) */
  collapsed: somenteLeitura(collapsed),
  setCollapsed,
  /** Reenquadra no escopo (ou na união das features) — o fit automático só
   *  acontece uma vez; páginas novas de `features` não movem o mapa. */
  fitToScope,
  /** Enquadra o polígono de um id (padding igual ao do escopo). No-op sem layer. */
  fitToFeature,
  /** Feature sob um ponto da tela (arrasto por cima do mapa). `null` fora. */
  hitTest,
  /** Feature do cartão de detalhe aberto (`null` fechado). */
  detalhe: somenteLeitura(detalhe),
  /** Fecha o cartão de detalhe — para a tela fechar de fora (navegou, salvou). */
  fecharDetalhe,
})
</script>

<template>
  <div
    ref="root"
    class="w-map-select"
    :class="{
      'w-map-select--disabled': disabled,
      'w-map-select--readonly': readonly,
      'w-map-select--unselectable': effectiveSelectionMode === 'none',
      'w-map-select--overlay': isOverlay,
      'w-map-select--collapsed': isOverlay && collapsed && !readonly,
    }"
  >
    <div class="w-map-select__body">
      <div class="w-map-select__map" :style="{ '--w-map-h': height }">
        <div ref="container" class="w-map-select__canvas" />
        <div v-if="mapError" class="w-map-select__fallback">
          <i class="pi pi-map" />
          <span>{{ mapErrorText }}</span>
        </div>
        <span v-else-if="badgeLabel" class="w-map-select__badge">
          <i class="pi pi-globe" />{{ badgeLabel }}
        </span>

        <!-- Cartão de detalhe: o componente posiciona, o slot preenche. -->
        <div
          v-if="detalhe && featureDetail !== 'none'"
          class="w-map-select__detail"
          :class="{
            'w-map-select__detail--canto': detailPlacement === 'canto',
            'w-map-select__detail--abaixo': detailPlacement !== 'canto' && detalheAbaixo,
            'w-map-select__detail--hover': featureDetail === 'hover',
          }"
          :style="detalheStyle"
          role="tooltip"
        >
          <slot
            name="feature-detail"
            :feature="detalhe"
            :selected="isSelected(detalhe.id)"
            :close="fecharDetalhe"
          >
            <span class="w-map-select__detail-nome">{{ detalhe.nome }}</span>
            <span v-if="detalhe.subtitulo" class="w-map-select__detail-sub">
              {{ detalhe.subtitulo }}
            </span>
          </slot>
        </div>
      </div>

      <div v-if="!readonly" class="w-map-select__panel">
        <button
          v-if="isOverlay"
          type="button"
          class="w-map-select__collapse"
          :aria-expanded="!collapsed"
          :aria-label="collapseTitle"
          :title="collapseTitle"
          @click="toggleCollapsed"
        >
          <Transition name="w-glyph-swap" mode="out-in">
            <i
              :key="collapsed ? 'list' : 'chevron'"
              class="pi"
              :class="collapsed ? 'pi-list' : 'pi-chevron-right'"
            />
          </Transition>
          <span v-if="modelValue.length" class="w-map-select__collapse-count">
            {{ modelValue.length }}
          </span>
        </button>

        <div class="w-map-select__panel-head">
          <IconField>
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="term"
              fluid
              data-kbd-skip
              :placeholder="searchPlaceholder"
              :aria-label="searchPlaceholder"
            />
          </IconField>
          <div class="w-map-select__meta">
            <span class="w-map-select__count">{{ countText }}</span>
            <button
              type="button"
              class="w-map-select__clear"
              :disabled="disabled || !modelValue.length"
              @click="clear"
            >
              {{ clearLabel }}
            </button>
          </div>
        </div>

        <ul class="w-map-select__list">
          <li v-for="feature in visibleFeatures" :key="feature.id">
            <slot name="item" :feature="feature" :selected="isSelected(feature.id)">
              <button
                type="button"
                class="w-map-select__item"
                :class="{ 'w-map-select__item--on': isSelected(feature.id) }"
                :aria-pressed="isSelected(feature.id)"
                :disabled="disabled"
                @click="toggle(feature.id)"
              >
                <span class="w-map-select__box">
                  <i v-if="isSelected(feature.id)" class="pi pi-check" />
                </span>
                <span class="w-map-select__item-text">
                  <span class="w-map-select__item-name">{{ feature.nome }}</span>
                  <span v-if="feature.subtitulo" class="w-map-select__item-sub">
                    {{ feature.subtitulo }}
                  </span>
                </span>
                <i
                  v-if="!feature.geometria"
                  class="pi pi-exclamation-circle w-map-select__item-nogeo"
                  title="Talhão sem contorno cadastrado"
                />
                <span v-if="feature.area != null" class="w-map-select__item-area">
                  {{ areaText(feature) }}
                </span>
              </button>
            </slot>
          </li>
          <li v-if="!visibleFeatures.length" class="w-map-select__empty">
            <slot name="empty">{{ emptyMessage }}</slot>
          </li>
        </ul>
      </div>
    </div>

    <div v-if="temRodape" ref="footer" class="w-map-select__footer">
      <slot name="footer" :area="selectedArea" :features="selectedFeatures">
        <span class="w-map-select__area">
          {{ areaLabel }}
          <strong>{{ areaTotalText }}</strong>
          <span class="w-map-select__area-unit">{{ areaSuffix }}</span>
        </span>
      </slot>
    </div>
  </div>
</template>
