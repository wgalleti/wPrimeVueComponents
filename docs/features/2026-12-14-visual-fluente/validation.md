# Validação

## Ondas 1–3 (2026-12-14)
- `style:check`, `type-check`, `lint` (0 erros, 25 warnings antigos), `meta:check`, `docs:check`: pass.
- `vitest run`: 93 arquivos, 1258 testes, todos passando.
- `build` e `docs:build`: pass; `dist/preset.js` importa `@primeuix/themes`.
- Prints (locais, ignorados pelo git) em `prints/`: CRUD clássico × fluent claro/escuro, formulário, gaveta criar/editar desktop e celular.
- Não medido: pixel-diff do visual clássico antes/depois (conferido a olho), trace de performance das animações (conferido pelo `transition-property` computado).

## Onda 4 (2026-12-14)
- `build` pass; `dist/style/*.css` (11 arquivos) gerados; agregado `style.css` byte-a-byte igual ao de antes (`cmp`).
- `npm pack --dry-run` inclui `dist/style/*`.
- Trava no build: CSS novo em `src/assets` fora de `STYLE_DOMAINS` derruba o build.
- Não testado: um app consumidor real importando só os domínios.
