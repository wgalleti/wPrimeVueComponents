import { defineComponentMeta } from '@/types/componentMeta'

export default defineComponentMeta({
  category: 'UI',
  icon: 'pi pi-sort-numeric-up',
  summary:
    'Número que conta até o valor, com o valor final no nome acessível e sem movimento quando o usuário pede menos.',
  examples: [
    { name: 'Inteiro', props: { value: 128 } },
    {
      name: 'Moeda',
      props: { value: 1284300, duration: 1200 },
      description: 'Passe `format` no código para moeda ou percentual.',
    },
  ],
})
