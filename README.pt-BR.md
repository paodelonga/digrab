# FF Grabber

[English](README.md)

Pega os links diretos de download (`dl.fuckingfast.co/dl/...`) de todas as parts de uma paste da FitGirl. Assim dá para jogar tudo num gerenciador de downloads em vez de abrir 70 abas na mão.

Roda no seu próprio navegador, como userscript ou colado no console. Não precisa de Python, Selenium nem driver, só de um gerenciador de userscripts (ou nem isso, no modo console).

## Instalação

### Userscript (recomendado)

1. Instale um gerenciador de userscripts:
   - [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Edge, Brave, Opera, Firefox)
   - [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Firefox)
2. Abra este link: **[ff-grabber.user.js](https://raw.githubusercontent.com/paodelonga/ff-grabber/main/ff-grabber.user.js)**. O gerenciador mostra a tela de instalação. Clique em *Instalar*.

No Chrome e nos outros navegadores Chromium, o Tampermonkey precisa da opção **Permitir scripts de usuário** (*Allow User Scripts*) ligada: clique com o botão direito no ícone do Tampermonkey, *Gerenciar extensão*, e ative a opção. Em versões mais antigas do Chrome, ative o *Modo do desenvolvedor* em `chrome://extensions`. Se nenhum script roda, quase sempre é isso.

O script se atualiza sozinho pelo mesmo link.

### Console (sem extensão)

1. Abra o [ff-grabber.user.js](ff-grabber.user.js), selecione tudo e copie.
2. Na página da paste da FitGirl, aperte `F12`, vá na aba **Console**, cole e aperte `Enter`.
   Na primeira vez, o Chrome e o Firefox pedem para digitar `allow pasting` antes de deixar colar.

## Como usar

1. Abra a paste da FitGirl com os links (`paste.fitgirl-repacks.site/?...#...`).
2. Um painel lista as parts. Desmarque as que você não quer. O filtro e o Shift+clique ajudam em listas grandes.
3. Clique em **Pegar links diretos**. Uma aba do fuckingfast abre.
   - Userscript: ela começa sozinha.
   - Console: o script já está na área de transferência. Na aba nova, `F12`, Console, `Ctrl+V`, `Enter`.
4. Espere. Cada part mostra o próprio status, e o painel mostra o progresso e uma estimativa do tempo que falta.
5. No fim, os links vão para a área de transferência. **Salvar .txt** salva num arquivo.

Também dá para abrir qualquer página do fuckingfast.co, abrir o painel (botão *FF Grabber* no canto, ou pelo console) e colar uma lista de links na mão.

### Se um quadro ficar roxo

Cada part carrega num quadrinho dentro do painel. Se uma part passa de 15 segundos, o quadro dela fica roxo e aumenta. Normalmente é o Cloudflare pedindo um clique no captcha. Clique e o script continua.

### Botões do painel

| Botão | O que faz |
| --- | --- |
| Parar / Continuar | Para a fila. Continuar segue com as parts que faltam. |
| Tentar de novo | Roda só as parts que falharam. |
| 1 a 4 por vez | Quantas parts são resolvidas ao mesmo tempo. O padrão é 2. Mais que isso pode esbarrar no limite do servidor. |
| Copiar links | Copia só os links que deram certo. |
| Salvar .txt | Salva os links. As falhas vão no fim como comentários `#`, que o aria2 e o JDownloader ignoram. |

Clicar numa part pronta copia o link dela.

## Como funciona

A página de cada part no fuckingfast tem um botão DOWNLOAD que manda `POST /f/<id>/go` (htmx) com um token do Cloudflare Turnstile. O servidor responde com um header `HX-Redirect` apontando para o arquivo.

O FF Grabber abre a página de cada part num iframe dentro da própria aba do fuckingfast. A página faz o fluxo dela, Turnstile incluído, no seu navegador. O script clica em DOWNLOAD, lê o link do `HX-Redirect` e cancela o redirecionamento, então nenhum download começa. O site abre propaganda no primeiro clique, por isso o script clica duas vezes e bloqueia o popup da propaganda.

A paste é lida direto da página depois que o PrivateBin descriptografa. Nada é enviado para outro lugar.

## Compatibilidade

- Chrome, Edge, Brave, Opera e outros navegadores Chromium.
- Firefox.
- Tampermonkey e Violentmonkey. No Greasemonkey 4, o modo console deve funcionar.

A interface aparece em português quando o idioma do navegador é português, e em inglês nos outros casos.

## Problemas comuns

- **O painel não aparece na paste.** Espere a paste descriptografar. Se estiver usando o userscript, veja se ele está ativado e, no Chromium, se *Permitir scripts de usuário* está ligado.
- **Todas as parts dão tempo esgotado.** Abra uma part na mão e veja se o Cloudflare mostra um desafio. Passe por ele e clique em *Tentar de novo*.
- **HTTP 429.** O servidor está limitando as requisições. O script espera 10 s e tenta mais uma vez. Use 1 ou 2 por vez.
- **A página trava com o DevTools aberto.** O fuckingfast tem um script anti-debugger. Feche o DevTools depois de colar o script.
- **Os links não foram copiados no fim.** O navegador só libera a área de transferência com a aba em foco. Use **Copiar links**.

## Créditos

Baseado na ideia do [fitgirl-ff-link-extractor](https://github.com/zouhirdev/fitgirl-ff-link-extractor), de zouhirdev, um app em Python com Selenium. O FF Grabber é uma implementação separada, em JavaScript, para o navegador.

Sem relação com a FitGirl Repacks ou com o fuckingfast.co.

## Licença

[MIT](LICENSE)
