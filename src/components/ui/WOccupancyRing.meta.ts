import { defineComponentMeta } from '@/types/componentMeta'

export default defineComponentMeta({
  category: 'UI',
  icon: 'pi pi-circle',
  summary:
    'Anel de ocupação (vagas, lotação): arco de value sobre total, tom de perigo acima de 100% e descrição "18 de 24" para leitor de tela.',
  examples: [
    { name: 'Com vagas', props: { value: 18, total: 24, label: 'Turma Kids' } },
    { name: 'Lotada', props: { value: 24, total: 24, severity: 'warning' } },
    { name: 'Acima da capacidade', props: { value: 26, total: 24, size: 'lg' } },
    { name: 'Sem capacidade', props: { value: 0, total: 0, size: 'sm' } },
  ],
})
