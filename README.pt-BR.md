<p align="center">
  <img src="assets/banner.svg" alt="FF Grabber" width="100%">
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/paodelonga/ff-grabber/main/ff-grabber.user.js"><img alt="Instalar userscript" src="https://img.shields.io/badge/instalar-userscript-3b82f6?style=for-the-badge&logo=tampermonkey&logoColor=white"></a>
</p>

<p align="center">
  <a href="https://github.com/paodelonga/ff-grabber/releases"><img alt="Versão" src="https://img.shields.io/github/v/release/paodelonga/ff-grabber?style=flat-square&label=vers%C3%A3o&color=22c55e"></a>
  <a href="https://github.com/paodelonga/ff-grabber/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/paodelonga/ff-grabber/ci.yml?branch=main&style=flat-square&label=CI"></a>
  <a href="LICENSE"><img alt="Licença" src="https://img.shields.io/github/license/paodelonga/ff-grabber?style=flat-square&label=licen%C3%A7a&color=blue"></a>
  <img alt="Tamanho do script" src="https://img.shields.io/github/size/paodelonga/ff-grabber/ff-grabber.user.js?style=flat-square&label=tamanho">
  <a href="https://github.com/paodelonga/ff-grabber/commits/main"><img alt="Último commit" src="https://img.shields.io/github/last-commit/paodelonga/ff-grabber?style=flat-square&label=%C3%BAltimo%20commit"></a>
  <br>
  <img alt="Chrome" src="https://img.shields.io/badge/Chrome-suportado-4285F4?style=flat-square&logo=googlechrome&logoColor=white">
  <img alt="Firefox" src="https://img.shields.io/badge/Firefox-suportado-FF7139?style=flat-square&logo=firefoxbrowser&logoColor=white">
  <img alt="Edge" src="https://img.shields.io/badge/Edge-suportado-0078D7?style=flat-square&logo=microsoftedge&logoColor=white">
  <img alt="Brave" src="https://img.shields.io/badge/Brave-suportado-FB542B?style=flat-square&logo=brave&logoColor=white">
  <img alt="Tampermonkey" src="https://img.shields.io/badge/Tampermonkey-pronto-00485B?style=flat-square&logo=tampermonkey&logoColor=white">
  <img alt="Violentmonkey" src="https://img.shields.io/badge/Violentmonkey-pronto-4b5260?style=flat-square">
</p>

<p align="center">
  <a href="#instalação">Instalação</a> ·
  <a href="#como-usar">Como usar</a> ·
  <a href="#o-que-você-recebe">Resultado</a> ·
  <a href="#como-funciona">Como funciona</a> ·
  <a href="#problemas-comuns">Problemas</a> ·
  <a href="README.md">English</a>
</p>

---

O FF Grabber pega os links diretos de download (`dl.fuckingfast.co/dl/...`) de todas as partes da página de um jogo ou da paste da FitGirl. No fim você tem uma lista pronta para o gerenciador de downloads, em vez de 70 abas e 140 cliques.

Roda no seu próprio navegador, como userscript ou colado no console. Sem Python, Selenium ou driver.

<p align="center">
  <img src="assets/demo.gif" alt="Demo do FF Grabber: escolher as partes na paste, a aba do fuckingfast resolve e os links são copiados" width="100%">
</p>

## Instalação

### Userscript (recomendado)

