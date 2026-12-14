# Visual fluente (perfil opt-in, movimento, CRUD em gaveta, CSS por domínio)

**Problema.** A suíte tem cara de aplicação desktop: tabela zebrada e pequena por padrão, raio de 7px, cabeçalho em caixa alta, quase nenhum movimento no CRUD e todo formulário num modal centrado.

**Decisão (2026-12-14).** Ficar no PrimeVue 4 (v5 fora por investimento). Não migrar para shadcn-vue nem Volt: os dois exigem utilitárias Tailwind dentro do pacote e um major. O visual novo entra **opt-in** por `html[data-w-look="fluent"]`, no mesmo mecanismo do `data-density`; os padrões atuais não mudam num minor.

**Escopo.**
1. Onda 1 — preset do PrimeVue exportado pela suíte + perfil visual `fluent` em tokens.
2. Onda 2 — camada de movimento em CSS (overlays, linhas, feedback de pressão), com `prefers-reduced-motion`.
3. Onda 3 — formulário do CRUD em gaveta lateral como opção do `WCrudView`.
4. Onda 4 — CSS por domínio com exports próprios, mantendo `./style.css` agregado.

**Fora.** PrimeVue 5, Reka UI, `motion-v`, Tailwind no pacote, troca de padrão (fica para um major).
