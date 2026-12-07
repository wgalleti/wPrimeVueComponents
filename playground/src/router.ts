import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'

export const router = createRouter({
  // Publicado em GitHub Pages (servidor estático, sem fallback para SPA):
  // hash history mantém os links profundos funcionando. Em dev, history normal.
  history: import.meta.env.PROD
    ? createWebHashHistory(import.meta.env.BASE_URL)
    : createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('./views/HomeView.vue'),
    },
    {
      path: '/basic-crud',
      name: 'basic-crud',
      component: () => import('./views/BasicCrudView.vue'),
    },
    {
      path: '/advanced-crud',
      name: 'advanced-crud',
      component: () => import('./views/AdvancedCrudView.vue'),
    },
    {
      path: '/showcase',
      name: 'showcase',
      component: () => import('./views/ShowcaseView.vue'),
    },
    {
      path: '/real-api',
      name: 'real-api',
      component: () => import('./views/real-api/RealApiCrudView.vue'),
    },
    {
      path: '/workbench',
      name: 'workbench',
      component: () => import('./views/WorkbenchView.vue'),
    },
    {
      path: '/keyboard',
      name: 'keyboard',
      component: () => import('./views/KeyboardCrudView.vue'),
    },
    {
      path: '/recomendacao',
      name: 'recomendacao',
      component: () => import('./views/RecomendacaoView.vue'),
    },
    {
      path: '/ponto-medicao',
      name: 'ponto-medicao',
      component: () => import('./views/PontoMedicaoView.vue'),
    },
    {
      path: '/datepicker',
      name: 'datepicker',
      component: () => import('./views/DatePickerView.vue'),
    },
    {
      path: '/markdown-kanban',
      name: 'markdown-kanban',
      component: () => import('./views/MarkdownKanbanView.vue'),
    },
    {
      path: '/painel-operacional',
      name: 'painel-operacional',
      component: () => import('./views/PainelOperacionalView.vue'),
    },
    {
      path: '/paleta',
      name: 'paleta',
      component: () => import('./views/PaletaView.vue'),
    },
    {
      path: '/novidades-visuais',
      name: 'novidades-visuais',
      component: () => import('./views/NovidadesVisuaisView.vue'),
    },
    {
      path: '/carregamento',
      name: 'carregamento',
      component: () => import('./views/CarregamentoView.vue'),
    },
  ],
})
