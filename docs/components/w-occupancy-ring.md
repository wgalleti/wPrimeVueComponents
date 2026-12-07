# WOccupancyRing

**Anel de ocupação**: `value` de `total` (vagas de uma turma, lotação de uma sala). O centro mostra
o `value` ou o que vier no slot.

- O arco trava em 100%. Acima disso o anel muda para o tom de perigo e a descrição acessível
  continua dizendo o número real ("26 de 24"). `total` 0 não quebra: arco vazio.
- `role="img"` com nome `"<label>: 18 de 24"`; o desenho e o centro são `aria-hidden`.
- `severity` força o tom (`primary`, `success`, `warning`, `danger`, `info`, `neutral`, `highlight`).
- `size`: `sm`, `md` (padrão) e `lg`, pelos tokens `--w-ring-sm|md|lg`.
- O arco anima ao mudar; com `prefers-reduced-motion: reduce`, não.

## API

<ApiTable name="WOccupancyRing" />

## Exemplo

```vue
<WOccupancyRing :value="18" :total="24" label="Turma Kids" />
<WOccupancyRing :value="24" :total="24" severity="warning" size="lg">
  <template #default>Lotada</template>
</WOccupancyRing>
```
