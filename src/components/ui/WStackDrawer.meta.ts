import { defineComponentMeta } from '@/types/componentMeta'

export default defineComponentMeta({
  category: 'UI',
  icon: 'pi pi-clone',
  summary:
    'Gaveta de pilha (ficha sobre ficha) sobre o Drawer do PrimeVue, com trilha para voltar a qualquer nível e folha de baixo no tablet em pé.',
  examples: [
    {
      name: 'Dois níveis',
      props: {
        visible: true,
        rootLabel: 'Alunos',
        stack: [
          { id: 1, label: 'Marina Souza' },
          { id: 2, label: 'Cobrança de maio' },
        ],
      },
    },
    {
      name: 'Folha de baixo',
      props: { visible: true, position: 'bottom', handle: true, stack: [{ id: 1, label: 'Marina Souza' }] },
    },
  ],
})
