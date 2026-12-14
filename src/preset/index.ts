import Aura from '@primeuix/themes/aura'
import { definePreset } from '@primeuix/themes'

/**
 * Preset do PrimeVue alinhado aos tokens da suíte (`--w-*`): raio, anel de foco e sombras
 * de overlay leem a mesma fonte que o CSS da suíte. Um preset só serve aos dois visuais:
 * `html[data-w-look='fluent']` troca os tokens e o preset acompanha.
 *
 *   app.use(PrimeVue, { theme: { preset: WPreset } })
 *   // trocar a cor: definePreset(WPreset, { semantic: { primary: {...} } })
 *
 * Exige `@primeuix/themes` (peer opcional) e o `style.css` da suíte carregado.
 */
export const WPreset = definePreset(Aura, {
  semantic: {
    focusRing: {
      width: 'var(--w-focus-ring-w)',
      style: 'solid',
      color: '{primary.color}',
      offset: 'var(--w-focus-ring-offset)',
      shadow: 'var(--w-focus-ring-shadow)',
    },
    formField: {
      borderRadius: 'var(--w-radius)',
    },
    overlay: {
      select: { borderRadius: 'var(--w-radius-lg)', shadow: 'var(--w-shadow-md)' },
      popover: { borderRadius: 'var(--w-radius-lg)', shadow: 'var(--w-shadow-md)' },
      modal: { borderRadius: 'var(--w-radius-xl)', shadow: 'var(--w-shadow-lg)' },
    },
  },
})
