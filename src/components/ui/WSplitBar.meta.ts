import { defineComponentMeta } from '@/types/componentMeta'

export default defineComponentMeta({
  category: 'UI',
  icon: 'pi pi-align-justify',
  summary:
    'Barra dividida em trechos proporcionais (placar da chamada, gaveta do caixa), com trecho hachurado por forma e descrição acessível da soma.',
  examples: [
    {
      name: 'Chamada',
      props: {
        label: 'Chamada de hoje',
        segments: [
          { value: 18, tone: 'success', label: 'presentes' },
          { value: 4, tone: 'hatched', label: 'faltas' },
          { value: 2, tone: 'neutral', label: 'justificadas' },
        ],
      },
    },
    {
      name: 'Gaveta do caixa',
      props: {
        segments: [
          { value: 840, tone: 'primary', label: 'em dinheiro' },
          { value: 320, tone: 'info', label: 'em cartão' },
        ],
      },
    },
    { name: 'Sem dados', props: { segments: [] } },
  ],
})
