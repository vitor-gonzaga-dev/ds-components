<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="preview/logo/logo-escura.svg" />
    <img src="preview/logo/logo-clara.svg" alt="ds-components" width="360" />
  </picture>
</h1>

Biblioteca CSS pura, sem JavaScript. Serve para Angular, React, Vue e HTML puro.

Projeto de estudo, sem vínculo, patrocínio ou aprovação de Itaú, Nubank, B3 e Mercado Pago. Os nomes e as marcas são dos donos. Os temas só usam cores próximas às dessas marcas. A licença MIT vale para o código, não para as marcas.

A documentação de cada componente mora no preview, em `preview/docs`.

## Preview

O preview está em [https://vitor-gonzaga-dev.github.io/ds-components/preview/](https://vitor-gonzaga-dev.github.io/ds-components/preview/). O GitHub Pages usa a branch `main` e a pasta raiz. O `index.html` da raiz leva a `preview/` com caminho relativo.

Localmente, abra por HTTP:

```bash
python3 -m http.server 3000 --bind 127.0.0.1
```

Depois acesse `http://127.0.0.1:3000/preview/`. A raiz `http://127.0.0.1:3000/` também leva ao preview.

## Instalação

O pacote se chama `ds-components`, versão `0.2.0`. O `package.json` não tem dependências nem script de build. `private` está `true`, então um `npm publish` por engano é recusado. Instalar pelo GitHub continua funcionando. `files` leva `ds.css`, `src`, o catálogo em `catalog` e `preview/logo/logo-clara.svg`. O ponto de estilo é `ds.css`. Os exports são `.`, `./ds.css`, `./src/*`, `./catalog/*`, `./preview/logo/logo-clara.svg` e `./package.json`. `sideEffects` marca os arquivos CSS.

Instalação pelo GitHub, na tag `v0.2.0`:

```bash
npm install --allow-git=root github:vitor-gonzaga-dev/ds-components#v0.2.0
```

O npm 12 bloqueia por padrão pacotes vindos do GitHub (`allow-git=none`); em versões antigas do npm, a opção `--allow-git=root` pode ser omitida.

O pacote leva o catálogo da biblioteca, com a documentação dos componentes, os exemplos de HTML, os temas e as fundações.

```bash
pnpm add github:vitor-gonzaga-dev/ds-components#v0.2.0
```

```bash
yarn add github:vitor-gonzaga-dev/ds-components#v0.2.0
```

Também dá para copiar a pasta da biblioteca, sem npm. `ds.css` importa `src`, então os dois precisam ficar juntos.

## Servidor MCP

O servidor MCP liga assistentes de IA, como o Cursor e o Claude Code, à biblioteca. Com ele, o assistente pode consultar os componentes, os exemplos de HTML, os temas e as regras de cores e tipografia. Veja como [instalar, configurar e testar o servidor MCP](https://vitor-gonzaga-dev.github.io/ds-components/preview/componente.html?c=mcp).

## Uso

Importe um único arquivo e escolha a marca no `html`:

```html
<!DOCTYPE html>
<html lang="pt-BR" data-brand="nubank">
  <head>
    <link rel="stylesheet" href="ds.css" />
  </head>
</html>
```

Marcas disponíveis:

- `itau`
- `nubank`
- `b3`
- `mercadopago`
- `ds`

Sem `data-brand`, vale o fallback neutro de `:root`. Sem `data-color-scheme`, o modo é light. `prefers-color-scheme` não altera o tema.

`data-color-scheme` fica reservado para o modo dark.

### HTML puro

Copie `ds.css` e a pasta `src`, ou use o caminho depois da instalação:

```html
<link rel="stylesheet" href="node_modules/ds-components/ds.css" />
```

### React (Vite)

No arquivo de entrada:

```js
import "ds-components/ds.css";
```

O export `.` continua existindo e aponta para `ds.css`. Com TypeScript, o caminho do import precisa terminar em `.css`.

No React, converta o HTML dos exemplos para JSX:

- `class` vira `className`, `for` vira `htmlFor`, `style` vira objeto e os atributos do SVG vão em camelCase.
- `popover` sem valor vira `popover="auto"`. `aria-valuemin`, `aria-valuemax` e `aria-valuenow` recebem número, como `{40}`.
- Os tipos do React ainda não incluem `command` e `commandfor`. Passe esses atributos por espalhamento: `<button {...{ command: "show-modal", commandfor: "meu-modal" }}>`.

### Vue

No arquivo de entrada:

```js
import "ds-components/ds.css";
```

### Angular

Em `angular.json`, no projeto, em `architect.build.options.styles`:

```json
"styles": [
  "node_modules/ds-components/ds.css",
  "src/styles.css"
]
```

O que fica com o app: o caminho do arquivo, a marca no `html`, o conteúdo e o comportamento que o HTML e o CSS não cobrem.

No React, no Vue e no Angular, o espaço entre itens soltos lado a lado fica com o app, que deve colocá-los num contêiner com `gap`, por exemplo `gap: var(--ds-space-2)`.

Para usar só um componente, importe os tokens, os temas, a base e o arquivo dele, nesta ordem. Pelo pacote, os caminhos são `ds-components/src/tokens/primitives.css` e os demais em `./src/*`. Os cinco temas entram juntos, para `data-brand` poder trocar a marca.

## Tokens

Todos os tokens usam o prefixo `--ds-*`.

Camadas:

1. Primitivos compartilhados: espaço, tipo, raio, sombra, z-index, motion
2. Cores semânticas padrão
3. Tema da marca, que sobrescreve só as cores

Exemplos:

- `--ds-space-3`
- `--ds-font-size-md`
- `--ds-duration-base`
- `--ds-color-primary`
- `--ds-color-link`
- `--ds-color-bg`
- `--ds-color-border-strong`
- `--ds-color-border-strong-hover`
- `--ds-color-placeholder`
- `--ds-color-error-text`
- `--ds-button-primary-bg`
- `--ds-button-primary-bg-hover`
- `--ds-button-secondary-bg`
- `--ds-button-secondary-bg-hover`
- `--ds-status-neutral-bg`
- `--ds-status-neutral-text`
- `--ds-status-primary-bg`
- `--ds-status-primary-text`
- `--ds-status-success-bg`
- `--ds-status-success-text`
- `--ds-status-warning-bg`
- `--ds-status-warning-text`
- `--ds-status-error-bg`
- `--ds-status-error-text`
- `--ds-status-info-bg`
- `--ds-status-info-text`
- `--ds-status-success-soft`
- `--ds-status-success-line`
- `--ds-status-success-solid`
- `--ds-status-warning-soft`
- `--ds-status-warning-line`
- `--ds-status-warning-solid`
- `--ds-status-error-soft`
- `--ds-status-error-line`
- `--ds-status-error-solid`
- `--ds-status-info-soft`
- `--ds-status-info-line`
- `--ds-status-info-solid`
- `--ds-status-primary-soft`
- `--ds-status-primary-line`
- `--ds-status-primary-solid`
- `--ds-chart-1` a `--ds-chart-6`
- `--ds-chart-grid`
- `--ds-chart-axis`

Espaço, tipo, raio e motion são iguais em todas as marcas. Só as cores mudam. As séries de gráfico mudam com a marca, nesta ordem, sem reordenar.

## Padrões reutilizáveis

- Foco visível: `:focus-visible` e `.ds-focus-ring`
- Texto só para leitor de tela: `.ds-sr-only`
- `prefers-reduced-motion: reduce` zera as durações de motion

## Preview

O `ds.css` usa `@import` e a documentação de cada página é buscada com `fetch`, por isso o preview pede HTTP. Os caminhos são relativos, então a mesma pasta funciona em `/preview/` local e em `/ds-components/preview/`.

A página inicial é `preview/index.html`. A documentação de um componente ou de uma fundação fica em `preview/componente.html?c=<id>`. O script `preview/preview.js` lê `c`, busca `preview/docs/<id>.html` e coloca o fragmento no conteúdo. Onde o navegador ainda não tem `command="show-modal"`, o mesmo script abre e fecha o dialog do preview. No carrossel, o mesmo script só demonstra as setas e os pontos. A biblioteca continua sem JavaScript. Sem `c`, abre a instalação. Com `c` desconhecido, mostra um aviso com link para o início. Os links são `<a href>` normais, então voltar e avançar do navegador funcionam. O endereço antigo `preview/#alerta` redireciona para a página certa. `#sidebar` vai para o menu lateral.

A marca vai no endereço (`?marca=`) e também no `localStorage`. O script aplica a marca no `html` antes da pintura. Os links da moldura mantêm a marca. Sem JavaScript, a página abre no Itaú.

A moldura usa os componentes da biblioteca: header sticky, menu de marca, menu lateral na documentação, footer e botão de voltar ao topo. O índice “Nesta página” aparece a partir de 80rem. No estreito, o header vira uma linha e a documentação abre numa gaveta.

Cada exemplo fica em `<section class="preview-example" data-exemplo>`. O script monta as abas Exemplo e Código a partir do HTML do próprio exemplo, sem indentação sobrando. Copiar avisa num `role="status"`. O código é escapado com `textContent`.

Os links dentro dos exemplos não saem da página. O clique mostra um aviso perto do link: “Link clicado: … No app, ele levaria a outra página.” O painel fica dentro de um elemento com a classe `ds-popover`. Link com `aria-disabled="true"` não mostra nada. Os links da moldura continuam navegando.

A documentação completa de cada componente está em `preview/docs`. O README guarda o uso, os tokens, as marcas, as regras e o contraste.

## Contraste

Os temas usam cores próximas às de Itaú, Nubank, B3 e Mercado Pago, só para demonstração. `text-muted`, `border` e os papéis de status foram definidos neste projeto.

- Itaú: branco sobre o laranja primário ~3,05:1 — só texto grande (24px, ou 18,66px em negrito). Links usam `--ds-color-link`, mais escuro que a primária. O botão primário usa esse mesmo tom acessível (`--ds-button-primary-bg`), e não a cor primária da marca.
- Nubank: success e warning só preenchimento ou ícone. Error passa em texto sobre branco (~4,6:1) e fica abaixo de 4,5:1 sobre `surface` (~4,1:1).
- B3: success e error abaixo de 4,5:1 para texto pequeno. Warning (~1,5:1) só preenchimento.
- Mercado Pago: branco sobre o azul primário ~3,0:1 — só texto grande (24px, ou 18,66px em negrito). Links usam `--ds-color-link`. O botão primário usa esse mesmo tom acessível (`--ds-button-primary-bg`), e não a cor primária da marca. Success (~3,2:1), warning (~2,7:1) e error (~3,8:1) não servem para texto pequeno.
- Campos: a borda usa `--ds-color-border-strong` (#6c757d), acima de 3:1 sobre bg e surface nas 4 marcas e no fallback. Texto de ajuda e placeholder usam `--ds-color-text-muted`, acima de 4,5:1. Mensagem de erro usa `--ds-color-error-text`, um tom mais escuro que `--ds-color-error` quando o status não passa 4,5:1.
- Checkbox e radio: a borda desmarcada reutiliza `--ds-color-border-strong`. A marca do selecionado usa `--ds-button-primary-bg` e branco, acima de 3:1 contra o fundo do controle. A primária do Itaú (~2,92:1) e a do Mercado Pago (~2,75:1) ficam abaixo de 3:1 sobre `surface`.
- Card: o texto usa `--ds-color-text`, acima de 4,5:1 sobre bg e surface nas 4 marcas e no fallback. O link do título usa `--ds-color-link`, acima de 4,5:1. A borda do card estático é `--ds-color-border` e só agrupa o conteúdo. A borda do card clicável usa `--ds-color-border-strong`, acima de 3:1 sobre bg e surface. O anel de foco usa `--ds-color-focus`, acima de 3:1.
- Badge: o texto suave usa o par `--ds-status-*-text` sobre `--ds-status-*-bg`, acima de 4,5:1 nas 4 marcas e no fallback. As menores razões calculadas são: neutro 7,24:1 (Itaú), marca 5,23:1 (Mercado Pago), info 7,63:1, sucesso 7,21:1, aviso 7,21:1 e erro 4,78:1 (fallback). O sólido usa texto branco sobre `--ds-status-*-solid`, com menor razão 4,50:1 no primário do fallback; sucesso 5,05:1, aviso 5,43:1, erro 5,61:1 e info 5,76:1. O ponto usa a cor solid. As cores cruas `--ds-color-success`, `--ds-color-warning` e `--ds-color-error` não entram no badge. A borda do suave é transparente; em `forced-colors` ela aparece. A borda do contorno é `--ds-color-border` e só agrupa.
- Alerta: o título, o texto e a lista usam `--ds-color-text` sobre o fundo soft, acima de 4,5:1 nas 4 marcas e no fallback. A menor razão de texto é 7,91:1, no info do Itaú. O ícone usa `--ds-status-*-solid` sobre o soft, com menor razão 4,14:1, no primário do fallback. O ícone neutro usa `--ds-color-text-muted` sobre surface, com menor razão 4,61:1 no Mercado Pago. O link usa `--ds-color-link`, com menor razão 4,54:1 no fundo da marca do Mercado Pago. O anel de foco usa `--ds-color-focus`, com menor razão 3,96:1 no fundo da marca do Mercado Pago. A borda `--ds-status-*-line` é decorativa. O botão de fechar usa `--ds-color-text-muted`.
- Progress: o rótulo usa `--ds-color-text`, acima de 4,5:1. O percentual usa `--ds-color-text-muted`, com menor razão 4,61:1 no surface do Mercado Pago. O preenchimento passa 3:1 contra o trilho misturado a 16%. A menor razão é 3,62:1, na marca do fallback. O trilho sozinho fica perto de 1,24:1 sobre bg; o preenchimento e o texto do estado identificam a barra. Sem `color-mix`, o trilho de reserva é `--ds-status-neutral-bg`.
- Pagination: o texto do item usa `--ds-color-link` sobre o fundo do próprio item (`--ds-color-bg`). A menor razão de texto é 4,50:1, no branco da página atual do fallback. No hover, o texto usa `--ds-color-link-hover` sobre `--ds-color-surface`, com menor razão 5,65:1 no Mercado Pago. O desabilitado usa `--ds-color-text-muted` sobre `--ds-color-bg`, com menor razão 5,02:1 no Itaú e no Mercado Pago. O contorno `--ds-color-border-strong` identifica o controle, com menor razão 3,81:1 sobre o surface da B3. O anel de foco usa `--ds-color-focus`, com menor razão 3,97:1 sobre o surface do Mercado Pago.
- Tab: o texto da aba usa `--ds-color-text` sobre bg e surface. A menor razão de texto é 8,00:1, no surface do Mercado Pago. No hover, o texto usa `--ds-color-link-hover` sobre `--ds-color-surface`, com menor razão 5,65:1 no Mercado Pago. O desabilitado usa `--ds-color-text-muted` sobre bg e surface, com menor razão 4,61:1 no surface do Mercado Pago. O indicador da selecionada usa `--ds-button-primary-bg`, com menor razão 4,27:1 sobre o surface do fallback. A linha de baixo usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O anel de foco usa `--ds-color-focus`, com menor razão 3,97:1 sobre o surface do Mercado Pago.
- Tooltip: o texto do balão usa `--ds-color-bg` sobre `--ds-color-text`. A menor razão de texto é 8,59:1, no Itaú. O fundo invertido distingue o balão da página: a menor razão contra bg ou surface é 8,00:1, no surface do Mercado Pago. A borda usa a mesma cor do fundo do balão.
- Menu: o texto do item usa `--ds-color-text` sobre o fundo da lista (`--ds-color-bg`). A menor razão de texto é 8,59:1, no Itaú. No hover, o texto usa `--ds-color-link-hover` sobre `--ds-color-surface`, com menor razão 5,65:1 no Mercado Pago. O atalho e o título de grupo usam `--ds-color-text-muted` sobre bg e, no hover, o atalho acompanha o texto do item; o muted sobre surface fica em 4,61:1 no Mercado Pago. O desabilitado usa `--ds-color-text-muted` sobre o fundo da lista, com menor razão 5,02:1 no Itaú e no Mercado Pago. O destrutivo usa `--ds-color-error-text`, com menor razão 4,96:1 no surface da B3, no hover. A borda da lista usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O anel de foco usa `--ds-color-focus`, com menor razão 3,97:1 sobre o surface do Mercado Pago. A marca do item marcado usa `--ds-button-primary-bg`, com menor razão 4,27:1 sobre o surface do fallback.
- Navbar: o texto do link e da marca usa `--ds-color-text` sobre bg e surface. A menor razão de texto é 8,00:1, no surface do Mercado Pago. No hover, o texto usa `--ds-color-link-hover` sobre `--ds-color-surface`, com menor razão 5,65:1 no Mercado Pago. O desabilitado usa `--ds-color-text-muted` sobre bg e surface, com menor razão 4,61:1 no surface do Mercado Pago. O indicador do atual usa `--ds-button-primary-bg`, com menor razão 4,27:1 sobre o surface do fallback. O contorno do botão de menu usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O ícone do botão usa `--ds-color-text`. O anel de foco usa `--ds-color-focus`, com menor razão 3,97:1 sobre o surface do Mercado Pago. A borda de baixo usa `--ds-color-border` e só separa a barra; em `forced-colors` ela passa a `CanvasText`.
- Placeholder: o esqueleto não é texto nem controle, então não exige 4,5:1 nem 3:1. O fundo usa `--ds-color-placeholder` (#c3cad1). Sobre o branco fica 1,65:1; no surface da B3, 1,34:1. Na pulsação, a opacidade desce a 0,8 e a menor razão contra o fundo é 1,27:1, no surface da B3. O bloco continua distinto do branco e do surface. Em `forced-colors` o fundo some e o contorno `CanvasText` mantém o bloco visível.
- Popover: o texto do painel usa `--ds-color-text` sobre o fundo do painel (`--ds-color-bg`). A menor razão de texto é 8,59:1, no Itaú. O link no corpo usa `--ds-color-link`, com menor razão 4,97:1 no Mercado Pago. O botão de fechar desabilitado usa `--ds-color-text-muted` sobre o fundo do painel, com menor razão 5,02:1 no Itaú e no Mercado Pago. A borda `--ds-color-border` é suave; a sombra `--ds-shadow-lg` separa o painel do fundo, inclusive sobre surface. O anel de foco usa `--ds-color-focus`, com menor razão 3,97:1 sobre o surface do Mercado Pago.
- Spinner: o texto ao lado usa `--ds-color-text` sobre bg e surface. A menor razão de texto é 8,00:1, no surface do Mercado Pago. O arco usa `--ds-button-primary-bg`. A menor razão contra bg ou surface é 4,27:1, no surface do fallback. A primária do Itaú (~2,92:1) e a do Mercado Pago (~2,75:1) ficam abaixo de 3:1 sobre surface e não entram no arco. No botão, o arco usa `currentColor`. A menor razão contra o fundo do botão é 4,50:1, no primário do fallback. O trilho é decorativo.
- Menu lateral: o texto do link usa `--ds-color-text` sobre bg, acima de 4,5:1. O ícone e o título do grupo usam `--ds-color-text-muted` sobre bg, com menor razão 5,02:1 no Itaú e no Mercado Pago. No hover, o fundo é surface e o texto continua `--ds-color-text`. O atual usa `--ds-color-link` sobre `--ds-status-primary-soft`, com menor razão 4,54:1 no Mercado Pago. O desabilitado usa `--ds-color-text-muted`. O anel de foco usa `--ds-color-focus`. A borda lateral é `--ds-color-border` e só separa o menu.
- Header: o texto do link e da marca usa `--ds-color-text` sobre bg, acima de 4,5:1. O atual mantém `--ds-color-text` sobre o fundo suave. O hover usa `--ds-color-link-hover`. O desabilitado usa `--ds-color-text-muted`. O contorno do botão de menu usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. No exemplo transparente, o fundo atrás da barra é `--ds-status-primary-soft`, e o texto `--ds-color-text` passa 4,5:1. A primária sólida não entra nesse fundo: o texto escuro e o branco ficam abaixo de 4,5:1 em algumas marcas.
- Footer: o nome e o título usam `--ds-color-text` sobre surface. A frase, os direitos e o link usam `--ds-color-text-muted`, com menor razão 4,61:1 no surface do Mercado Pago. No hover, o link passa a `--ds-color-text`. O anel de foco usa `--ds-color-focus`, com menor razão 3,97:1 sobre o surface do Mercado Pago.
- Stepper: o título usa `--ds-color-text` sobre bg e surface. A menor razão de texto é 8,00:1, no surface do Mercado Pago. A descrição usa `--ds-color-text-muted`, com menor razão 4,61:1 no surface do Mercado Pago. O número do passo por fazer usa `--ds-color-text` sobre o marcador, com a mesma menor razão 8,00:1. O número do atual e o check do concluído usam `--ds-button-primary-fg` sobre `--ds-button-primary-bg`, com menor razão 4,50:1 no fallback. O preenchimento do marcador passa 3:1 sobre bg e surface; a menor razão é 4,27:1, no surface do fallback. O ícone de erro usa `--ds-color-bg` sobre `--ds-color-error-text`, com menor razão 5,61:1 no fallback. O título de erro usa `--ds-color-error-text`, com menor razão 4,96:1 no surface da B3. O desabilitado usa `--ds-color-text-muted`, com menor razão 4,61:1 no surface do Mercado Pago. A borda do marcador por fazer usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O anel de foco usa `--ds-color-focus`, com menor razão 3,97:1 sobre o surface do Mercado Pago.
- Switch: o rótulo usa `--ds-color-text` sobre bg e surface. A menor razão de texto é 8,00:1, no surface do Mercado Pago. O trilho desligado usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O trilho ligado usa `--ds-button-primary-bg`, com menor razão 4,27:1 sobre o surface do fallback. A bolinha usa `--ds-color-bg` sobre o trilho; a menor razão contra o trilho desligado é 4,69:1, e contra o ligado é 4,50:1, no fallback. O inválido usa `--ds-color-error-text`. O anel de foco usa `--ds-color-focus`.
- Slider: o rótulo usa `--ds-color-text`. O valor e os limites usam `--ds-color-text-muted`, com menor razão 4,61:1 no surface do Mercado Pago. O preenchimento usa `--ds-button-primary-bg` e passa 3:1 contra o trilho misturado a 16%. A menor razão é 3,62:1, na marca do fallback. A borda da bolinha usa o mesmo tom, acima de 3:1 sobre bg e surface. O inválido usa `--ds-color-error-text`. O anel de foco usa `--ds-color-focus`.
- Grupo de campo: o texto do campo usa `--ds-color-text`. O prefixo, o sufixo e o ícone usam `--ds-color-text-muted` sobre surface, com menor razão 4,61:1 no Mercado Pago. A borda do conjunto usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O inválido usa `--ds-color-error-text`. O anel de foco usa `--ds-color-focus`.
- Busca: o texto do campo usa `--ds-color-text`. O placeholder e a lupa usam `--ds-color-text-muted`, com menor razão 4,61:1 no surface do Mercado Pago. A lupa identifica o controle e passa 3:1. A borda usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O anel de foco usa `--ds-color-focus`.
- Envio de arquivo: o texto e o nome usam `--ds-color-text`. O tamanho e a dica usam `--ds-color-text-muted`, com menor razão 4,61:1 no surface do Mercado Pago. A borda do input e o tracejado da área usam `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O erro do item usa `--ds-color-error-text`, com menor razão 4,96:1 no surface da B3. O anel de foco usa `--ds-color-focus`.
- Código de verificação: o dígito usa `--ds-color-text` sobre bg e surface. A menor razão de texto é 8,00:1, no surface do Mercado Pago. A borda da casa usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O inválido usa `--ds-color-error-text`. O anel de foco usa `--ds-color-focus`.
- Combobox: o texto do campo e da opção usa `--ds-color-text`. O título do grupo, o vazio e o carregando usam `--ds-color-text-muted`, com menor razão 4,61:1 no surface do Mercado Pago. O check usa `--ds-button-primary-bg`, com menor razão 4,27:1 sobre o surface do fallback. A borda do conjunto e da lista usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O anel de foco usa `--ds-color-focus`.
- Calendário: o dia e o mês usam `--ds-color-text`. O dia fora do mês e o nome da semana usam `--ds-color-text-muted`, com menor razão 4,61:1 no surface do Mercado Pago. O escolhido usa `--ds-button-primary-fg` sobre `--ds-button-primary-bg`, com menor razão 4,50:1 no fallback. O meio do intervalo usa `--ds-color-text` sobre `--ds-status-primary-soft`. A borda de hoje e da navegação usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O anel de foco usa `--ds-color-focus`.
- Grupo de botões: o texto segue o botão. No primário, `--ds-button-primary-fg` sobre `--ds-button-primary-bg`, com menor razão 4,50:1 no fallback. No contorno, `--ds-color-link` sobre bg, com menor razão 4,50:1. A borda do contorno usa o mesmo link, acima de 3:1. O anel de foco usa `--ds-color-focus`.
- Alternar: o texto desligado usa `--ds-color-text` sobre bg. O ligado usa `--ds-button-primary-fg` sobre `--ds-button-primary-bg`, com menor razão 4,50:1 no fallback. O contorno desligado usa `--ds-color-link`. A borda desligada usa `--ds-color-border-strong`, com menor razão 3,81:1 sobre o surface da B3. O anel de foco usa `--ds-color-focus`.
- Modal: o título e o corpo usam `--ds-color-text` sobre bg. A menor razão de texto é 8,59:1, no Itaú. O fechar usa `--ds-color-text-muted` sobre bg, com menor razão 5,02:1 no Itaú e no Mercado Pago. A ação destrutiva usa `--ds-color-bg` sobre `--ds-color-error-text`, com menor razão 5,61:1 no fallback. A borda `--ds-color-border` é suave; a sombra `--ds-shadow-lg` separa o painel. O anel de foco usa `--ds-color-focus`, com menor razão 3,97:1 sobre o surface do Mercado Pago.
- Gaveta: o título e o corpo usam `--ds-color-text` sobre bg. A menor razão de texto é 8,59:1, no Itaú. O fechar usa `--ds-color-text-muted` sobre bg, com menor razão 5,02:1 no Itaú e no Mercado Pago. A alça usa `--ds-color-border-strong`, com menor razão 4,69:1 sobre bg. O anel de foco usa `--ds-color-focus`.
- Toast: o título e o texto usam `--ds-color-text` sobre bg. A menor razão de texto é 8,59:1, no Itaú. O ícone usa `--ds-status-*-solid` sobre bg, com menor razão 4,50:1 no primário do fallback. O ícone neutro e o fechar usam `--ds-color-text-muted`, com menor razão 5,02:1 no Itaú e no Mercado Pago. A barra de tempo usa o solid do estado, acima de 3:1 sobre bg. O anel de foco usa `--ds-color-focus`.
- Tabela: o texto da célula usa `--ds-color-text` sobre bg, surface e o fundo suave da linha selecionada. A menor razão de texto é 7,98:1, no soft do Mercado Pago. O cabeçalho, o vazio e o rótulo empilhado usam `--ds-color-text-muted` sobre surface, com menor razão 4,61:1 no Mercado Pago. O anel de foco do invólucro usa `--ds-color-focus`, com menor razão 3,97:1 sobre o surface do Mercado Pago. O divisor `--ds-color-border` só separa as linhas.
- Lista: o título usa `--ds-color-text` sobre bg, surface e o fundo suave do selecionado. A menor razão de texto é 7,98:1, no soft do Mercado Pago. O texto de apoio e a mídia usam `--ds-color-text-muted` sobre bg e surface, com menor razão 4,61:1 no surface do Mercado Pago. O anel de foco usa `--ds-color-focus`. O divisor `--ds-color-border` só separa os itens.

- Lista de descrição: o termo usa `--ds-color-text-muted`, com menor razão 4,61:1 no surface do Mercado Pago. O valor usa `--ds-color-text`, com menor razão 8,00:1 no surface do Mercado Pago. O divisor `--ds-color-border` só separa as linhas.
- Avatar: as iniciais usam `--ds-color-text` sobre `--ds-status-primary-soft`, com menor razão 7,98:1 no Mercado Pago. O ícone usa `--ds-color-text-muted` sobre o soft, com menor razão 4,59:1 no Mercado Pago. O ponto de estado usa a cor solid, acima de 3:1 sobre bg. O desabilitado usa muted sobre bg, com menor razão 5,02:1.
- Indicador: o número usa `--ds-color-text`. O rótulo e a ajuda usam muted, com menor razão 4,61:1 no surface do Mercado Pago. O sentido bom usa `--ds-status-success-text`. O sentido ruim usa `--ds-status-error-text`, com menor razão 4,96:1 no surface da B3. O sentido neutro usa muted. A seta segue a direção, não o sentido.
- Linha do tempo: o título usa `--ds-color-text`. A hora e o futuro usam muted. O marcador atual usa `--ds-button-primary-bg` e `--ds-button-primary-fg`, com menor razão 4,50:1 no fallback. A borda do marcador por vir usa `--ds-color-border-strong`.
- Estado vazio: o título usa `--ds-color-text`. O texto usa muted. O ícone usa `--ds-status-primary-solid` sobre o soft, com menor razão 4,14:1 no fallback.
- Tag: o texto usa o par neutro do badge, com menor razão 7,24:1 no Itaú. O remover é ícone e usa muted sobre o fundo neutro, acima de 3:1. A selecionada usa texto sobre o soft da marca.
- Breadcrumb: o link usa `--ds-color-link`, com menor razão 4,56:1 no surface do Mercado Pago. A página atual usa `--ds-color-text`. O item tem 40px.
- Accordion: o resumo e o corpo usam `--ds-color-text`. O desabilitado usa muted. A seta usa muted, acima de 3:1.
- Carrossel: a borda das setas usa `--ds-color-border-strong`, com menor razão 3,81:1 no surface da B3. O ponto atual usa `--ds-button-primary-bg`. O trilho tem anel de foco.
- Divisor: a linha usa `--ds-color-border` e só separa. O texto do meio usa muted.
- Gráficos: o título e o rótulo usam `--ds-color-text`, com menor razão 8,00:1 no surface do Mercado Pago. O subtítulo usa muted, com menor razão 4,61:1. O eixo usa `--ds-chart-axis` (#6c757d), com menor razão 3,81:1 no surface da B3. A grade usa `--ds-chart-grid` e só separa. As séries usam `--ds-chart-1` a `--ds-chart-6`. Algumas ficam abaixo de 3:1: `--ds-chart-5` (#c79000) fica em 2,83:1 sobre bg e 2,30:1 no surface da B3; na B3 sobre surface, `--ds-chart-2` fica em 2,68:1 e `--ds-chart-6` em 2,90:1; no Nubank sobre surface, `--ds-chart-2` fica em 2,98:1. Por isso todo gráfico tem legenda ou rótulo direto e uma tabela com os mesmos dados. O texto nunca usa a cor da série. O rótulo do SVG fica perto de 12px. O medidor de estado usa o solid, acima de 3:1 sobre bg e surface. Em alto contraste, o anel do medidor usa `CanvasText` e `GrayText`.

A documentação de uso de cada componente está em `preview/docs`. O que fica com o app, no primeiro grupo: no switch, o estado marcado, o nome e o valor; no slider, o valor, o mínimo, o máximo, o texto do valor e, no Safari e no Chrome, `--ds-slider-value`; no grupo de campo, o prefixo, o ícone e o valor; na busca, o termo, o envio e a lista; no envio de arquivo, o arquivo, o progresso, o erro, o arrasto e a remoção. No segundo grupo: no código de verificação, a troca de campo, a colagem e a conferência; no combobox, abrir, filtrar, setas e o valor; no calendário, o mês, a data e o formato; no grupo de botões, a ação e o menu; no alternar, o estado e o texto. No terceiro grupo: no modal, abrir, fechar, prender o foco e devolver o foco; na gaveta, abrir, fechar e o foco; no toast, o momento de mostrar, o tempo e o fechamento, com `role="status"` no aviso comum, `role="alert"` no erro e tempo mínimo de 5 segundos; na tabela, os dados, a ordenação e a página; na lista, o conteúdo e o clique. No quarto e no quinto grupos: na lista de descrição, os textos; no avatar, a imagem, as iniciais e o nome; no indicador, o número, o sinal e o período; na linha do tempo, os eventos e as datas; no estado vazio, o texto e a ação; na tag, remover e atualizar a lista; no breadcrumb, os links e a página atual; no accordion, o estado inicial; no carrossel, o item visível, as setas e o avanço; no divisor, o uso no layout. No grupo 6: os dados, o SVG, o percentual em `--ds-chart-value`, o balão e a tabela. Numa biblioteca de gráficos, o app lê os tokens com `getComputedStyle(document.documentElement).getPropertyValue("--ds-chart-1")` e passa a cor para a série.

## Fora desta versão

- Bradesco
- Paletas dark
- Build, publicação no registro npm e Sass

## Licença

O código está sob a licença MIT. O texto está em `LICENSE`. A licença vale para o código, não para as marcas de Itaú, Nubank, B3 e Mercado Pago.

As letras da logo foram desenhadas com a fonte Inter, licença OFL.
