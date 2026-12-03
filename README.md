# fellow.run

Site da [Fellow Framework](https://fellow.run), feito com a própria Fellow: um app com dois módulos (`site`, a
home, e `docs`, a documentação) exportado como arquivos estáticos. Em produção não há servidor nem banco.

```bash
bun install
bun run dev        # http://localhost:3000
bun run check      # validador de arquitetura da Fellow + testes
bun run build      # gera .output/public e confere o export
```

## Como funciona

- **Docs sempre iguais à framework.** `modules/docs` lê os Markdown de `node_modules/@fellowframework/core/docs`
  e os serve em `/docs/<tópico>`. Atualizar a dependência é o que atualiza a documentação; a versão aparece no
  topo de cada página.
- **Legível sem JavaScript.** Cada página declara `document` no contrato (`definePage`), então o HTML já sai
  com título, meta tags e o conteúdo. O Vue assume depois e acrescenta filtro, menu, botão de copiar e o
  destaque da seção atual.
- **Estático.** `fellow build --preset static` grava um `.html` por página em `.output/public`, junto com tudo
  de `public/`. O `_headers` está no formato do Cloudflare Pages.

## Para agentes

`scripts/sync-docs.ts` gera, a partir do pacote instalado: cada página de docs como Markdown (`/docs/<tópico>.md`),
`llms.txt` (índice), `llms-full.txt` (o site e a documentação inteira em um arquivo, usado pelo "Ask the
Fellows" e pela busca WebMCP), `index.md` e `sitemap.xml`.

A home mantém os recursos agent-first: ferramentas WebMCP (`document.modelContext`), "Ask the Fellows" com a
Prompt API no dispositivo, tradução com a Translator API, o painel "Agent view" (`/#agent`) e os olhos dos
personagens que acompanham o cursor. O código está em `public/assets/home.js`.

## Estrutura

| Caminho | O que é |
|---|---|
| `modules/site` | Home: contrato em `routes/home.page.ts`, conteúdo em `content/home.html` |
| `modules/docs` | `/docs`: leitura e renderização (`services/`), contratos (`routes/`), componente (`pages/Screen.vue`) |
| `content/` | Home e modelos de `llms.txt`, `llms-full.txt` e `index.md` (`{{version}}` vira a versão instalada) |
| `public/` | Arquivos servidos como estão (imagens, `home.js`, `site.css`, `_headers`, `404.html`) |
| `scripts/` | `sync-docs.ts` (gera os derivados) e `finish-export.ts` (confere o export) |

Instruções para agentes de código: `CLAUDE.md`.
