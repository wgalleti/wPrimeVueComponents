<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Dialog from 'primevue/dialog'
import Drawer from 'primevue/drawer'
import { useTabHost } from '@/types/routeTabs'
import WButton from '@/components/ui/WButton.vue'
import type { FieldDef } from '@/types/field'
import WFormRenderer from '@/components/form/WFormRenderer.vue'
import { useFormKeyboardNav } from '@/composables/useFormKeyboardNav'

// Dentro da navegação por abas, o dialog pendura no pane da própria aba
// (some e volta com ela, intacto); fora de abas, o body de sempre.
const tabHost = useTabHost()

const props = withDefaults(
  defineProps<{
    visible: boolean
    title: string
    fields: FieldDef[]
    formData: Record<string, unknown>
    isEditing: boolean
    saving: boolean
    disabled?: boolean
    /** Largura da janela: do dialog e, em `formContainer='drawer'`, da gaveta
     *  (que vira tela cheia abaixo de 599px). */
    width?: string
    /** Contêiner do formulário: `'dialog'` (modal centrado, padrão) ou `'drawer'`
     *  (gaveta à direita). Mesmos slots, eventos, foco, Enter/Esc e botões.
     *  A gaveta não pendura no pane da aba (o Drawer do PrimeVue vai ao body). */
    formContainer?: 'dialog' | 'drawer'
    /** Nº de colunas do grid do form (repassado ao WFormRenderer; default 2). */
    formColumns?: number
    /** Navegação por teclado estilo desktop: foca o 1º campo ao abrir e o Enter
     *  pula para o próximo campo até o botão de salvar. Opt-in. */
    keyboardNav?: boolean
    /** Largura da coluna do slot `#aside` (track do grid: `'24rem'`, `'2fr'`…).
     *  Default: metade do dialog. Só vale quando o slot está preenchido. */
    asideWidth?: string
    /** Erros por campo vindos do servidor (repassado ao WFormRenderer). */
    errors?: Record<string, string>
  }>(),
  {
    width: '480px',
    formContainer: 'dialog',
    disabled: false,
    formColumns: undefined,
    asideWidth: undefined,
  },
)

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'update:field': [field: string, value: unknown, automatico?: boolean]
  save: []
}>()

const rendererRef = ref<InstanceType<typeof WFormRenderer> | null>(null)
const formRef = ref<HTMLFormElement | null>(null)

function onSave() {
  if (rendererRef.value) {
    const errors = rendererRef.value.validateAll()
    if (errors.length === 0) {
      emit('save')
    }
  } else {
    emit('save')
  }
}

// Navegação por teclado (opt-in) — sem watchers: @keydown.capture no <form> + @show no Dialog.
const { focusFirst, handleKeydown } = useFormKeyboardNav(formRef, {
  enabled: () => props.keyboardNav === true,
  onSubmit: onSave,
})

const isDrawer = computed(() => props.formContainer === 'drawer')
const containerProps = computed(() =>
  isDrawer.value
    ? {
        position: 'right',
        dismissable: false,
        blockScroll: true,
        class: 'w-crud-form-drawer',
        style: { '--w-form-drawer-w': props.width },
      }
    : {
        appendTo: tabHost?.hostEl.value ?? 'body',
        style: { width: props.width },
        draggable: false,
        class: 'w-crud-form-dialog',
      },
)

// Clear errors when dialog opens
watch(
  () => props.visible,
  (val) => {
    if (val && rendererRef.value) {
      rendererRef.value.clearErrors()
    }
  },
)
</script>

<template>
  <component
    :is="isDrawer ? Drawer : Dialog"
    v-bind="containerProps"
    :visible="visible"
    :header="title"
    modal
    @update:visible="emit('update:visible', $event)"
    @show="focusFirst"
  >
    <!-- Com `#aside` preenchido o form vira duas colunas: os campos à esquerda e o
         painel à direita (a prévia do que vai ser gravado, o documento filho que
         acompanha o preenchimento). Abaixo de 840px empilha, painel depois dos
         campos — é onde o dialog já ocupa a tela inteira. -->
    <form
      ref="formRef"
      class="w-crud-form"
      :class="{ 'w-crud-form--with-aside': $slots.aside }"
      :style="asideWidth ? { '--w-form-aside': asideWidth } : undefined"
      @submit.prevent="onSave"
      @keydown.capture="handleKeydown"
    >
      <div class="w-crud-form-main">
        <WFormRenderer
          ref="rendererRef"
          :fields="fields"
          :form-data="formData"
          :is-editing="isEditing"
          :disabled="disabled"
          :columns="formColumns"
          :errors="errors"
          @update:field="(f, v, auto) => emit('update:field', f, v, auto)"
        >
          <!-- Forward field-* slots from parent. Só os fornecidos: o renderer usa a
               presença do slot para mostrar o erro do campo e abrir mão do fallback. -->
          <template
            v-for="field in fields.filter((f) => $slots[`field-${f.field}`])"
            :key="`fwd-${field.field}`"
            #[`field-${field.field}`]="slotData"
          >
            <slot :name="`field-${field.field}`" v-bind="slotData" />
          </template>
          <!-- Forward image-* slots from parent -->
          <template
            v-for="field in fields.filter((f) => f.type === 'image')"
            :key="`img-${field.field}`"
            #[`image-${field.field}`]="slotData"
          >
            <slot :name="`image-${field.field}`" v-bind="slotData" />
          </template>
        </WFormRenderer>

        <!-- Depois dos campos, antes do rodapé: prévia do que vai ser gravado, saldo do
           que foi escolhido, aviso dependente do preenchimento. É conteúdo do form
           (reage ao que está digitado), não ação — por isso não vive no `#footer`. -->
        <slot name="after-fields" :form-data="formData" :is-editing="isEditing" />
      </div>

      <aside v-if="$slots.aside" class="w-crud-form-aside">
        <slot name="aside" :form-data="formData" :is-editing="isEditing" />
      </aside>

      <!-- Footer -->
      <div class="w-crud-form-footer">
        <slot name="footer" :saving="saving" :disabled="disabled">
          <WButton
            variant="ghost"
            :label="disabled ? 'Fechar' : 'Cancelar'"
            :disabled="saving"
            data-kbd-skip
            @click="emit('update:visible', false)"
          />
          <WButton
            v-if="!disabled"
            type="submit"
            :label="isEditing ? 'Atualizar' : 'Salvar'"
            icon="pi pi-check"
            :loading="saving"
          />
        </slot>
      </div>
    </form>
  </component>
</template>
