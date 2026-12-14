# Instalação

## Requisitos

| Dependência | Versão |
|---|---|
| Vue | ^3.4 |
| PrimeVue | ^4.0 |
| Axios | ^1.0 |
| dayjs | ^1.11 |
| Node.js | ^18.0 |

## Setup rápido (CLI)

Depois de instalar, rode na raiz do app consumidor:

```bash
npx @wgalleti/primevue-components init
```

Ele checa as peer deps, registra o `WPrimeVuePlugin` + o CSS no seu `main` (idempotente — complementa só o que falta, com backup `.bak`) e instala a skill do Claude Code em `.claude/skills/wpvc/`. `--dry-run` mostra o que faria sem escrever; `--force` sobrescreve a skill.

## Instalação via Git

```bash
yarn add @wgalleti/primevue-components@git+https://github.com/wgalleti/wPrimeVueComponents.git
```

Para fixar uma versão específica:

```bash
yarn add @wgalleti/primevue-components@git+https://github.com/wgalleti/wPrimeVueComponents.git#v1.0.0
```

## Instalação via Link Local (desenvolvimento)

```bash
# No diretório da lib
cd wPrimeVueComponents
yarn install
yarn build
yarn link

# No seu projeto
cd seu-projeto
yarn link @wgalleti/primevue-components
```

## Atualização

```bash
# Git dependency
yarn upgrade @wgalleti/primevue-components

# Link local — rebuild e o link atualiza automaticamente
cd wPrimeVueComponents
yarn build
```

## Verificação

Após instalar, verifique que o import funciona e que o CSS foi importado uma vez no `main`:

```typescript
import { WCrudView, useCrudManager } from '@wgalleti/primevue-components'
import '@wgalleti/primevue-components/style.css'
```

Se usar TypeScript, os tipos devem ser reconhecidos automaticamente via `exports` do package.json.

## CSS por domínio (opcional)

`style.css` traz tudo (~33 KB gzip). Quem usa só parte da suíte importa os domínios de `style/`, na ordem abaixo — a cascata depende dela: `tokens` e `base` sempre primeiro, `touch` por último.

| Ordem | Arquivo | Cobre |
|---|---|---|
| 1 | `style/tokens.css` | tokens `--w-*` |
| 2 | `style/base.css` | base e reset da suíte |
| 3 | `style/crud.css` | `WCrudView`, diálogo, gaveta |
| 4 | `style/form.css` | formulários e campos |
| 5 | `style/ui.css` | componentes de UI |
| 6 | `style/viz.css` | gráficos, calendário, KPIs |
| 7 | `style/tabs.css` | abas |
| 8 | `style/markdown.css` | `WMarkdownView`/`WMarkdownEditor` |
| 9 | `style/motion.css` | camada de movimento |
| 10 | `style/touch.css` | ajustes de toque (sempre por último) |
| fora | `style/map.css` | CSS do leaflet, só se usar `WMapSelect` |

Exemplo só CRUD:

```typescript
import '@wgalleti/primevue-components/style/tokens.css'
import '@wgalleti/primevue-components/style/base.css'
import '@wgalleti/primevue-components/style/crud.css'
import '@wgalleti/primevue-components/style/form.css'
import '@wgalleti/primevue-components/style/motion.css'
import '@wgalleti/primevue-components/style/touch.css'
```

Esse conjunto pesa ~10,4 KB gzip contra ~33,5 KB do `style.css` (cerca de 69% menos). Componentes de outros domínios que o app usar (por exemplo `WKpiGrid`, `WTabs`) ficam sem estilo se o arquivo do domínio faltar; na dúvida, fique com o `style.css`. Não misture `style.css` com os arquivos de domínio.
