# Visual: perfil fluent e preset

O visual padrão da suíte (raio de 7px, tabela zebrada, cabeçalho em caixa alta) **não muda**. O visual mais leve é opt-in, no mesmo mecanismo da densidade: um atributo no `<html>`.

## Ligar o perfil fluent

```ts
// antes da primeira pintura (main.ts), como a densidade
document.documentElement.dataset.wLook = 'fluent'
```

Ou direto no HTML: `<html data-w-look="fluent">`. Para voltar ao padrão, remova o atributo. Funciona junto com `data-density="compact"` (a densidade vence nos controles).

## Só o movimento

Quem quer o movimento do perfil (diálogo subindo, gaveta, overlay, toast, botão, realces de "salvo") sem mudar raio, sombra, zebrado nem cabeçalho da tabela liga `data-w-motion`:

```ts
document.documentElement.dataset.wMotion = 'on'
```

Detalhes em [Movimento](/css/motion).

## O que o perfil muda

| Token | Padrão | Fluent |
|---|---|---|
| `--w-radius-sm` / `--w-radius` / `--w-radius-lg` / `--w-radius-xl` | 5 / 7 / 9 / 11px | 8 / 10 / 14 / 20px |
| `--w-shadow-xs`, `--w-shadow-sm`, `--w-shadow-md`, `--w-shadow-lg`, `--w-shadow-hover` | sombra quase inexistente | camadas suaves, derivadas de `--w-shadow-ink` (valem nos dois temas) |
| `--w-zebra` | tinta do primário | `transparent` |
| `--w-row-hover` | 14% do primário | 6% do primário |
| `--w-control-h` / `--w-control-h-sm` | 38 / 32px | 40 / 34px |
| `--w-cell-py`, `--w-card-pad` | 0,625rem, 1,25rem | 0,875rem, 1,5rem |
| `--w-ease` | `ease` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--w-focus-ring-w`, `--w-focus-ring-offset`, `--w-focus-ring-shadow` | 1px, 2px, nenhuma | 2px, 1px, anel suave do primário |

Além dos tokens, o perfil ajusta o cabeçalho da tabela (sem caixa alta e sem fundo cinza), cartões e diálogos (sombra no lugar da borda dura) e o foco dos campos do formulário.

## Sobrescrever

Os nomes curtos do app continuam valendo (`--radius`, `--shadow-md`, `--control-h`...). Para ajustar só um valor, sobrescreva o token **depois** de importar o CSS da suíte:

```css
html[data-w-look='fluent'] {
  --w-radius: 0.5rem;
}
```

## Preset do PrimeVue

O preset `WPreset` liga raio dos campos, anel de foco e sombras de overlay (select, popover, modal) aos tokens acima. Um só serve aos dois visuais, porque o perfil troca os tokens e o preset acompanha.

```bash
yarn add @primeuix/themes   # peer opcional: só quem usa o preset precisa
```

```ts
import PrimeVue from 'primevue/config'
import { WPreset } from '@wgalleti/primevue-components/preset'
import '@wgalleti/primevue-components/style.css'

app.use(PrimeVue, { theme: { preset: WPreset } })
```

Para trocar a cor, derive dele:

```ts
import { definePreset } from '@primeuix/themes'

const AppPreset = definePreset(WPreset, {
  semantic: { primary: { 500: '#ea580c' /* ... */ } },
})
```
