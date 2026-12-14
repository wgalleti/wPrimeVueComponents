# wPrimeVueComponents — Project Instructions

## Overview

Biblioteca de componentes Vue 3 baseada em PrimeVue 4 para padronizar componentes reutilizáveis em projetos internos. O escopo inclui CRUD management, componentes de UI, composables utilitários e mais — tudo o que for recorrente entre projetos. Distribuída como pacote npm privado com build via Vite library mode.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Vue 3.4+ (Composition API, `<script setup>`) |
| UI Base | PrimeVue 4.x em modo **styled** (preset sobre Aura; peer `^4.2.0`). PrimeVue 5 fora de escopo por decisão de investimento |
| Styling | CSS próprio por tokens `--w-*` em `src/assets/*.css` (ver "Padrão de CSS"). Sem Tailwind no pacote; o playground usa Tailwind 3.4 só para a casca |
| Language | TypeScript 5.7+ (strict mode) |
| Build | Vite 8.x (library mode) |
| HTTP | Axios 1.x (injetado via plugin, NÃO bundleado) |
| Dates | dayjs 1.x |
| Masks | maska 3.x |
| Package Manager | yarn |

## Architecture

```
src/
├── index.ts              # Re-export público (composables + components + types)
├── plugin.ts             # Vue plugin install()
├── types/                # Interfaces TypeScript exportadas
│   ├── index.ts
│   ├── crud.ts           # ColumnDef, FieldDef, RowAction, CrudManagerConfig
│   └── api.ts            # ApiResponse, PaginatedResponse
├── composables/          # Hooks reutilizáveis
│   ├── index.ts
│   ├── useCrudManager.ts # Composable principal de CRUD
│   ├── useApi.ts         # Fetch paginado low-level
│   ├── useAppToast.ts    # Wrapper PrimeVue Toast
│   ├── useAppConfirm.ts  # Wrapper PrimeVue ConfirmDialog
│   ├── useApiError.ts    # Extração de erros DRF
│   ├── useFormatters.ts  # Formatters BR (moeda, data, CPF, CNPJ, tel)
│   └── usePagination.ts  # Helper de paginação
├── components/           # Componentes Vue (prefixo W): crud/, form/, ui/, charts/
│   ├── index.ts
│   ├── crud/             # Componentes de CRUD
│   │   ├── WCrudView.vue
│   │   ├── WCrudFormDialog.vue
│   │   └── WCrudColumnRenderer.vue
│   ├── form/             # Componentes de formulário standalone
│   │   ├── WAutoCompleteFK.vue
│   │   └── WImageCropper.vue
│   ├── ui/               # Componentes de UI genéricos
│   └── charts/           # Gráficos (WChart e afins)
├── assets/               # CSS por domínio + tokens.css
└── utils/                # Funções utilitárias internas
    ├── dates.ts
    └── masks.ts
```

A pasta `components/` é organizada por domínio. Novos componentes que não sejam CRUD vão em `form/`, `ui/`, ou novas pastas conforme a necessidade.

## Conventions

### Naming
- Componentes: prefixo `W` + PascalCase (`WCrudView`, `WAutoCompleteFK`)
- Composables: `useXxx` (`useCrudManager`, `useAppToast`)
- Types: PascalCase sem prefixo (`ColumnDef`, `FieldDef`, `CrudManagerConfig`)
- Utils: camelCase, funções puras

### Code Style
- Sempre `<script setup lang="ts">` em componentes
- Generics em composables: `useCrudManager<T>(config)`
- Props com `defineProps<{}>()` tipado (sem runtime validation)
- Emits com `defineEmits<{}>()` tipado
- `ref()` para valores simples, `reactive()` para objetos complexos
- `computed()` para derivados, nunca getters manuais
- Sem `any` — usar `unknown` + type narrowing quando necessário
- Exports nomeados em todos os `index.ts` para tree-shaking

### Component Design
- Todos os componentes devem ter slots para override de qualquer seção visual
- Props devem ter defaults sensatos — funcionar com configuração mínima
- Eventos tipados via `defineEmits`
- Sem estado global nos componentes — estado vem do composable via props

### API Contract
- Axios é injetado via plugin, nunca importado diretamente
- Composables acessam axios via `inject('w-axios')`
- Resposta paginada esperada: `{ data: T[], page: number, page_size: number, rows: number }`
- Erros no formato DRF: `{ detail: string }`, `{ field: [errors] }`, ou string

