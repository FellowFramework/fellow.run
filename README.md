# fellow.run — site estático

Site estático, sem build: é só publicar esta pasta na raiz de `fellow.run`. O `_headers` está no formato do Cloudflare Pages.

## O que tem

| Arquivo | Para quê |
|---|---|
| `index.html`, `assets/` | A página. O CSS e o JS são próprios, sem framework e sem dependências |
| `llms.txt` | Índice para agentes |
| `llms-full.txt` | O site inteiro em um Markdown. É a fonte do "Ask" e da busca via WebMCP |
| `index.md` | A home em Markdown, anunciada por `<link rel="alternate">` e pelo cabeçalho `Link` |
| `mcp.json` | Configuração de cliente MCP para `bun fellow mcp` |
| `robots.txt`, `sitemap.xml`, `site.webmanifest` | Básicos |
| `_headers` | Content-Type dos `.md`/`.txt`, CORS nos arquivos para agentes, cabeçalho `Link`, cache dos assets |

## Recursos agent-first

- **WebMCP**: quatro ferramentas imperativas (`document.modelContext.registerTool`) e uma declarativa (o formulário `fellow_plan_resource`), todas somente leitura. No Chrome: origin trial a partir da versão 149, ou `chrome://flags/#enable-webmcp-testing`.
- **Prompt API**: o "Ask the Fellows" responde no próprio dispositivo, a partir de `llms-full.txt` (busca BM25 seguida do Gemini Nano). Se o navegador não tiver o modelo, mostra os trechos encontrados.
- **Translator API**: traduz a página no dispositivo quando o idioma do navegador não é inglês.
- **Agent view**: painel que mostra o que o agente lê (index.md, llms.txt, ferramentas, `<head>`). Também abre direto pelo endereço `https://fellow.run/#agent`.
- **Olhos vivos**: os olhos dos personagens são SVG por cima das imagens e acompanham o cursor e os elementos com `data-look`.

## Ao atualizar o conteúdo

`llms-full.txt` é a fonte de verdade do site para agentes. Quando versão, comandos ou status mudarem, atualize `llms-full.txt`, `index.md`, `llms.txt` e o objeto `STATUS` em `assets/app.js`.

## Testar localmente

```bash
bunx serve .        # ou: python3 -m http.server
```
