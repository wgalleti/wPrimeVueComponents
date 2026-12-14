import { defineComponentMeta } from '@/types/componentMeta'

export default defineComponentMeta({
  category: 'CRUD',
  icon: 'pi pi-window-maximize',
  summary:
    'Dialog de formulário para criar/editar registros de um CRUD, com painel lateral opcional (#aside) para o documento filho.',
  examples: [
    {
      name: 'Config',
      props: {
        visible: true,
        title: 'Novo cliente',
        fields: [
          { field: 'nome', label: 'Nome', type: 'text', required: true },
          { field: 'email', label: 'E-mail', type: 'text' },
        ],
        formData: { nome: '', email: '' },
        isEditing: false,
        saving: false,
      },
    },
    {
      name: 'Em gaveta',
      props: {
        visible: true,
        title: 'Editar cliente',
        formContainer: 'drawer',
        fields: [
          { field: 'nome', label: 'Nome', type: 'text', required: true },
          { field: 'email', label: 'E-mail', type: 'text' },
        ],
        formData: { nome: 'Ana', email: 'ana@exemplo.com' },
        isEditing: true,
        saving: false,
      },
    },
  ],
})
