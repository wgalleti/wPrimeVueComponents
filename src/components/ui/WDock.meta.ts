import { defineComponentMeta } from '@/types/componentMeta'

export default defineComponentMeta({
  category: 'UI',
  icon: 'pi pi-window-minimize',
  summary:
    'Doca flutuante de baixo da casca: atalho da paleta de comandos, contexto do momento anunciado ao leitor de tela e botão de menu no tablet em pé.',
  examples: [
    { name: 'Padrão', props: { shortcut: 'Ctrl K' } },
    { name: 'Texto próprio', props: { commandLabel: 'Buscar aluno, turma ou cobrança', shortcut: '⌘K' } },
    { name: 'Busca compacta', props: { compactSearch: true, shortcut: 'Ctrl K' } },
  ],
})
