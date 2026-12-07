import { defineComponentMeta } from '@/types/componentMeta'

export default defineComponentMeta({
  category: 'UI',
  icon: 'pi pi-window-maximize',
  summary:
    'Modal centrado de tamanho fixo com trilha (ficha sobre ficha), irmão do WStackDrawer: cabeçalho com voltar, abas e rodapé parados, só o corpo rola.',
  examples: [
    {
      name: 'Dois níveis',
      props: {
        visible: true,
        stack: [
          { id: 1, label: 'Marina Souza' },
          { id: 2, label: 'Cobrança de maio' },
        ],
      },
    },
  ],
})
