import { defineConfig, type Plugin } from 'vite'
// o mesmo minificador do agregado (Vite 8: `build.cssMinify` padrão); devDependency declarada
import { transform } from 'lightningcss'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { resolve } from 'path'

// Mesma ordem do `src/index.ts` (cascata): tokens e base primeiro, touch por último.
const STYLE_DOMAINS = [
  'tokens',
  'base',
  'crud',
  'form',
  'ui',
  'viz',
  'tabs',
  'markdown',
  'motion',
  'touch',
]

// CSS por domínio em `dist/style/<domínio>.css` (export `./style/*`), além do agregado
// `style.css`. `map.css` é o leaflet de terceiros, que o WMapSelect importa.
// shortcut: lê src/assets direto, não o grafo de módulos; se um domínio ganhar @import, rever.
function perDomainStyles(): Plugin {
  return {
    name: 'w-per-domain-styles',
    apply: 'build',
    async closeBundle() {
      // domínio novo em src/assets sem entrada aqui sumiria do `./style/*` em silêncio
      const missing = readdirSync(resolve(import.meta.dirname, 'src/assets')).filter(
        (f) => f.endsWith('.css') && !STYLE_DOMAINS.includes(f.slice(0, -4)),
      )
      if (missing.length)
        throw new Error(`STYLE_DOMAINS (vite.config.ts) não lista: ${missing.join(', ')}`)
      const out = resolve(import.meta.dirname, 'dist/style')
      mkdirSync(out, { recursive: true })
      const sources = [
        ...STYLE_DOMAINS.map(
          (d) => [d, resolve(import.meta.dirname, `src/assets/${d}.css`)] as const,
        ),
        ['map', resolve(import.meta.dirname, 'node_modules/leaflet/dist/leaflet.css')] as const,
      ]
      for (const [name, file] of sources) {
        const { code } = transform({ filename: file, code: readFileSync(file), minify: true })
        writeFileSync(resolve(out, `${name}.css`), code)
      }
    },
  }
}

export default defineConfig({
  plugins: [
    vue(),
    perDomainStyles(),
    dts({
      insertTypesEntry: true,
      outDir: 'dist',
      tsconfigPath: './tsconfig.json',
      // não publicar tipos de testes nem dos sidecars de autoria
      exclude: ['**/*.test.ts', '**/*.spec.ts', '**/*.meta.ts'],
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
  build: {
    lib: {
      // Multiplas entradas para subpath exports ("./components", etc.) e
      // tree-shaking mais granular no consumidor.
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        components: resolve(import.meta.dirname, 'src/components/index.ts'),
        composables: resolve(import.meta.dirname, 'src/composables/index.ts'),
        types: resolve(import.meta.dirname, 'src/types/index.ts'),
        // Preset do PrimeVue alinhado aos tokens: `@wgalleti/primevue-components/preset`.
        preset: resolve(import.meta.dirname, 'src/preset/index.ts'),
        // Plugins Vite (Node) para o app consumidor: `@wgalleti/primevue-components/vite`.
        vite: resolve(import.meta.dirname, 'src/vite/index.ts'),
        // Provedor gRPC (Connect): subpath próprio para o projeto REST não precisar dos peers.
        connect: resolve(import.meta.dirname, 'src/data-providers/connect/index.ts'),
      },
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'js' : 'cjs'}`,
    },
    rollupOptions: {
      // `leaflet` é dependência (o consumidor a recebe pelo npm), mas não entra
      // no bundle: o WMapSelect a carrega por import() dinâmico e quem nunca
      // abre o mapa não paga por ela. O CSS (`leaflet/dist/leaflet.css`) NÃO é
      // externo de propósito — vai junto no style.css da suite.
      // `markdown-it` e `dompurify` seguem a mesma lógica: são dependencies
      // (o consumidor as recebe pelo npm), mas ficam fora do bundle — quem não
      // usa WMarkdownView/WMarkdownEditor não paga por elas (tree-shaking).
      // Os plugins do markdown seguem `markdown-it`; `highlight.js` e `mermaid`
      // entram por import() dinâmico — só o documento que tem código ou
      // diagrama paga por eles, e em chunk separado.
      external: [
        'vue',
        // peer opcional: entra no bundle do consumidor, nunca no da suite —
        // duplicar o router quebraria o inject das chaves dele (useRoute).
        'vue-router',
        'primevue',
        'axios',
        // subcaminhos (plugin, locale) são UMD com require('dayjs'): no bundle viram require em ESM
        /^dayjs(\/.*)?$/,
        // peers opcionais do provedor Connect (entrada `./connect`)
        /^@connectrpc\/.*/,
        /^@bufbuild\/.*/,
        'leaflet',
        // `echarts` segue a lógica do leaflet: dependência entregue pelo npm,
        // carregada por import() dinâmico no WChart — fora do bundle da suite.
        'echarts',
        /^echarts\/.*/,
        'markdown-it',
        'dompurify',
        'mermaid',
        /^markdown-it-.*/,
        /^highlight\.js.*/,
        /^primevue\/.*/,
        // peer opcional do entry `./preset`: o app consumidor o instala
        /^@primeuix\/.*/,
        // dependência como as de cima; embutida, o preserveModules a gravaria em dist/node_modules,
        // pasta que o npm pack descarta.
        /^maska(\/.*)?$/,
      ],
      output: {
        // Um arquivo por módulo em vez de um chunk `components-*` com tudo: o bundler do
        // consumidor descarta o que não foi importado (sideEffects: só CSS no package.json).
        preserveModules: true,
        preserveModulesRoot: 'src',
        globals: {
          vue: 'Vue',
          primevue: 'PrimeVue',
          axios: 'axios',
          dayjs: 'dayjs',
        },
      },
    },
    sourcemap: true,
    cssCodeSplit: false,
  },
})
