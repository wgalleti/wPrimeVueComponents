# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [2.15.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.15.0...v2.15.1) (2026-12-18)

### Correções

* **form:** move the autofocus mark to the field the user is in so the dialog does not steal focus ([2ea52d4](https://github.com/wgalleti/wPrimeVueComponents/commit/2ea52d4313e95759e1e5d5f38a2015f0906047da))
* **ui:** keep the AutoComplete list still while typing ([df9f5a1](https://github.com/wgalleti/wPrimeVueComponents/commit/df9f5a1002dc6bcb8355097757496fc79f171a33))
## [2.15.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.14.0...v2.15.0) (2026-12-18)

### Funcionalidades

* **ui:** add data-w-motion to turn on the suite motion without the fluent look ([5e5e0a8](https://github.com/wgalleti/wPrimeVueComponents/commit/5e5e0a82a4c37332af8fc015549a768b367d6dac))
## [2.14.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.13.0...v2.14.0) (2026-12-18)

### Funcionalidades

* **ui:** flash the saved card and mark the step that just became current ([c44050d](https://github.com/wgalleti/wPrimeVueComponents/commit/c44050d480758ee8901971eaacec0605cbdadce2))
* **ui:** keep tab switches still by default and drop the blur from the icon swap ([c6e1388](https://github.com/wgalleti/wPrimeVueComponents/commit/c6e1388d8321fae62d4239905ba436a1b33ec7a7))
* **ui:** open the command palette without animation and gate hover lifts ([65e164f](https://github.com/wgalleti/wPrimeVueComponents/commit/65e164f6ad690d0871d072ff9c0a397ccb8c508f))

### Correções

* **crud:** read card transitions from motion tokens and stop animating progress width ([d64781c](https://github.com/wgalleti/wPrimeVueComponents/commit/d64781c103db7f3a24d1461c5742c66713d5ec5c))
* **scripts:** check literal durations in multi-line transitions ([9fcefb2](https://github.com/wgalleti/wPrimeVueComponents/commit/9fcefb20b6b257169ae76cc6e82d994889ea75ca))
* **viz:** lift kanban and timeline cards only under a fine pointer ([d329fd2](https://github.com/wgalleti/wPrimeVueComponents/commit/d329fd2bbb159c86df9717175613941a431c77a5))

### Documentação

* list the new motion tokens and close the fluent pending items ([21ed53a](https://github.com/wgalleti/wPrimeVueComponents/commit/21ed53a52fc39d90c3c4a1ad578642a49c808bdc))
* **motion:** document what animates, what stays still and the declared exceptions ([6a35cc5](https://github.com/wgalleti/wPrimeVueComponents/commit/6a35cc5112e5dfb2582c126c17244ac0910e74ee))
* open the motion across the suite feature with waves 0 to 2 ([56513fb](https://github.com/wgalleti/wPrimeVueComponents/commit/56513fba9272184d8b81ab51c96ddc4e20a6d26b))
* **playground:** show a live line figure in the empty state illustration slot ([681370f](https://github.com/wgalleti/wPrimeVueComponents/commit/681370fcbfb89b68ee1bdacbbadee78e9488a148))
* **playground:** show the step a server update moves the progress flow to ([5fd2841](https://github.com/wgalleti/wPrimeVueComponents/commit/5fd2841c512792cb109eb476d8231f0d8e7c3292))
## [2.13.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.12.0...v2.13.0) (2026-12-14)

### Funcionalidades

* **build:** ship the stylesheet split by domain ([c2c0d74](https://github.com/wgalleti/wPrimeVueComponents/commit/c2c0d74e70e15fc2277c03718a9b06b7fd05c41f))
* **crud:** highlight the row that was just saved ([5128a55](https://github.com/wgalleti/wPrimeVueComponents/commit/5128a55e925004685b3e8fb8dcc9e645caa008ba))
* **crud:** open the CRUD form in a side drawer ([7c00efa](https://github.com/wgalleti/wPrimeVueComponents/commit/7c00efa8d72528b9152977b88d128b035f51bd69))
* **theme:** add the opt-in fluent look and a token-aligned preset ([1c3b6ce](https://github.com/wgalleti/wPrimeVueComponents/commit/1c3b6ce269124f6dfacc610df9e35782f4b98aaa))
* **ui:** add an opt-in motion layer for overlays and buttons ([6fdc33c](https://github.com/wgalleti/wPrimeVueComponents/commit/6fdc33c7dec0f5174e768d929a99b6e2f8f1edb6))
* **ui:** bring the modal up from the bottom of the screen ([b2f9577](https://github.com/wgalleti/wPrimeVueComponents/commit/b2f95773b61e7c3846457e2ea781a7b3294139fc))
* **ui:** fade content in after the skeleton and respect flipped overlays ([40c5671](https://github.com/wgalleti/wPrimeVueComponents/commit/40c56719ee27ff530135622fa0b97c0a37ce2519))
* **ui:** give the modal a more noticeable opening under the fluent look ([ed29108](https://github.com/wgalleti/wPrimeVueComponents/commit/ed291089cb0c5bca504b175c0b040a42d8e47a5d))

### Correções

* **ui:** declare the zero transition delay of the compact dock ([0825fc0](https://github.com/wgalleti/wPrimeVueComponents/commit/0825fc0a823d8a030b765bd52a20cf2cde9be385))
* **ui:** keep the saved-row highlight inside the fluent look ([09c5361](https://github.com/wgalleti/wPrimeVueComponents/commit/09c5361b414f905a16c4512cdd4cec9630176601))
* **ui:** slow the modal rise so the path is visible ([cd30f21](https://github.com/wgalleti/wPrimeVueComponents/commit/cd30f21849419cf00dbda7b54927ae1376ac587f))

### Documentação

* move project instructions to AGENTS.md and fix the stack description ([79c2e5b](https://github.com/wgalleti/wPrimeVueComponents/commit/79c2e5b2e8ccad8eec01c466ab19765b151fa6cf))
* record the fluent visual front (context, tasks, validation) ([c7ef53b](https://github.com/wgalleti/wPrimeVueComponents/commit/c7ef53bb236397a297930cc4a8d3e072f946d8bb))
* update the fluent front pending list ([8d08e39](https://github.com/wgalleti/wPrimeVueComponents/commit/8d08e39ed661e7d991d8f3706bdcedabb7eed60c))
## [2.12.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.11.0...v2.12.0) (2026-12-14)

### Funcionalidades

* **form:** forward an after-fields slot to the FK embedded form ([990bebf](https://github.com/wgalleti/wPrimeVueComponents/commit/990bebfe67900a7925faf6c6757896b78dda06bc))
## [2.11.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.10.0...v2.11.0) (2026-12-07)

### Funcionalidades

* **ui:** add WStackDialog, a fixed-size centered modal with a trail ([4d08af6](https://github.com/wgalleti/wPrimeVueComponents/commit/4d08af67ba66e253bf724a2f1b4570ce68405d18))

### Correções

* **ui:** pin the compact WDock to the right edge ([6d37d27](https://github.com/wgalleti/wPrimeVueComponents/commit/6d37d270917fe7fc2cf7a5e324487a7c3972ab90))
## [2.10.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.8.0...v2.10.0) (2026-12-07)

### Funcionalidades

* **ui:** add compact collapsible search to WDock ([16e203a](https://github.com/wgalleti/wPrimeVueComponents/commit/16e203a5e6d8c424cce1be7323ebe95b72159248))
* **ui:** edit a point and a radius on WMapSelect ([1a9b9e0](https://github.com/wgalleti/wPrimeVueComponents/commit/1a9b9e0aa7ac101c0d82868f430a5645ee92fe29))
* **ui:** open WStackDrawer from the bottom ([95b8baa](https://github.com/wgalleti/wPrimeVueComponents/commit/95b8baa1c5edd3ac2773ad4eed268ba877cded84))

### Correções

* **ui:** let the compact WDock search take only its icon width ([2984d22](https://github.com/wgalleti/wPrimeVueComponents/commit/2984d2290eeb02eb5c84b499afc28cc8827d197d))
## [2.9.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.8.0...v2.9.0) (2026-12-07)

### Funcionalidades

* **ui:** add compact collapsible search to WDock ([16e203a](https://github.com/wgalleti/wPrimeVueComponents/commit/16e203a5e6d8c424cce1be7323ebe95b72159248))
* **ui:** open WStackDrawer from the bottom ([95b8baa](https://github.com/wgalleti/wPrimeVueComponents/commit/95b8baa1c5edd3ac2773ad4eed268ba877cded84))

## [2.8.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.7.2...v2.8.0) (2026-12-07)

### Funcionalidades

* **ui:** add dock, stack drawer, occupancy ring, split bar, frequency dots, count up, question card and resource timeline ([544cded](https://github.com/wgalleti/wPrimeVueComponents/commit/544cdedd109e19b63b1677fa6056d7151914d438))
## [2.7.2](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.7.1...v2.7.2) (2026-11-30)

### Funcionalidades

* **form:** let the choice field pick several options with multiple ([344e3cd](https://github.com/wgalleti/wPrimeVueComponents/commit/344e3cd32eaf030ec38da2f217d2aa56a4630980))
* **form:** start a field on a new grid row with FieldDef.newRow ([2374afd](https://github.com/wgalleti/wPrimeVueComponents/commit/2374afd6f015fa5788a9fe527d42ce7be4de8c51))

### Correções

* **crud:** keep the form dialog actions in view while the form scrolls ([e9de524](https://github.com/wgalleti/wPrimeVueComponents/commit/e9de524fcb66f9bd34ecace85ebad63520168674))
## [2.7.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.7.0...v2.7.1) (2026-11-28)

### Correções

* **fk:** open the inline create form with the cascade parent filled in ([c42dcf3](https://github.com/wgalleti/wPrimeVueComponents/commit/c42dcf3fbb93d2b651b4e80cb0af9feae97c6df2))
## [2.7.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.6.0...v2.7.0) (2026-11-27)

### Funcionalidades

* **crud:** keep the create and edit dialog in the URL ([f3b3638](https://github.com/wgalleti/wPrimeVueComponents/commit/f3b3638aa60f12990318dc09b7c39099d0f4e178))
* **dialog:** bind a dialog to a URL query key ([f9bcb05](https://github.com/wgalleti/wPrimeVueComponents/commit/f9bcb055f8b87899ec290de05ade64f1df7a6740))
* **tabs:** connect the active tab to the content and move overflow into a dropdown ([8462be2](https://github.com/wgalleti/wPrimeVueComponents/commit/8462be270a8d2aff38910818022fbbf520d789a8))
* **tabs:** scope route tabs by group ([8c0c832](https://github.com/wgalleti/wPrimeVueComponents/commit/8c0c832a0101b80085adbbbfc7b2803ab9b812fa))
* **url-state:** read the tab's own route and react to query changes ([a169318](https://github.com/wgalleti/wPrimeVueComponents/commit/a1693181f4493c06b9dd98ae33cead3aadbae4df))

### Correções

* **crud:** validate and encode the record id taken from the URL ([1fb418f](https://github.com/wgalleti/wPrimeVueComponents/commit/1fb418f1cb90f5489632504bf625a66f72df0ec8))

### Documentação

* add the 2.6 to 2.7 migration notes ([a568730](https://github.com/wgalleti/wPrimeVueComponents/commit/a568730cac32c2b8ab679231e0072ab29ab3ac1f))
* target 2.7 in the migration notes ([e11d1d2](https://github.com/wgalleti/wPrimeVueComponents/commit/e11d1d212edb4db0c7a3bb016a1fba9bc05e896e))
## [2.6.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.5.3...v2.6.0) (2026-11-24)

### Correções

* **crud:** keep an untouched dialog clean when the form fills fields by itself ([a324530](https://github.com/wgalleti/wPrimeVueComponents/commit/a32453048ed10d62362e49e1197eebdce857e2a3))
* **form:** clear a field error when its value changes ([25d4968](https://github.com/wgalleti/wPrimeVueComponents/commit/25d496826c3fd53c52d8121b9e972469ad94c209))
* **form:** keep a server refusal until its value changes and focus the blocking field ([cab6fbf](https://github.com/wgalleti/wPrimeVueComponents/commit/cab6fbfb6ee609a7955c069a804b28977ae78c7d))
* **form:** mark empty required fields in validateAll and focus the first error ([a44cfed](https://github.com/wgalleti/wPrimeVueComponents/commit/a44cfedde236ac2eb77c6339f81921032295f236))
* **form:** paint the FK field border when it has an error ([09a10f9](https://github.com/wgalleti/wPrimeVueComponents/commit/09a10f9ced6b401867a7fb4fb3f4f97fc70b87ce))
* **form:** show the field error on switch and transfer fields ([38ff703](https://github.com/wgalleti/wPrimeVueComponents/commit/38ff703dc9190e1d1b19ddf9b2cfc4a18fbba081))

### Documentação

* **form:** describe required marking, error clearing and automatic writes ([1b6f68b](https://github.com/wgalleti/wPrimeVueComponents/commit/1b6f68bedfc6c4029a33be9b3bae05f52abb4e10))
## [2.5.3](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.5.2...v2.5.3) (2026-11-19)

### Correções

* **tabs:** fade the tab strip edges with a scroll-driven mask ([1711154](https://github.com/wgalleti/wPrimeVueComponents/commit/1711154d809bc0b3e799dc21f6b38401ed61f43e))
* **ui:** derive nested radii from a shared inner-radius token ([ef27d38](https://github.com/wgalleti/wPrimeVueComponents/commit/ef27d38d230ee0043e0fa2d819b8ca34e29fa63b))
* **ui:** mix colors in oklch and size the palette offset with dvh ([fc2c359](https://github.com/wgalleti/wPrimeVueComponents/commit/fc2c359dcd57392d11614869c5033d5476ec0c0d))
* **ui:** rotate disclosure chevrons and blur glyph swaps ([d78ea0d](https://github.com/wgalleti/wPrimeVueComponents/commit/d78ea0d40b1765b8e0d9380a8e7927c7503b2df4))
## [2.5.2](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.5.1...v2.5.2) (2026-11-19)

### Correções

* **ui:** derive segmented option radius from the group and fit the group to the control height ([6f3ebd1](https://github.com/wgalleti/wPrimeVueComponents/commit/6f3ebd120e69c642bc6e8be84f91af5e94b20daf))
* **ui:** size the markdown TOC default height with dvh ([70d4355](https://github.com/wgalleti/wPrimeVueComponents/commit/70d43556cfbd82f2f7e441e873cd0b1d8f15cfba))
## [2.5.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.5.0...v2.5.1) (2026-11-19)

### Correções

* **form:** keep invalid typed dates visible instead of silently reverting ([0af92d6](https://github.com/wgalleti/wPrimeVueComponents/commit/0af92d6a345f3193650b2d7835ee9c8271afdebc))
## [2.5.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.4.0...v2.5.0) (2026-11-18)

### Funcionalidades

* **ui:** brand loader, hero KPI with inline icon and editorial chart variant ([d69cd49](https://github.com/wgalleti/wPrimeVueComponents/commit/d69cd490ea65e13635da73b42053f1e6c179dadd))
## [2.4.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.3.3...v2.4.0) (2026-11-17)

### Funcionalidades

* **crud:** filters drawer, card title column and wrapping header on phones ([1bc9970](https://github.com/wgalleti/wPrimeVueComponents/commit/1bc997015ef904475c40766ab0c894a239c02824))
* **ui:** phone layouts for tab bar, route tabs, KPI grid and dialog ([fd870f6](https://github.com/wgalleti/wPrimeVueComponents/commit/fd870f6bb112719be36a60fe8a953d1b1db6a90f))

### Correções

* **ui:** stop squeezing header titles and progress labels on narrow screens ([6980bf5](https://github.com/wgalleti/wPrimeVueComponents/commit/6980bf5560b703ac1ebb667925e171b2491c59de))
## [2.3.3](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.3.2...v2.3.3) (2026-11-17)
## [2.3.2](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.3.1...v2.3.2) (2026-11-13)

### Performance

* **plugin:** register the global CRUD and form components through async imports ([692cc51](https://github.com/wgalleti/wPrimeVueComponents/commit/692cc518c6b7a9c256ea2a323df042c6d32d9c5f))
## [2.3.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.3.0...v2.3.1) (2026-11-13)

### Correções

* **crud:** read the persisted WCrudView view mode after mount ([ff7071e](https://github.com/wgalleti/wPrimeVueComponents/commit/ff7071e56785435c2c4f1be59671439fd765ea86))
* **plugin:** install without axios or dataProvider and fail at the data component that needs one ([f3a2a2a](https://github.com/wgalleti/wPrimeVueComponents/commit/f3a2a2af5f38d60869f150948f8249eb207bc501))
* **ui:** start useBreakpoint on the desktop layout and read the window after mount ([d9bab8a](https://github.com/wgalleti/wPrimeVueComponents/commit/d9bab8ab0c92bef3dbb3ac7b617193a453fb4547))

### Documentação

* register the suite in Nuxt and list the client-only pieces ([9e4bf66](https://github.com/wgalleti/wPrimeVueComponents/commit/9e4bf668a0a7c884c62d06d10b121479b2f1d499))
## [2.3.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.2.0...v2.3.0) (2026-11-13)

### Funcionalidades

* **deps:** move mermaid to 12 and keep the dagre classic diagram look ([c793f13](https://github.com/wgalleti/wPrimeVueComponents/commit/c793f130e9c11a8c448f55d74d620d51c9f5e73e))

### Correções

* **docs:** wrap the accessible name placeholder in a code span so the site builds ([86a4979](https://github.com/wgalleti/wPrimeVueComponents/commit/86a4979eb872abc747b46ecf914fa72072832cd5))
## [2.2.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.1.0...v2.2.0) (2026-11-13)

### Correções

* **crud:** rebind active row after list reload ([a3aacbb](https://github.com/wgalleti/wPrimeVueComponents/commit/a3aacbbbcaac4b516109d46afa15cc0b33e48c27))
## [2.1.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.0.1...v2.1.0) (2026-11-13)

### ⚠ BREAKING CHANGES

* **form:** autoSelectSingle defaults to false; pass

### Funcionalidades

* **crud:** select WEditableTable rows in memory with v-model:selected ([ea30ad1](https://github.com/wgalleti/wPrimeVueComponents/commit/ea30ad179f76a173f214c144ccf4303099871234))
* **crud:** show approximate totals, explain disabled row actions and allow read-only lists without a form ([e342347](https://github.com/wgalleti/wPrimeVueComponents/commit/e3423476c654cb30803a700466545ccca001b848))
* **crud:** warn in DEV on status severities in actions, keep the accessible name when a reason blocks the action ([cf521e3](https://github.com/wgalleti/wPrimeVueComponents/commit/cf521e3a936449ed8bdd2d99efd3a67bfc76e469))
* **form:** clamp WMoneyInput to min and max on blur ([59022ae](https://github.com/wgalleti/wPrimeVueComponents/commit/59022ae92ba6cdc5753fbb05625e6f2a0fea82bc))
* **form:** disable select and choice options and show a description line ([bd75e96](https://github.com/wgalleti/wPrimeVueComponents/commit/bd75e96b3ef1245b7977b7f1cc10605709e1f0e2))
* **form:** inject the CEP lookup through the plugin or the field, ViaCEP stays the default ([c61f865](https://github.com/wgalleti/wPrimeVueComponents/commit/c61f865a564a81ed10f8ae1042b82a9324bd6b62))
* **form:** limit text fields with FieldDef.maxLength and show an n/max counter ([e8c9db8](https://github.com/wgalleti/wPrimeVueComponents/commit/e8c9db82294a2c9fd8af6e66dcd10a3a2f53b2c1))
* **form:** pass FieldDef.autocomplete and spellcheck to text inputs ([f337272](https://github.com/wgalleti/wPrimeVueComponents/commit/f3372720ae30b4ff1f64e0703ded49e1072f60c8))
* **ui:** accept size small/large on WButton with a DEV hint ([18757b4](https://github.com/wgalleti/wPrimeVueComponents/commit/18757b4e84d0da4fe75a334ee0846d3a430fd8ed))
* **ui:** add fluid to WSegmented and tint the toggle when on ([ebc611e](https://github.com/wgalleti/wPrimeVueComponents/commit/ebc611e037e27a0e01528c561fb1ffbaa2f638d7))
* **ui:** add single selection mode to WGroupedSelectList ([995fdcf](https://github.com/wgalleti/wPrimeVueComponents/commit/995fdcfd154646ba3cc4c66fc5fbde6e622b80f2))
* **ui:** add WButton, WPopover and WMenu, anchor overlays to the tab pane and use them inside the suite ([e83ca2d](https://github.com/wgalleti/wPrimeVueComponents/commit/e83ca2d17cf13cb18daafe5901d3c990dba75a83))
* **ui:** add WPermissionMatrix for row by operation grants with locked cells and grid keyboard ([c8f3c09](https://github.com/wgalleti/wPrimeVueComponents/commit/c8f3c0918a55377fb16118c4c3ea332a753d1920))
* **ui:** add WSegmented, WNotice and WProgress and let WStatusTag be removed ([69a7548](https://github.com/wgalleti/wPrimeVueComponents/commit/69a754869b912824c92c443ecc96cda69f628d1e))
* **ui:** keep WGroupedSelectList locked rows fixed against clicks and bulk toggles ([ac2700a](https://github.com/wgalleti/wPrimeVueComponents/commit/ac2700a395ee3d5f4a1c21e8ea740cd05f3e2ada))
* **ui:** render WButton as a plain link with href, download and target ([9d28b77](https://github.com/wgalleti/wPrimeVueComponents/commit/9d28b77a8f5ef6386ed3e5e8c9160fcc9faa22a5))
* **ui:** size WSkeleton by token and add a block variant for panel figures ([d420841](https://github.com/wgalleti/wPrimeVueComponents/commit/d42084181c30e44040058bf8af4b9739c4b265cf))

### Correções

* **crud:** decide WEditableTable card by the window and keep the floor on the element ([8b07b83](https://github.com/wgalleti/wPrimeVueComponents/commit/8b07b83b329daee11045ee57daafbdb553bce7b7))
* **crud:** show every visible column and the selection checkbox in WCrudView cards ([9af8c21](https://github.com/wgalleti/wPrimeVueComponents/commit/9af8c213774b3927b4d428ff9ff4ab14b1a79032))
* **form:** make WAutoCompleteFK autoSelectSingle opt-in ([94b9ffc](https://github.com/wgalleti/wPrimeVueComponents/commit/94b9ffcb0e536844f6c47de71a031ee6362e9788))
* **ui:** announce only danger WNotice as alert, warn becomes status ([2cc249d](https://github.com/wgalleti/wPrimeVueComponents/commit/2cc249d04fa1c6c9e2719ac2db0ec1b7181fe2ec))
* **ui:** guard PrimeVue Popover internals, forward target in WMenu and fall back the pane shift to 0px ([a23eb54](https://github.com/wgalleti/wPrimeVueComponents/commit/a23eb548b017c875c3d889b402bedf84fd659657))
* **ui:** make a disabled WButton visibly muted in both themes ([e950488](https://github.com/wgalleti/wPrimeVueComponents/commit/e95048830a8eb90a7e83ec0729dd03a73a80bcd5))
* **ui:** scroll WPermissionMatrix horizontally with a fixed, readable name column ([5c12bb4](https://github.com/wgalleti/wPrimeVueComponents/commit/5c12bb4f58ac083a48366119b69be8d5d119ae75))
* **ui:** wrap the WCalendarGrid day count below the date instead of colliding ([bdab6a7](https://github.com/wgalleti/wPrimeVueComponents/commit/bdab6a71396c533ed583892d5d6f608f4a9551cc))
* **WMoneyInput:** resync the input text when the parent clamps or rejects the value ([cd8264c](https://github.com/wgalleti/wPrimeVueComponents/commit/cd8264c30fffbc8098359e83dcde4406dfdc1fbb))
## [2.0.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v2.0.0...v2.0.1) (2026-11-12)

### Correções

* **chart:** resolve token colours to rgb so series keep their colour on hover ([5655c88](https://github.com/wgalleti/wPrimeVueComponents/commit/5655c8822d63d0cb86c9a717625a6fe1551bad20))
## [2.0.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.20.0...v2.0.0) (2026-11-12)

### ⚠ BREAKING CHANGES

* **crud:** urlState defaults to true, so every WCrudView now writes
  search, page, sort, f_* and id to the route query.

### Funcionalidades

* **crud:** keep WCrudView state in the URL by default ([e7c828b](https://github.com/wgalleti/wPrimeVueComponents/commit/e7c828b9bdcacd740903304063dec33cd2f5022d))
* **ui:** sync WTabBar with the URL query through urlKey ([fe0809f](https://github.com/wgalleti/wPrimeVueComponents/commit/fe0809f37e11b62249906f512130c0770a9eb9b0))

### Correções

* **crud:** keep the table paginator on the restored page ([1d40c0c](https://github.com/wgalleti/wPrimeVueComponents/commit/1d40c0c04cba6d1b94ac5bff4b8fbbddbd68e42d))
## [1.20.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.19.1...v1.20.0) (2026-11-12)

### Funcionalidades

* **crud:** show a delayed skeleton on first load with WSkeleton and useDelayedLoading ([36f2715](https://github.com/wgalleti/wPrimeVueComponents/commit/36f271514e3f84c54c46daca13b1b1e84cada790))
* **ui:** add WCommandPalette with accent-insensitive search and Ctrl/Cmd+K ([651b635](https://github.com/wgalleti/wPrimeVueComponents/commit/651b6355dbebaac8d2500da2c2ac765d2828ef5d))
## [1.19.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.19.0...v1.19.1) (2026-11-11)

### Correções

* **build:** import dayjs plugins and locales with the .js extension so Node ESM consumers resolve them ([0403afa](https://github.com/wgalleti/wPrimeVueComponents/commit/0403afae6099f2e933451246cf49a38e483803bf))
* **formatters:** drop the trailing zero in compact currency on Node 22 ([f6480d4](https://github.com/wgalleti/wPrimeVueComponents/commit/f6480d467e49be28d4d3c36505e091bd2889e043))
## [1.19.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.18.0...v1.19.0) (2026-11-11)

### Funcionalidades

* **crud:** composed rows with identity, progress and relative date cells ([c003fd8](https://github.com/wgalleti/wPrimeVueComponents/commit/c003fd851923af9ef1fd3e344f38a5281504c87a))
* **crud:** empty fallback text and sort field per column ([98cab27](https://github.com/wgalleti/wPrimeVueComponents/commit/98cab27a9eb996369c37a26d634d053a8648362e))
* **crud:** per-row due date compared by day and links in cells ([77208f3](https://github.com/wgalleti/wPrimeVueComponents/commit/77208f3205b094eb470b1835d847a61185395bdf))
* **form:** botão OK no WDatePicker com hora ([dfe3140](https://github.com/wgalleti/wPrimeVueComponents/commit/dfe314060bac7ff401bc3796a451de94a57d82f5))

### Correções

* **build:** keep dayjs plugins and locales external ([88c42e5](https://github.com/wgalleti/wPrimeVueComponents/commit/88c42e5bd39120d6586f561116bd18160aec9e85))
* **crud:** trilho segue a caixa marcada na seleção múltipla ([e50ed3f](https://github.com/wgalleti/wPrimeVueComponents/commit/e50ed3f2a057901c0e52e461478af1e2d78c4b9e))
## [1.18.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.17.1...v1.18.0) (2026-11-10)

### Funcionalidades

* **crud:** agrupa as linhas do WCrudView com groupBy ([f348c86](https://github.com/wgalleti/wPrimeVueComponents/commit/f348c860e8191bc49851fe0684f3d2fb2fc12e72))
## [1.17.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.17.0...v1.17.1) (2026-11-09)

### Segurança

* **deps:** raise `dompurify` to ^3.4.17 and `markdown-it` to ^15.0.3, closing critical and high CVEs in the Markdown sanitizer ([92bc821](https://github.com/wgalleti/wPrimeVueComponents/commit/92bc821))

## [1.17.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.16.0...v1.17.0) (2026-11-09)

### Funcionalidades

* **crud:** show server field errors from a 400 on the form fields ([7abc52b](https://github.com/wgalleti/wPrimeVueComponents/commit/7abc52b83697264c55987e240d8a2c12cecf6614))
* **data:** add Connect (gRPC) data provider as the ./connect entry ([6173767](https://github.com/wgalleti/wPrimeVueComponents/commit/61737678109b0ff5ae7967a0659d41d2c3769058))

### Correções

* **data:** emit proto3 default values when reading Connect messages ([afe9986](https://github.com/wgalleti/wPrimeVueComponents/commit/afe998636abcfb2a2e99813b36234b6a82426966))
* **data:** reject a date-only string sent to a Connect Timestamp field ([9ba76ff](https://github.com/wgalleti/wPrimeVueComponents/commit/9ba76ff29edc4ffaac6d7c926cb9c2248f971352))
* **data:** treat Connect Timestamp as date-time, no midnight-UTC date heuristic ([1e9ca20](https://github.com/wgalleti/wPrimeVueComponents/commit/1e9ca20968273b0beef6f2ea74177d084d25fdc0))
* **data:** wrap the form in single-entity Connect Create requests ([bb9ac37](https://github.com/wgalleti/wPrimeVueComponents/commit/bb9ac375021d00793f3e4fed3ceec641f45e29e5))

### Documentação

* document the Connect (gRPC) provider ([2415c37](https://github.com/wgalleti/wPrimeVueComponents/commit/2415c37acdc0101a7bfdd94dc1543ab3e58a4909))
## [1.16.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.15.0...v1.16.0) (2026-11-06)

### Funcionalidades

* **form:** WAutoCompleteFK saves inline to crud.endpoint when reads and writes differ ([0432f52](https://github.com/wgalleti/wPrimeVueComponents/commit/0432f52e875e8a03cab28127744e3978f14bbd9f))
## [1.15.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.14.0...v1.15.0) (2026-10-29)

### Funcionalidades

* **ui:** add WCalendarGrid time grid with now line, overlap lanes, click-to-create and drag-to-move ([73fab4d](https://github.com/wgalleti/wPrimeVueComponents/commit/73fab4d8b697bd4e3bed13817f30da7f9003e2bc))

### Correções

* **crud:** WCrudView rail acts on the clicked row and on a single checked item in multiple selection ([e257951](https://github.com/wgalleti/wPrimeVueComponents/commit/e257951c6e907e56b0282c408ccf56f00e465cd7))
## [1.14.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.13.0...v1.14.0) (2026-10-24)

### Funcionalidades

* **crud:** WCrudView emits row-click and opens the row on a single click with openOnRowClick ([0adc47d](https://github.com/wgalleti/wPrimeVueComponents/commit/0adc47dcff5c9bf471f1952feb1371c9e1980c5a))

### Correções

* **crud:** WEditableTable keeps the value being typed across re-renders and shows a dash for a locked empty date ([2e03db8](https://github.com/wgalleti/wPrimeVueComponents/commit/2e03db8976464c0ab2debe09eabab27749773bf0))
## [1.13.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.12.0...v1.13.0) (2026-10-24)

### Funcionalidades

* **ui:** apply carbon-terracotta visual direction, mono layer, and WKpiGrid ledger strip ([288e50c](https://github.com/wgalleti/wPrimeVueComponents/commit/288e50c4a9af91033a8efc896440fd9e7cd24ad2))
## [1.12.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.11.0...v1.12.0) (2026-10-23)

### Funcionalidades

* **ui:** add WFlipCard, a two-face card that flips on demand ([6363edb](https://github.com/wgalleti/wPrimeVueComponents/commit/6363edb340b61207300f183ac4b6969da2e6ac07))
## [1.11.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.10.0...v1.11.0) (2026-10-22)

### Funcionalidades

* **form:** WTransferList listHeight sets each list's max height ([54a76e6](https://github.com/wgalleti/wPrimeVueComponents/commit/54a76e6c5fe3d014130038527ba8b435700d016f))

### Correções

* **crud:** WCrudView passes column classes to Column as a string ([c2177ce](https://github.com/wgalleti/wPrimeVueComponents/commit/c2177ce6266b29d62ebfc13948bc41f2d03014c9))
## [1.10.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.9.0...v1.10.0) (2026-10-21)

### Funcionalidades

* **crud:** WCrudView cardMode fit switches to cards only when the columns do not fit ([5e2e598](https://github.com/wgalleti/wPrimeVueComponents/commit/5e2e5984d680884fbb5ec022fc1fd0bea908461a))

### Correções

* **crud:** WCrudView switches to cards by the listing width and scrolls the table instead of squashing the title ([80d4abf](https://github.com/wgalleti/wPrimeVueComponents/commit/80d4abfbb02be4ed4986054d3678222aa0038c10))
## [1.9.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.8.0...v1.9.0) (2026-10-21)

### Funcionalidades

* **crud:** WEditableTable card gains the value role and read drops the tinted box ([1902ce6](https://github.com/wgalleti/wPrimeVueComponents/commit/1902ce675ab4e776694c0c826ac34e5829854267))
* **crud:** WEditableTable resolves the card role per row ([46cdfef](https://github.com/wgalleti/wPrimeVueComponents/commit/46cdfef73bb93180f9bb5d8e33c2cc2526424a1d))
* **ui:** WKpiCard tints the value with the severity tone ([acf7e73](https://github.com/wgalleti/wPrimeVueComponents/commit/acf7e73b1b79ee462de7aa4a8186de07af7134c6))

### Correções

* **crud:** WEditableTable card labels sit on the control's text baseline ([652334f](https://github.com/wgalleti/wPrimeVueComponents/commit/652334f2e82e9095a89e083878a5e6cfe33c0ad9))
* **crud:** WEditableTable cards stack meta pairs, align digits and share one control height ([3fa4433](https://github.com/wgalleti/wPrimeVueComponents/commit/3fa44337c093ca95e6f23b5b1f000438ed74561c))
* **crud:** WEditableTable falls back to cards when the table does not fit its own width ([59e7a24](https://github.com/wgalleti/wPrimeVueComponents/commit/59e7a24201faa2b04aa3197459ac0d5fe994aa97))
* **crud:** WEditableTable switches to cards by its own width and never squashes the title column ([6504ea3](https://github.com/wgalleti/wPrimeVueComponents/commit/6504ea33342a445da426821d55eefe52a8fd240f))
* **ui:** KPI values shrink with the card and never cross its border ([f11217b](https://github.com/wgalleti/wPrimeVueComponents/commit/f11217bab2edfffdbe5f747bd470722fa339d359))
* **ui:** WKpiGrid auto picks a column count that closes its rows ([fe49fed](https://github.com/wgalleti/wPrimeVueComponents/commit/fe49fed05c8d616741deede5606d3d79d01c5088))
## [1.8.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.7.2...v1.8.0) (2026-10-17)

### Funcionalidades

* **ui:** WGroupedSelectList, a grouped table with multiple selection ([de530c2](https://github.com/wgalleti/wPrimeVueComponents/commit/de530c2cbb648ae547f134f9899d0edd01033a0c))
## [1.7.2](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.7.1...v1.7.2) (2026-10-15)

### Correções

* **form:** WMarkdownEditor forwards inputId and aria labels to the textarea ([82cebc9](https://github.com/wgalleti/wPrimeVueComponents/commit/82cebc9319b8af6d38309e08a55455ded5b39eaa))
## [1.7.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.7.0...v1.7.1) (2026-10-15)

### Correções

* **charts:** `WChart` passa a registrar o `LabelLayout` (`echarts/features`). Sem ele, o `labelLayout` da série (`hideOverlap`, `moveOverlap`) era ignorado em silêncio e os valores escritos nas barras se sobrepunham em gráfico estreito. Para o `hideOverlap` esconder também o rótulo que só encosta no vizinho, dê ao rótulo `padding` com `backgroundColor` (mesmo `'transparent'`): sem fundo, a caixa medida não inclui a margem. ([0d42268](https://github.com/wgalleti/wPrimeVueComponents/commit/0d42268ef5755b60397ed504d68033dbd88d24db))

## [1.7.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.6.0...v1.7.0) (2026-10-15)

### Funcionalidades

* **ui:** `WAvatar` — avatar de pessoa com foto ou iniciais sobre uma cor estável do nome (paleta `--w-viz-*`); sem nome nem foto mostra o ícone de pessoa vazio.
* **ui:** `WInlineCell` — célula editável no lugar: o valor é um botão que abre um popover com o editor (slot `editor` com `close`); sem `editable` vira texto puro. Não grava nada.
  Acessível por padrão: `value-text` entra no nome do botão ("Prazo de #3: Alta"), `aria-expanded` acompanha o popover, o foco vai ao primeiro controle do editor ao abrir e volta ao botão ao fechar.

## [1.6.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.5.0...v1.6.0) (2026-10-14)

### Funcionalidades

* **ui:** `WKanbanBoard` ganha o slot `column-footer` (escopo `{ column, items }`), renderizado ao fim de cada coluna depois dos cards e do `empty-column`, fora da área de drop e visível com a coluna vazia ou com `loading`. Sem o slot, nada muda.

### Correções

* **ui:** `WKanbanBoard` — o cabeçalho da coluna tem altura mínima (e não fixa), então o slot `column-header` com duas linhas não escapa mais da faixa; a lista reserva a calha da barra de rolagem (`scrollbar-gutter: stable`), deixando os cards com a mesma largura em todas as colunas, e a caixa de coluna vazia usa o mesmo respiro horizontal dos cards.

## [1.5.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.4.0...v1.5.0) (2026-10-09)

### Funcionalidades

* **app:** versão publicada — `wBuildIdentity` (plugin do Vite) embute o identificador do build e publica o mesmo valor em `version.json`; `usePublishedVersion` recarrega a aba aberta na troca de tela ou na volta à aba quando há versão nova, nunca com formulário pendente (`usePendingForms`), offline ou com leitura velha. Chunk removido pelo deploy recarrega uma vez por build.
* **crud:** diálogo do CRUD alterado conta como formulário pendente; `keyboardNav` vira padrão do plugin (CRUD com teclado no app todo) e a aba com diálogo sujo pede confirmação ao fechar (`confirmDiscard` no `useAppConfirm`).
* **ui:** `WAttentionList` — os pontos de atenção de uma tela operacional (ícone, rótulo, dica, valor, severidade), com `to` (vira `RouterLink`) ou `item-click` (só a linha com `key` vira botão de teclado) e `active` para o filtro aplicado. `KpiItem` ganha `key` estável, `active` e `interactive: false` (card estático numa grade de cards que filtram).
* **ui:** `WEmptyState` ganha slot de ilustração do produto e a variante `compact`.
* **form:** `WDateRange` ganha `inputId`, para o `<label for>` do formulário.
* **abas:** `--w-tab-viewport-padding` — o respiro da página fica dentro do scroll da aba (`.w-tab-viewport__scroll`); o app não põe padding nem scroll no contêiner das abas.
* Exportados na raiz: `FkCrudConfig`, `convertFormRecord`, `validateFormRecord` e `getFieldDefaults` — o formulário fora do CRUD converte datas e valida obrigatórios como o `useCrudManager`.

### Correções

* **abas:** layout de rota aninhado (a ficha com sub-rotas) renderiza dentro do painel da aba.
* **app:** confirmação disparada por uma aba oculta aparece por cima da página; o roteador é tipado pelo que a versão publicada usa (vue-router 5 como base dos testes).
* **ui:** linhas de atenção com a mesma `key` aparecem todas; o rótulo não some em coluna estreita; linha sem `key` nem `to` é só informação (sem seta, foco nem cursor de mão).
* **crud:** cabeçalho numérico do `WEditableTable` alinha com os valores.

### Mudança visível

* **composables:** `extractApiError` sem corpo JSON (rede, 502 do proxy) devolve a mensagem de quem chamou, não mais o texto do axios ("Request failed with status code 502").

## [1.4.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.3.0...v1.4.0) (2026-09-26)

### Funcionalidades

* **charts:** `WChart` ganha `clickable` e o evento `select` (`ChartSelectEvent`: `{ seriesName, seriesIndex, name, dataIndex, value, data }`) no clique de um item de série. Com `clickable`, a option recebe `cursor: 'pointer'` e `emphasis.focus: 'self'` onde a série não declara os seus. Sem a prop, nada muda: nenhuma emissão e a option passa intacta. O listener é solto no re-init (tema/renderer) e no unmount.
* **ui:** `WKpiCard` ganha `to` (vira `RouterLink`), evento `click` (com listener, vira botão de teclado: `role="button"`, Tab, Enter/Espaço), `spark` (sparkline SVG decorativa na cor da severidade) e `size: 'default' | 'compact'`. `KpiItem` ganha `to`, `spark`, `size` e `severity: 'neutral'`; `WKpiGrid` repassa os três, ganha `size` (para a grade toda) e emite `item-click` (`KpiItemClickEvent`: `{ item, index }`). Conteúdo interativo dentro de card clicável precisa de `@click.stop`.
* **ui:** `WMeter` — realizado × meta com percentual, barra (`role="meter"`), marcador de ritmo (`expected`, "esperado hoje") e cor automática pelo ritmo (`meterSeverity`, exportado). Sem meta, mostra o valor e "sem meta".
* **formatters:** `useFormatters` ganha `formatCurrencyCompact` (`R$ 1,2 mi`) e `formatNumberCompact` (`12,5 mil`).
* **tokens:** `--w-icon-box-sm`, `--w-spark-h`, `--w-meter-h`.

### Correções

* **abas:** `useRouteTabs` não restaura do storage a aba cuja rota sumiu, virou `redirect` ou deixou de passar em `isTabRoute` — antes ela voltava como aba que nunca fica ativa (rota aposentada entre versões).

### Mudança visível

* **ui:** `WKpiGrid dense` agora também deixa os cards `compact` (antes só apertava o vão). Para manter os cards cheios numa grade densa, use `<WKpiGrid dense size="default">` (ou `size: 'default'` no item). Precedência: `item.size` → `size` da grade → `dense` → `default`.

Commits: [28a6a52](https://github.com/wgalleti/wPrimeVueComponents/commit/28a6a52401a12fab5cd8211ee414f2b34f0b55d1) · [57af7f3](https://github.com/wgalleti/wPrimeVueComponents/commit/57af7f3e341e0163e7c531370c9daac61828ea88)

## [1.3.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.2.0...v1.3.0) (2026-09-23)

### Funcionalidades

* **ui:** WStepFlow labels="active" mostra só o título da etapa aberta na régua ([cf021b6](https://github.com/wgalleti/wPrimeVueComponents/commit/cf021b660cfba148acae636605fff94e1cc8ffa3))
## [1.2.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.1.3...v1.2.0) (2026-09-21)

### Funcionalidades

* **crud:** WCrudView repassa aside, image-* e after-fields; tag em qualquer coluna ([c98d2e4](https://github.com/wgalleti/wPrimeVueComponents/commit/c98d2e48756e6568c3071741d3ba227867501007))
## [1.1.3](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.1.2...v1.1.3) (2026-09-20)

### Correções

* **form:** toggle switch keeps its width beside a two-line label ([9e5898c](https://github.com/wgalleti/wPrimeVueComponents/commit/9e5898c89e6df6177be107e39554bf70d5450d53))
## [1.1.2](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.1.1...v1.1.2) (2026-09-20)

### Correções

* **form:** field grid caps at two columns on portrait tablets ([69ec917](https://github.com/wgalleti/wPrimeVueComponents/commit/69ec9174ac2a342c7382aef9a8afce13a2b20f4c))
## [1.1.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.1.0...v1.1.1) (2026-09-19)

### Correções

* **form:** icon-field padding follows the side the icon is on ([ffa9490](https://github.com/wgalleti/wPrimeVueComponents/commit/ffa9490de1ee57144dd5c6b001a687c3125bfd5c))
## [1.1.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v1.0.0...v1.1.0) (2026-09-19)

### Funcionalidades

* **docs:** publish the playground with the docs on GitHub Pages ([4bb7044](https://github.com/wgalleti/wPrimeVueComponents/commit/4bb704422a62edc56f4c540848b3129de649f49e))
* **tabs:** shouldRemount keeps the view alive on same-screen path changes ([4ef988e](https://github.com/wgalleti/wPrimeVueComponents/commit/4ef988e1896ce29c659169ad4fc82ee08e086f57))

### Correções

* **docs:** unescaped angle brackets broke the vitepress build ([bf3a4c8](https://github.com/wgalleti/wPrimeVueComponents/commit/bf3a4c8563340836cda483d31b60a6d4366096a5))
## [1.0.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.32.2...v1.0.0) (2026-09-19)

Primeira versão estável. O que a marca: um vocabulário único de tokens (`--w-*`, `tokens.css`)
para todo o CSS da suíte, com retrocompatibilidade para quem já define os nomes curtos do app;
gate de estilo no CI (`yarn style:check`); e o Esc em dialogs empilhados resolvido no plugin.
Guia de migração: `docs/migration.md` › "Migrando para o CSS por tokens".

### ⚠ BREAKING CHANGES

* **styles:** overriding the short app tokens on an element below
  <html> (e.g. `.compact { --control-h: 32px }`) no longer reaches the
  suite — override the suite token there instead (`--w-control-h`). The
  :root and html[data-*] forms keep working. Breakpoints moved to 599/839/
  1199px.

### Funcionalidades

* **styles:** single --w- token vocabulary, stylesheets split by domain ([af019a2](https://github.com/wgalleti/wPrimeVueComponents/commit/af019a22e6fa252ba6c77a6f59ae005f5cef4549))
* **ui:** apply the visual findings of the css audit ([0e8be53](https://github.com/wgalleti/wPrimeVueComponents/commit/0e8be53b52aa6d91ce0813f7b79048af32897cc6))

### Correções

* **form:** input-group addon follows the control height ([21cd282](https://github.com/wgalleti/wPrimeVueComponents/commit/21cd2828d0a89a58fd57c02c72e84d3d25f2752d))
* **plugin:** esc closes only the top dialog in stacked overlays ([e641104](https://github.com/wgalleti/wPrimeVueComponents/commit/e641104bb86eac21a10730a8051414413c77e54d))
* **styles:** resolve the five blocking findings of the css audit ([1443586](https://github.com/wgalleti/wPrimeVueComponents/commit/1443586a8b06ce7a03ae6756cfbb5677aed0cb19))

### Refatorações

* **components:** semantic w- classes replace utilities and inline styles ([eedefb7](https://github.com/wgalleti/wPrimeVueComponents/commit/eedefb7e5a86d5e81d16facc6598074ca6f69db0))

### Documentação

* **css:** token contract, migration notes and the css standard rules ([a4928a4](https://github.com/wgalleti/wPrimeVueComponents/commit/a4928a4c0aeb8ee91b04d956f61b47bc4b4c93b1))
* **css:** wave 1 audit report of tokens, literals and rendered screens ([0b97bff](https://github.com/wgalleti/wPrimeVueComponents/commit/0b97bfffdc006f75af1402484f797d42ff116dc6))
* **plugin:** document patchDialogEscape and the stacked-dialog fix ([6ca26d2](https://github.com/wgalleti/wPrimeVueComponents/commit/6ca26d2c44e655879d16fa614c554d7b6a6ebb50))
## [0.32.2](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.32.1...v0.32.2) (2026-09-18)

### Correções

* **markdown:** resolve color tokens before handing them to mermaid ([a655f83](https://github.com/wgalleti/wPrimeVueComponents/commit/a655f835030b9e08c633c3c07fa5abecd851c40e))
## [0.32.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.32.0...v0.32.1) (2026-09-16)

### Correções

* **crud:** column filters render in the grid toolbar next to search ([1c57608](https://github.com/wgalleti/wPrimeVueComponents/commit/1c5760884a5af494ca669c7c71a307cdf3225a1e))
## [0.32.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.31.0...v0.32.0) (2026-09-16)

### Funcionalidades

* **fk:** inline CRUD takes the entity's crud config as one object ([3251e6b](https://github.com/wgalleti/wPrimeVueComponents/commit/3251e6b49fa545753b1d9014ac4a774bf956e9d9))
* **form:** FieldDef.validate receives the form context ([702f1ff](https://github.com/wgalleti/wPrimeVueComponents/commit/702f1ffd3a8a6165e4955d2d09f4c83a11e895f6))
* **form:** native free-text entry for chips fields ([419b42c](https://github.com/wgalleti/wPrimeVueComponents/commit/419b42c1d668d30534812c727191dbf88bf7ece3))

### Correções

* **form:** chips input holds Enter only while it has text ([c14eb67](https://github.com/wgalleti/wPrimeVueComponents/commit/c14eb6774ed27f2e2f2d821369dd2a9ff1350e6b))
## [0.31.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.30.0...v0.31.0) (2026-09-15)

### Funcionalidades

* **section-accordion:** WSectionAccordion + WSectionPanel for master-detail editors ([193053d](https://github.com/wgalleti/wPrimeVueComponents/commit/193053db3673b517d3a9afd4a02a707ed3153bf5))

### Documentação

* install from npm with an exact version instead of the git URL ([f684897](https://github.com/wgalleti/wPrimeVueComponents/commit/f684897d99a7b1477935898cd180fb0c1c121a99)), references [#v0](https://github.com/wgalleti/wPrimeVueComponents/issues/v0)
## [0.30.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.29.0...v0.30.0) (2026-09-14)

### Funcionalidades

* **a11y:** aria-label em todo botão só-ícone ([b0b199f](https://github.com/wgalleti/wPrimeVueComponents/commit/b0b199f9da63ef550ca17a56288538cf6f8cec71))
* **autocomplete-fk:** seta abre a lista, único registro preenche, Enter novo cadastra ([e375ea1](https://github.com/wgalleti/wPrimeVueComponents/commit/e375ea1662c59f19d56f18db7f52a37e2ac53df9))
* **crud-view:** contagem no título, total no paginador e rótulos da coluna boolean ([2032114](https://github.com/wgalleti/wPrimeVueComponents/commit/2032114524cba07db1ccf3c78f829b53c2fa41c1))
* **form:** rótulo programático, aria-required/describedby e hint nos campos ([faf3242](https://github.com/wgalleti/wPrimeVueComponents/commit/faf32426b4aebb25325941e4ed5c4202a526ae3f))
* **theme:** status, densidade e cor de grupo lidos dos tokens do app ([1113161](https://github.com/wgalleti/wPrimeVueComponents/commit/1113161941d31b3935c2d09205993511c3a7aadf))
## [0.29.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.28.1...v0.29.0) (2026-09-14)

### Funcionalidades

* **crud-form-dialog:** slot aside — painel ao lado dos campos ([eee59c6](https://github.com/wgalleti/wPrimeVueComponents/commit/eee59c6c83e78efbe05fb9a93c16a34ab6afdd2e))
* **editable-table:** editor de data na célula ([2b0188b](https://github.com/wgalleti/wPrimeVueComponents/commit/2b0188bdfb67c560b9a4fc89006cc1e1d79dc416))
## [0.28.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.28.0...v0.28.1) (2026-09-14)

### Correções

* **keyboard-nav:** Enter é Tab de verdade no select, no FK e no segmented ([2ca0c04](https://github.com/wgalleti/wPrimeVueComponents/commit/2ca0c047dbf9ef8cf2187e41866664cf263f93b9))
## [0.28.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.27.1...v0.28.0) (2026-09-10)

### Funcionalidades

* **tablet:** tabela editável vira card no retrato ([357e508](https://github.com/wgalleti/wPrimeVueComponents/commit/357e508720c44b538204c0aec62b860b1ee0b59c))
## [0.27.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.27.0...v0.27.1) (2026-09-10)

### Correções

* **dialog:** medir o formulário em tela cheia pelo mask, não pela viewport ([c15e48c](https://github.com/wgalleti/wPrimeVueComponents/commit/c15e48c800a5fce0c24c88447fe58c2c391a2a7c))
## [0.27.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.26.0...v0.27.0) (2026-09-09)

### Funcionalidades

* **tablet:** régua de faixas, densidade de toque e cards em retrato ([60db2d9](https://github.com/wgalleti/wPrimeVueComponents/commit/60db2d93af6bf3a2f6fdcdf5a06627348d166f2b))
## [0.24.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.23.0...v0.24.0) (2026-08-28)

### Funcionalidades

* **tab-nav:** group colors and per-tab options button ([ed7379b](https://github.com/wgalleti/wPrimeVueComponents/commit/ed7379b7f874b0e9edfab0360fed4bd7519ae248))

### Correções

* **form:** skip hidden fields in validation ([a817c5b](https://github.com/wgalleti/wPrimeVueComponents/commit/a817c5bc0a4bc451bda43ad0b5618c2332a36802))
## [0.23.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.22.3...v0.23.0) (2026-08-27)

### Funcionalidades

* **map-select:** add zoom-aware polygon labels (tooltips="auto") ([2f130be](https://github.com/wgalleti/wPrimeVueComponents/commit/2f130bef696e89c1e518aef9d136c60aed6e86aa))
## [0.22.3](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.22.2...v0.22.3) (2026-08-26)
## [0.22.2](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.22.1...v0.22.2) (2026-08-26)

### Correções

* widen vue-router peer range to accept v5 ([afd0605](https://github.com/wgalleti/wPrimeVueComponents/commit/afd0605a1ba642ded2b1fcbcf7e5b3eeb84ecfb3))
## [0.22.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.22.0...v0.22.1) (2026-08-25)

### Correções

* **tab-nav:** contain in-tab overlays below out-of-tab chrome ([5a0ebe9](https://github.com/wgalleti/wPrimeVueComponents/commit/5a0ebe99b5beb3fa5bb1b142bef927d3a1379d83))
## [0.22.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.21.0...v0.22.0) (2026-08-25)

### Funcionalidades

* **chart:** WChart wrapper for Apache ECharts ([f7e2657](https://github.com/wgalleti/wPrimeVueComponents/commit/f7e265777cbcbd27f01b3c7a0d0a5d881ec54d5a))
## [0.21.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.20.0...v0.21.0) (2026-08-24)

### Funcionalidades

* **editable-table:** header column groups via ColumnDef.group ([94ebf47](https://github.com/wgalleti/wPrimeVueComponents/commit/94ebf47af2455e4738145273a4de3bf3f9257065))
## [0.20.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.19.0...v0.20.0) (2026-08-22)

### Funcionalidades

* **map-select:** slot-driven detail card, feature-click and featureLabel ([ca6dd18](https://github.com/wgalleti/wPrimeVueComponents/commit/ca6dd18b53278d1030c753964ef5d1bef4c4503b))
## [0.18.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.17.0...v0.18.0) (2026-08-20)

### Funcionalidades

* **tabs:** page-enter animation on WTabViewport panes ([c73cb16](https://github.com/wgalleti/wPrimeVueComponents/commit/c73cb1689487088955b3ec1174a347e3474aea15))
## [0.17.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.16.0...v0.17.0) (2026-08-19)

### Funcionalidades

* **dialogs:** WDialog and pane-anchored confirmations ([77ba9fc](https://github.com/wgalleti/wPrimeVueComponents/commit/77ba9fcb79865dc60d8d5c6921021e3678d490ac))
* **tabs:** mode 'module' — one tab per menu entry with in-tab navigation ([0453b9f](https://github.com/wgalleti/wPrimeVueComponents/commit/0453b9ff92427d19d21a7549ac14da2a3cfb155f))
* **WMapSelect:** featureStyle to highlight polygons by their own data ([a46e15c](https://github.com/wgalleti/wPrimeVueComponents/commit/a46e15c7fe31df853de29f4530e30d9852bd22f6))
## [0.16.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.15.0...v0.16.0) (2026-08-19)

### Funcionalidades

* **dialogs:** anchor suite dialogs to the tab pane via useTabHost ([7e2ea13](https://github.com/wgalleti/wPrimeVueComponents/commit/7e2ea132b76bd4e778bbc31e4f37e3d8b00dd5b8))
* **tabs:** route tab navigation (useRouteTabs, WTabNav, WTabViewport) ([2fa1152](https://github.com/wgalleti/wPrimeVueComponents/commit/2fa115277507365aaf54f2a3e8ad3ed815ce19a4))
## [0.15.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.14.0...v0.15.0) (2026-08-17)

### Funcionalidades

* **crud:** fetchDetailOnEdit option and row selection surface on WCrudView ([7b73b66](https://github.com/wgalleti/wPrimeVueComponents/commit/7b73b66bde42455bbc9b1a55532f9ee6be0ce4db))
* **WMapSelect:** canvas renderer, incremental diff, readonly selection and fit controls ([416fa0e](https://github.com/wgalleti/wPrimeVueComponents/commit/416fa0e13ef504bdf7fb62e7d6aae4cb8d5fd7d9))
## [0.14.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.13.0...v0.14.0) (2026-08-15)

### ⚠ BREAKING CHANGES

* **WEditableTable:** passing `disabled` no longer disables the remove button.

### Funcionalidades

* **tables:** striped rows and row hover as suite defaults ([61d6f34](https://github.com/wgalleti/wPrimeVueComponents/commit/61d6f34751c31c74e1a72ca60d453bdb876a80d9))
* **WCrudSubview:** CRUD for draft child collections ([6e99e4b](https://github.com/wgalleti/wPrimeVueComponents/commit/6e99e4b0bf1fb8f13208c1f298bba5219cc1be21))

### Correções

* **WEditableTable:** disabled no longer blocks row removal ([cac39f8](https://github.com/wgalleti/wPrimeVueComponents/commit/cac39f8bee0ec6e57d5353e102b7e4c01e952592))

### Refatorações

* **useCrudManager:** extract form rules into utils/formRecord ([366219b](https://github.com/wgalleti/wPrimeVueComponents/commit/366219bdbd650f7354441a8656dab58752940559))
## [0.13.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.12.0...v0.13.0) (2026-08-13)

### Funcionalidades

* **WMapSelect:** prop readonly para exibir geometrias sem seleção ([3abdb47](https://github.com/wgalleti/wPrimeVueComponents/commit/3abdb479fffa222bf1d28fdc5a77495f9aee85c3))

### Documentação

* página do WDatePicker e gate de checklist no CI ([a135ca5](https://github.com/wgalleti/wPrimeVueComponents/commit/a135ca59d3b5f68d4e2fd29215ba0542196a9fa9))
* páginas VitePress dos 5 componentes do 0.12.0 ([ed53237](https://github.com/wgalleti/wPrimeVueComponents/commit/ed53237a53f323e737f67833272a83768c264c1d))
## [0.12.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.11.0...v0.12.0) (2026-08-13)

### Funcionalidades

* leitor de markdown rico, board kanban e barra de abas ([0d06eeb](https://github.com/wgalleti/wPrimeVueComponents/commit/0d06eebb69b9fb1779f906136fcc9348028ae8cb))
## [0.11.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.10.0...v0.11.0) (2026-08-11)

### Funcionalidades

* **WAutoCompleteFK:** sub-linhas com colunas dinâmicas no modal de pesquisa ([8d2712f](https://github.com/wgalleti/wPrimeVueComponents/commit/8d2712f734804cb1d9313d020cd73150ad0b1301))
## [0.10.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.9.6...v0.10.0) (2026-08-06)

### Funcionalidades

* **WTreeSelect:** seleção múltipla em árvore com checkbox a partir de lista plana ([c9025cb](https://github.com/wgalleti/wPrimeVueComponents/commit/c9025cb89a50087dfac574428808b4089d2c26b6)), references [primefaces/primevue#6928](https://github.com/wgalleti/wPrimeVueComponents/issues/6928)
## [0.9.6](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.9.5...v0.9.6) (2026-08-04)

### Funcionalidades

* **WAutoCompleteFK:** limpar seleção e chips que respeitam a largura do campo ([3b2be0e](https://github.com/wgalleti/wPrimeVueComponents/commit/3b2be0eb394f608319af506ffa5d5ba1cd4d224a))
* **WAutoCompleteFK:** seleção múltipla (chips + marcação no modal) ([9efa96c](https://github.com/wgalleti/wPrimeVueComponents/commit/9efa96cf5ea0f238978dc9f8834d28c32ff716c0))

### Correções

* **WAutoCompleteFK:** alinhamento do ícone, quebra de linha e chip que abre a listagem ([ea21d60](https://github.com/wgalleti/wPrimeVueComponents/commit/ea21d60a5e0b8645e01e54c1b384cba88bd94f6e))
## [0.9.5](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.9.4...v0.9.5) (2026-08-03)

### Funcionalidades

* **WCrudView:** persiste o modo de visualização por grid (opt-in persistState) ([98bb6f5](https://github.com/wgalleti/wPrimeVueComponents/commit/98bb6f554c2e1b6b4b7ddd71dd2fe4c874264e78))
* **WCrudView:** slot `card` p/ card totalmente customizável no modo cards ([6f6fa8b](https://github.com/wgalleti/wPrimeVueComponents/commit/6f6fa8b22abbc4bb5dca8a7e3f535c7c760602fc))
## [0.9.4](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.9.3...v0.9.4) (2026-08-03)

### Funcionalidades

* **WAutoCompleteFK:** create inline herda o pai da cascata (dependsOn) ([7a7e842](https://github.com/wgalleti/wPrimeVueComponents/commit/7a7e842178a132f5ce822d4c36b779b7b4839169))
## [0.9.3](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.9.2...v0.9.3) (2026-08-03)

### Correções

* **useCrudManager:** createDefaults não sobrescreve valor editável no submit ([ac7a5e3](https://github.com/wgalleti/wPrimeVueComponents/commit/ac7a5e3d02f4bd5530129af8d7859aa5653ae6ee))
## [0.9.2](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.9.1...v0.9.2) (2026-07-31)

### Funcionalidades

* **WCrudView:** slot delete-message no diálogo de exclusão + performDelete no useCrudManager ([4bac5ca](https://github.com/wgalleti/wPrimeVueComponents/commit/4bac5ca0a21ced6de6696f1627ef5f5fb3ee81cb)), references [#delete-message](https://github.com/wgalleti/wPrimeVueComponents/issues/delete-message)
## [0.9.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.9.0...v0.9.1) (2026-07-31)

### Correções

* **WFormRenderer:** campo calculado não reagia no fluxo do WCrudFormDialog ([23d00c7](https://github.com/wgalleti/wPrimeVueComponents/commit/23d00c71dc83c6dca3ed241beaea9300706d7345))
## [0.9.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.8.3...v0.9.0) (2026-07-31)

### Funcionalidades

* **WFormRenderer:** campos calculados, endpointParams por função e toggles de CRUD inline na FK ([551ac15](https://github.com/wgalleti/wPrimeVueComponents/commit/551ac15bdff3110c9c8f6efb3891bb8a95943531))
## [0.8.3](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.8.2...v0.8.3) (2026-07-30)

### Correções

* **form:** FK honra autofocus e evita o Dialog roubar foco para o botão fechar ([14efacc](https://github.com/wgalleti/wPrimeVueComponents/commit/14efacc82cbf8be8c9f0fb1da831d7d42575651c))
## [0.8.2](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.8.1...v0.8.2) (2026-07-30)

### Funcionalidades

* **dx:** CLI de integração (init) + skill do Claude Code ([aabaf3c](https://github.com/wgalleti/wPrimeVueComponents/commit/aabaf3c5d10be0ca54b22e9351d3c28e713f8272))
## [0.8.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.8.0...v0.8.1) (2026-07-30)

### Funcionalidades

* **autocomplete-fk:** navegação por teclado no modal de busca ([29a7471](https://github.com/wgalleti/wPrimeVueComponents/commit/29a747122e5416d91a84205fddf57b735a1c8eab))
* **form:** navegação por teclado estilo desktop (keyboardNav) ([15fef3f](https://github.com/wgalleti/wPrimeVueComponents/commit/15fef3fcc78e224e95c02f56c38054d0672dd60f))
* **form:** WDatePicker — campo de data pt-BR padronizado ([f2ea726](https://github.com/wgalleti/wPrimeVueComponents/commit/f2ea726f89d52558014ff10d3a4097f0c4ebda4a))
## [0.8.0](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.7.1...v0.8.0) (2026-07-30)

### Funcionalidades

* componentes novos — WDateRange, WFileUpload + defineCrudConfig<T> (Track D) ([7f3e3dd](https://github.com/wgalleti/wPrimeVueComponents/commit/7f3e3dd7fe4582c1538f7300de5301eac1449916))
* **crud:** edição inline por célula (editMode: 'cell') ([4b716ba](https://github.com/wgalleti/wPrimeVueComponents/commit/4b716baafbddb5412ac5d109f44ee4753c0a37e6))
* **crud:** seletor de colunas + persistência de visibilidade (persistState) ([0e885c6](https://github.com/wgalleti/wPrimeVueComponents/commit/0e885c631004a272d92ca92eda8b1cbb1a4e0a6d))
## [0.7.1](https://github.com/wgalleti/wPrimeVueComponents/compare/v0.6.1...v0.7.1) (2026-07-30)

### Funcionalidades

* **crud:** filtro declarativo por coluna (opt-in) ([c7c80f2](https://github.com/wgalleti/wPrimeVueComponents/commit/c7c80f25d3ea93f77545856017d7ec3c084ff167))
* **crud:** seleção múltipla + ações em lote (opt-in) ([84f32e6](https://github.com/wgalleti/wPrimeVueComponents/commit/84f32e6a2ef64dfd2fbb7cc143e00a0976a5b033))
* **docs:** pipeline de metadata (fonte única) + ApiTable ([96ef971](https://github.com/wgalleti/wPrimeVueComponents/commit/96ef97132c2bd6e8bba7e9c819d9a2f0f67b00eb))
* Movimento 1 — fundação da lib (WImageCropper, exports, tooling) ([6f22808](https://github.com/wgalleti/wPrimeVueComponents/commit/6f2280824194d5e708b51640979724fd536aa688))
* **playground:** ComponentWorkbench — doc viva dos componentes ([0a9259c](https://github.com/wgalleti/wPrimeVueComponents/commit/0a9259c89ef2c4ef38e56bdafcac6eb0eb8e011e))
* sidecars de metadata dos 17 componentes restantes ([c4923c9](https://github.com/wgalleti/wPrimeVueComponents/commit/c4923c9862e91c2a7f624f1d5bc8a73a8fa61254))

### Documentação

* <ApiTable> em todas as docs + páginas faltantes + sidebar por categoria ([7a0c08f](https://github.com/wgalleti/wPrimeVueComponents/commit/7a0c08f1155ed3e9881e826eed252a5a0264001f))
