# fellow.run

Site da Fellow Framework, feito com a própria Fellow e exportado como arquivos estáticos
(`fellow build --preset static`): sem servidor e sem banco em produção. Texto do site em inglês.
A regra de como as docs chegam aqui está em `../CLAUDE.md`.

## De onde vem cada coisa
| Conteúdo | Fonte | Não editar |
|---|---|---|
| `/docs`, `/docs/<tópico>`, `/docs/adr/<n>` | `node_modules/@fellowframework/core/docs` (via `modules/docs`) | nada de docs neste repositório |
| `/docs/*.md`, `llms.txt`, `llms-full.txt`, `index.md`, `sitemap.xml` | gerados por `scripts/sync-docs.ts` em `public/` | os arquivos gerados (estão no `.gitignore`) |
| Home | `content/home.html`; comportamento em `public/assets/home.js` | |
| Textos para agentes | `content/llms.md`, `content/llms-full.md`, `content/index.md` | |

`{{version}}` nesses arquivos vira a versão do `@fellowframework/core` instalado. O objeto `STATUS` e as
ferramentas WebMCP ficam em `public/assets/home.js`; quando mudar o que a framework oferece, alinhar
`home.html`, `home.js`, `llms-full.md` e `index.md`.

## Comandos
- `bun run dev`: servidor de desenvolvimento. `bun run check`: validador da Fellow e testes.
- `bun run build`: gera `.output/public` e confere que toda página de docs saiu com o conteúdo no HTML.
- Conferir como o Cloudflare serve: `bunx wrangler pages dev .output/public` (o `bunx serve` esconde
  redirecionamentos de barra final).

## Atualizar para uma versão nova da framework
Subir os quatro `@fellowframework/*` no `package.json` para a versão publicada, `bun install`, `bun run check`,
`bun run build`, olhar `/docs` e uma página alterada, e então publicar.

## Publicar
Produção é o conteúdo de `.output/public` na raiz de `fellow.run` (Cloudflare; `_headers` no formato do
Pages). Publicar pede o OK do Hermes. Depois, conferir `https://fellow.run/docs/vue` (200, sem redirecionar) e
a versão no topo de `/docs`.

## Armadilhas
- **Sem SSR:** cada tela é renderizada uma vez no servidor como HTML (`services/render.ts`, `content/home.html`),
  enviada dentro de `<div id="app">` (`document` do contrato) e de novo como prop, que o componente Vue mostra com
  `v-html`. Marcação nova entra nesse HTML, não no template do `.vue`, senão some para quem lê sem JavaScript.
- **Links são `<a href>` comuns.** Site estático não responde navegação Inertia (`<Link>` quebraria).
- **URL sem barra final.** As páginas saem como `docs/vue.html`; canonical, sitemap e links usam `/docs/vue`.
- **Cache:** `/assets/*` já foi servido como imutável por um ano. Ao mudar um arquivo de lá de forma que não
  possa ficar velho no navegador, trocar o nome (foi assim que `app.js` virou `home.js`).
- `public/docs` e os demais gerados precisam de `bun run sync` antes de `fellow check` num clone novo (os
  scripts do `package.json` já fazem).
