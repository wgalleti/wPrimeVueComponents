import { defineComponentMeta } from '@/types/componentMeta'

export default defineComponentMeta({
  category: 'UI',
  icon: 'pi pi-ellipsis-h',
  summary:
    'Pontos de frequência por ocorrência: presença cheia, falta hachurada, cancelada tracejada e futura vazia, com "6 de 8 aulas" para leitor de tela.',
  examples: [
    {
      name: 'Mês',
      props: {
        label: 'Frequência de maio',
        values: ['present', 'present', 'missed', 'present', 'canceled', 'present', 'present', null],
      },
    },
    {
      name: 'Em grade',
      props: {
        columns: 7,
        values: ['present', 'missed', 'present', 'present', null, null, null, null, null, null],
      },
    },
  ],
})
