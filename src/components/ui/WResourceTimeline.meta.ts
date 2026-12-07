import { defineComponentMeta } from '@/types/componentMeta'

export default defineComponentMeta({
  category: 'UI',
  icon: 'pi pi-align-left',
  summary:
    'Linha do tempo por recurso (sala, professor, quadra): blocos sobre a régua de horas, faixas para sobreposição, linha do agora e select por teclado.',
  examples: [
    {
      name: 'Dia de tatames',
      props: {
        from: '2026-12-07T06:00:00',
        to: '2026-12-07T22:00:00',
        now: '2026-12-07T18:30:00',
        resources: [
          { id: 'a', label: 'Tatame 1' },
          { id: 'b', label: 'Tatame 2' },
        ],
        events: [
          {
            id: 1,
            resourceId: 'a',
            start: '2026-12-07T07:00:00',
            end: '2026-12-07T08:00:00',
            title: 'Adulto manhã',
            state: 'done',
          },
          {
            id: 2,
            resourceId: 'a',
            start: '2026-12-07T18:00:00',
            end: '2026-12-07T19:00:00',
            title: 'Kids',
          },
          {
            id: 3,
            resourceId: 'b',
            start: '2026-12-07T18:00:00',
            end: '2026-12-07T19:30:00',
            title: 'Competição',
            state: 'attention',
          },
          {
            id: 4,
            resourceId: 'b',
            start: '2026-12-07T19:00:00',
            end: '2026-12-07T20:00:00',
            title: 'Judô',
            state: 'canceled',
          },
        ],
      },
    },
    {
      name: 'Sem recursos',
      props: { from: '2026-12-07T06:00:00', to: '2026-12-07T22:00:00', resources: [], events: [] },
    },
  ],
})
