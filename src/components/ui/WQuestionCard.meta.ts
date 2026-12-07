import { defineComponentMeta } from '@/types/componentMeta'

export default defineComponentMeta({
  category: 'UI',
  icon: 'pi pi-question-circle',
  summary:
    'Cartão-pergunta dos blocos do Início: título, pergunta de apoio, quatro tons (padrão, escuro, suave, destaque), card clicável e ocupação de colunas na grade.',
  examples: [
    { name: 'Padrão', props: { title: 'Turma Kids', question: 'Segunda · 18h' } },
    { name: 'Escuro', props: { title: 'Aula agora', question: 'Quem está no tatame?', tone: 'dark' } },
    { name: 'Suave', props: { title: 'Cobranças de hoje', question: 'O que vence?', tone: 'soft' } },
    { name: 'Destaque', props: { title: 'Chamada aberta', question: 'Falta fechar', tone: 'highlight' } },
  ],
})