1. Instale um gerenciador de userscripts: [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Edge, Brave, Opera, Firefox) ou [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Firefox).
2. Abra o **[ff-grabber.user.js](https://raw.githubusercontent.com/paodelonga/ff-grabber/main/ff-grabber.user.js)** (ou clique no badge *instalar userscript* acima). O gerenciador mostra a tela de instalação. Clique em *Instalar*.

> [!IMPORTANT]
> No Chrome e nos outros navegadores Chromium, o Tampermonkey só roda scripts com a opção **Permitir scripts de usuário** (*Allow User Scripts*) ligada. Clique com o botão direito no ícone do Tampermonkey, *Gerenciar extensão*, e ative a opção. Em versões mais antigas do Chrome, ative o *Modo do desenvolvedor* em `chrome://extensions`.

As atualizações chegam pelo mesmo link.

<p align="center">
  <img src="assets/install.gif" alt="Instalando o FF Grabber: abrir o link raw e clicar em Instalar no Tampermonkey" width="80%">
</p>

### Console (sem extensão)

1. Baixe o [ff-grabber.user.js](https://github.com/paodelonga/ff-grabber/releases/latest/download/ff-grabber.user.js) da última release, abra num editor de texto, selecione tudo e copie.
2. Na página do jogo da FitGirl (ou na paste dele), aperte <kbd>F12</kbd>, abra a aba **Console**, cole e aperte <kbd>Enter</kbd>.

> [!NOTE]
> Na primeira vez, o Chrome e o Firefox pedem para digitar `allow pasting` antes de aceitar código colado.

## Como usar

1. Abra a página do jogo no site da FitGirl. O painel começa como uma barrinha no canto superior direito, com o número de partes do FuckingFast; clique para abrir. A paste (`paste.fitgirl-repacks.site/?...#...`) também funciona.
2. O painel lista as partes. Desmarque as que você não quer. Clique em qualquer parte da linha, arraste sobre a lista para marcar ou desmarcar várias de uma vez, ou use <kbd>Shift</kbd>+clique para marcar um intervalo. O filtro ajuda em listas grandes.
3. Clique em **Pegar links diretos**. Uma aba do fuckingfast abre.
   - Userscript: ela começa sozinha.
   - Console: o script já está na área de transferência. Na aba nova, <kbd>F12</kbd>, Console, <kbd>Ctrl</kbd>+<kbd>V</kbd>, <kbd>Enter</kbd>.
4. Espere. Cada parte mostra o próprio status, e o painel mostra o progresso e o tempo que falta.
5. No fim, os links estão na área de transferência. **Salvar .txt** grava num arquivo.

Quer ver antes? Abra qualquer página do fuckingfast.co (ou do site da FitGirl) com `#ffgrab-demo` no fim do endereço, por exemplo `https://fuckingfast.co/#ffgrab-demo`, e o FF Grabber faz uma execução simulada completa com o painel de verdade: links de exemplo, um momento de captcha e uma pausa por rate limit. Nada é baixado e nenhuma página de parte é aberta. No fuckingfast.co, o momento de captcha mostra o widget real do Turnstile da Cloudflare com a chave de teste oficial da Cloudflare (ele traz a marca "somente para teste" da própria Cloudflare); em outras páginas o demo segue sem ele.

Também dá para abrir qualquer página do fuckingfast.co, abrir o painel (botão *FF Grabber* no canto, ou pelo console) e colar uma lista de links na mão.

As últimas 15 execuções ficam em **Recentes**, para copiar os links ou salvar o `.txt` de novo depois. Aparecem no painel do fuckingfast e, nas execuções iniciadas por uma página da FitGirl, também no fim do painel dessa página (a aba do fuckingfast manda o resultado de volta quando termina). Ficam só no seu navegador. Links antigos podem expirar; se um parar de funcionar, rode aquele jogo de novo.

### Se um quadro ficar roxo

Cada parte carrega num quadrinho dentro do painel. Se uma parte passa de 15 segundos, o quadro dela fica roxo e aumenta. Normalmente é o Cloudflare pedindo um clique no captcha. Clique e o script continua.

### Botões do painel

| Botão | O que faz |
| --- | --- |
| Parar / Continuar | Para a fila. Continuar segue com as partes que faltam. |
| Tentar de novo | Roda só as partes que falharam. |
| 1 a 8 por vez | Parts resolvidas ao mesmo tempo (1, 2, 3, 4, 6 ou 8). O padrão é 2. Valores altos terminam antes, mas podem esbarrar no limite do servidor ou trazer mais captchas. |
| Copiar links | Copia só os links que deram certo. |
| Salvar .txt | Salva os links. As falhas vão no fim como comentários `#`. |

Clicar numa parte pronta copia o link dela.

## Capturas de tela

<table>
  <tr>
    <td align="center" width="33%"><img src="assets/paste-panel.pt-BR.png" alt="Escolhendo as partes na paste"><br><sub>Escolhendo as partes na paste</sub></td>
    <td align="center" width="33%"><img src="assets/panel-progress.png" alt="Resolvendo, 2 por vez"><br><sub>Resolvendo, 2 por vez</sub></td>
    <td align="center" width="33%"><img src="assets/panel-finished.png" alt="Pronto para copiar"><br><sub>Pronto para copiar</sub></td>
  </tr>
</table>

<sub>Gravado no Firefox com Tampermonkey: 9 partes resolvidas em uns 9 segundos. A interface aparece em inglês porque o navegador estava em inglês.</sub>

## O que você recebe

Um link por linha, na mesma ordem da paste. Se alguma parte falhar, ela vai no fim como comentário, que o aria2 e o JDownloader ignoram.

```text
https://dl.fuckingfast.co/dl/k3Jq8vXa...
https://dl.fuckingfast.co/dl/Pz0r4LmT...
https://dl.fuckingfast.co/dl/Wc7nE2yB...
...

# FALHOU: Jogo_--_fitgirl-repacks.site_--_.part17.rar (https://fuckingfast.co/abc123def456) Tempo esgotado
```

<sub>Tokens encurtados aqui. Os de verdade são longos e funcionam em qualquer gerenciador de downloads ou com `aria2c -i links.txt`.</sub>

## Como funciona

A página de cada parte no fuckingfast tem um botão DOWNLOAD que manda `POST /f/<id>/go` pelo htmx, com um token do Cloudflare Turnstile. O servidor responde com um header `HX-Redirect` apontando para o arquivo.

O FF Grabber abre a página de cada parte num iframe dentro da própria aba do fuckingfast. A página faz o fluxo dela no seu navegador, Turnstile incluído. O script clica em DOWNLOAD, lê o link do `HX-Redirect` e cancela o redirecionamento, então nenhum download começa. O site abre propaganda no primeiro clique, por isso o script clica duas vezes e bloqueia o popup da propaganda.

```mermaid
sequenceDiagram
    participant P as Página do jogo ou paste
    participant G as FF Grabber
    participant F as Part no fuckingfast (iframe)
    participant S as Servidor do fuckingfast
    P->>G: lista de partes do FuckingFast
    G->>F: abre a página da parte
    F->>S: POST /f/<id>/go + token do Turnstile
    S-->>F: HX-Redirect: dl.fuckingfast.co/dl/...
    G-->>F: lê o header e cancela o redirecionamento
    G->>G: guarda o link, próxima parte
```

A paste é lida da página depois que o PrivateBin descriptografa. Nada é enviado para outro lugar.

## Compatibilidade

| | Userscript | Console |
| --- | --- | --- |
| Chrome, Edge, Brave, Opera | Tampermonkey, Violentmonkey | sim |
| Firefox | Tampermonkey, Violentmonkey | sim |
| Greasemonkey 4 | não testado | sim |

A interface segue o idioma do navegador: português para `pt-*`, inglês para o resto.

## Problemas comuns

<details>
<summary><b>O painel não aparece na paste</b></summary>

Espere a paste descriptografar. Com o userscript, veja se ele está ativado e, no Chromium, se *Permitir scripts de usuário* está ligado.
</details>

<details>
<summary><b>Todas as partes dão tempo esgotado</b></summary>

Abra uma parte na mão e veja se o Cloudflare mostra um desafio. Passe por ele e clique em *Tentar de novo*.
</details>

<details>
<summary><b>HTTP 429</b></summary>

O FuckingFast limita quantas requisições dá para fazer seguidas (muitas vezes depois de umas 100 partes). Quando isso acontece, o painel avisa, todas as partes esperam (15 s, e mais se continuar acontecendo), o número de partes por vez cai pela metade e a fila continua sozinha. Nenhuma parte é marcada como falha por isso, a não ser que seja limitada 8 vezes. Em jogos grandes, começar com 2 por vez evita a maior parte.
</details>

<details>
<summary><b>A página trava com o DevTools aberto</b></summary>

O fuckingfast tem um script anti-debugger. Feche o DevTools depois de colar o script.
</details>

<details>
<summary><b>Os links não foram copiados no fim</b></summary>

O navegador só libera a área de transferência com a aba em foco. Use **Copiar links**.
</details>

## Créditos

Baseado na ideia do [fitgirl-ff-link-extractor](https://github.com/zouhirdev/fitgirl-ff-link-extractor), de zouhirdev, um app em Python com Selenium. O FF Grabber é uma implementação separada, em JavaScript, para o navegador.

Sem relação com a FitGirl Repacks ou com o fuckingfast.co.

## Contribuindo

Checagens, testes e o processo de release estão no [CONTRIBUTING.md](CONTRIBUTING.md) (em inglês). Mudanças de cada versão: [CHANGELOG.md](CHANGELOG.md).

## Licença

[MIT](LICENSE)