### Build & Distribution
- Vite library mode: ESM output + declaration files
- Peer dependencies: vue, primevue, axios, dayjs (NÃO bundlear)
- Dependencies bundleadas: maska
- package.json exports: `"."`, `"./components"`, `"./composables"`, `"./types"`
- CSS: `"./style.css"` (agregado) e `"./style/*"` (um arquivo por domínio em `dist/style/`, gerado pelo plugin `perDomainStyles` do `vite.config.ts`; `map.css` = leaflet). Domínio novo em `src/assets/` entra na lista `STYLE_DOMAINS` do plugin, na ordem do `src/index.ts`

## Development

```bash
# Instalar dependências
yarn install

# Dev (playground)
yarn dev

# Build da lib
yarn build

# Type check
yarn type-check

# Site publicado (docs + playground em /playground/) — é o que o Pages faz
yarn site:build
```

## Checklist de componente novo (OBRIGATÓRIO antes do commit)

Todo componente novo (ou mudança de props/events/slots) só está PRONTO quando TODOS os itens abaixo existirem. Nenhum `feat:` de componente pode ser commitado com item faltando:

1. **Sidecar** `NomeDoComponente.meta.ts` ao lado do SFC (`defineComponentMeta`: category, icon, summary, examples)
2. **Manifest regenerado**: `yarn meta` (o CI valida com `meta:check`)
3. **Teste** `NomeDoComponente.test.ts` cobrindo render + eventos principais
4. **Página VitePress** `docs/components/nome-do-componente.md` (nome hifenizado) usando `<ApiTable name="NomeDoComponente" />` — nunca tabela de props escrita à mão
5. **Entrada no sidebar** em `docs/.vitepress/config.ts`, na categoria correta, em ordem alfabética
6. **Export** no barrel (`src/components/index.ts` + `src/index.ts`) e types em `src/types/`

Rode `yarn docs:check` antes do commit — o gate (também no CI) valida sidecar, `<ApiTable>`, sidebar, export e páginas órfãs; teste ainda sai como aviso enquanto houver débito histórico.

Lembrete: o deploy das docs roda a cada push na main — componente sem doc = buraco imediato no site publicado. No 0.12.0 isso aconteceu (5 componentes sem doc/sidebar); não repetir.

## Padrão de CSS (OBRIGATÓRIO — `yarn style:check` no CI)

- **Todo valor sai de `src/assets/tokens.css`** pelo prefixo `--w-*` (cor, espaço, tipografia, raio, sombra, movimento, densidade, medidas de elemento). Nenhum CSS de componente escreve literal, lê `--p-*` direto ou o nome curto do app (`--fg`, `--space-2`) — `tokens.css` faz a ponte `app → PrimeVue → default`.
- **CSS mora em `src/assets/<domínio>.css`** (`base`, `crud`, `form`, `ui`, `viz`, `tabs`, `markdown`, `motion`, `touch` por último) — não em `<style>` do SFC, salvo bloco `scoped` pequeno e também só com tokens. Novo componente: classe `.w-<nome>` (BEM com `__` e `--`) no arquivo do domínio.
- **Zero utilitária Tailwind e zero `style=""` com literal nos templates**; `:style` só com `var(--w-*)` ou knob por instância (`--w-col-span`).
- **Sem variante `.dark` à mão** — o tema vem pelo token.
- **Literal só com exceção declarada**: comentário no fim da linha dizendo por quê (hoje: o que fica sobre a foto de satélite no `WMapSelect` e o palco do `WImageCropper`).
- Breakpoints: só 599 / 839 / 1199px.
- Valor que se repete em dois componentes é token que falta nomear — promova em `tokens.css` em vez de copiar.

## Do NOT
- Criar instância axios interna — sempre usar a injetada
- Usar PrimeVue `useStyle()` — styling é responsabilidade do projeto consumidor
- Importar Tailwind classes hardcoded nem `style=""` com literal — classe `.w-*` + tokens `--w-*` (ver "Padrão de CSS")
- Usar `__all__` ou wildcard exports
- Adicionar dependências pesadas sem discutir antes
- Quebrar a API pública sem bump de major version

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
