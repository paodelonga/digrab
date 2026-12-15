# Guia do usuário

O Digrab pega os links diretos de download (`dl.fuckingfast.co/dl/...`) de todas as partes listadas numa página de jogo ou numa paste da FitGirl. No fim você tem uma lista simples para o seu gerenciador de downloads, em vez de 70 abas e 140 cliques.

English: [user guide](user-guide.md). Opções e limites: [configuração](configuration.pt-BR.md).

## Instalar

### Userscript

1. Instale um gerenciador de userscripts: [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Edge, Brave, Opera, Firefox) ou [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Edge, Firefox).
2. Instale o Digrab por um destes dois lugares:
   - a [release do GitHub](https://github.com/paodelonga/digrab/releases/latest/download/digrab.user.js): o gerenciador mostra a tela de instalação, clique em *Instalar*;
   - a [página do Greasy Fork](https://greasyfork.org/pt-BR/scripts/610198-digrab): clique em *Instalar o script*.

No Chrome e nos outros navegadores Chromium, o gerenciador só roda scripts com **Permitir scripts de usuário** (*Allow User Scripts*) ligado. Clique com o botão direito no ícone da extensão, *Gerenciar extensão*, e ative a opção. Em versões mais antigas do Chrome, ative o *Modo do desenvolvedor* em `chrome://extensions`.

As atualizações vêm do lugar em que você instalou: a release do GitHub ou o Greasy Fork, que acompanha cada release.

### Console, sem extensão

1. Baixe o [digrab.user.js](https://github.com/paodelonga/digrab/releases/latest/download/digrab.user.js) da última release, abra num editor de texto, selecione tudo e copie.
2. Na página do jogo da FitGirl ou na paste dele, aperte <kbd>F12</kbd>, abra a aba **Console**, cole e aperte <kbd>Enter</kbd>.

Na primeira vez, o Chrome e o Firefox pedem para digitar `allow pasting` antes de aceitar código colado. Cole só o arquivo da release.

## A primeira execução

1. Abra a página de um jogo no site da FitGirl. Com o userscript, o painel começa ali como uma barrinha no canto superior direito, com o número de partes do FuckingFast. Clique para abrir. Na paste (`paste.fitgirl-repacks.site/?...#...`) o painel já abre por inteiro.
2. O painel lista as partes. Desmarque as que você não quer:
   - clique numa linha para marcar ou desmarcar;
   - arraste sobre várias linhas para inverter todas (a lista rola nas bordas);
   - <kbd>Shift</kbd>+clique marca um intervalo;
   - o filtro ajuda em listas grandes.
3. Clique em **Obter links diretos**. Uma aba do fuckingfast abre.
   - Userscript: ela começa sozinha, e a aba da FitGirl confirma a lista que mandou. Se o navegador bloquear a aba nova, use o link *Abra ela aqui*: essa aba começa do mesmo jeito. Um link `#digrab=` que não veio da sua aba da FitGirl mostra a lista e espera **Iniciar**.
   - Console: o script já está na área de transferência. Na aba nova, aperte <kbd>F12</kbd>, abra o Console, aperte <kbd>Ctrl</kbd>+<kbd>V</kbd> e <kbd>Enter</kbd>.
4. Espere. Cada parte mostra o próprio status, e o painel mostra o progresso e o tempo que falta.
5. No fim, os links estão na área de transferência. **Salvar como .txt** grava num arquivo.

## O que você recebe

Um link por linha, na mesma ordem da paste. As partes que falharem vão no fim como comentário, com o nome do arquivo e o motivo e sem link, então os gerenciadores de download ignoram.

```text
https://dl.fuckingfast.co/dl/k3Jq8vXa...
https://dl.fuckingfast.co/dl/Pz0r4LmT...

# FALHOU: Jogo_--_fitgirl-repacks.site_--_.part17.rar: Tempo esgotado
```

Os links funcionam em qualquer gerenciador de downloads, ou com `aria2c -i <Jogo>_links.txt`.

## O painel

| Botão | O que faz |
| --- | --- |
| Partes por vez | 1, 2, 3, 4, 6 ou 8 partes resolvidas ao mesmo tempo. O padrão é 2. Um valor alto termina antes, mas pode trazer limites do servidor ou mais captchas. |
| Iniciar / Pausar / Continuar | Começa a fila, pausa a fila e segue com as partes que faltam. As partes interrompidas pela pausa recomeçam do zero. |
| Tentar de novo | Roda só as partes que falharam. No fim, as falhas também têm uma nova tentativa automática, menos os arquivos removidos. |
| Copiar N links | Copia só os links que deram certo. |
| Salvar como .txt | Salva os links. |

Clique numa parte pronta, ou aperte <kbd>Enter</kbd> nela, para copiar o link dela. Duplo clique no título do painel, ou o botão *Recolher*, recolhe o painel. Na lista de partes, **Todas** e **Nenhuma** marcam ou desmarcam o que o filtro mostra, e **Copiar lista de partes** copia os links das páginas das partes (não os diretos). Uma lista vai até 500 partes.

## Quando um quadro fica roxo

Cada parte carrega num quadrinho dentro do painel, mostrado em tamanho reduzido. Se o Cloudflare mostrar uma verificação, ou uma parte passar de 15 segundos, o quadro dela fica roxo e aparece em tamanho real, na largura do painel. Um painel recolhido abre sozinho. Clique no captcha e o script continua. A parte espera por você até 5 minutos.

## Recentes

As últimas 15 execuções ficam em **Recentes**, para copiar os links ou salvar o `.txt` de novo depois. Aparecem no painel do fuckingfast aberto sem lista (botão *Digrab*) e, nas execuções iniciadas por uma página da FitGirl, também no fim do painel dessa página. Ficam só no seu navegador. Links antigos podem expirar. Se um parar de funcionar, rode aquele jogo de novo.

## A demonstração

Abra qualquer página do fuckingfast.co (ou do site da FitGirl) com `#digrab-demo` no fim do endereço, por exemplo `https://fuckingfast.co/#digrab-demo`, e recarregue se a página já estava aberta. O Digrab faz uma execução simulada completa com o painel de verdade: links de exemplo, um momento de captcha e uma espera por limite de requisições. Nada é baixado e nenhuma página de parte é aberta. No fuckingfast.co, o momento de captcha mostra o widget do Turnstile da Cloudflare com a chave de teste da Cloudflare, que traz a marca "somente para teste".

## Colar uma lista na mão

Em qualquer página do fuckingfast.co, abra o painel (botão *Digrab* no canto, ou pelo console) e cole uma lista de links.

## Problemas comuns

**O painel não aparece na paste.** Espere a paste descriptografar. Com o userscript, veja se ele está ativado e, no Chromium, se *Permitir scripts de usuário* está ligado.

**Todas as partes dão tempo esgotado.** Abra uma parte na mão e veja se o Cloudflare mostra um desafio. Passe por ele e clique em *Tentar de novo*.

**HTTP 429.** O FuckingFast limita quantas requisições dá para fazer seguidas, muitas vezes depois de umas 100 partes. O painel avisa, todas as partes esperam (15 s, dobrando enquanto continuar, ou o tempo que o servidor pedir, até 15 minutos), o número de partes por vez cai pela metade e a fila continua sozinha. Pausar e Continuar não encurta a espera. Uma parte só falha por isso depois de ser limitada 8 vezes. O padrão de 2 por vez evita a maior parte.

**A execução parou: "várias partes seguidas mostraram uma página diferente do esperado".** Três partes seguidas abriram uma página sem o botão DOWNLOAD, então o Digrab parou em vez de falhar a lista inteira. Abra uma dessas partes no navegador. Se o site estiver fora do ar ou mudou, espere ou veja as issues do projeto. Se estiver normal, clique em *Continuar*.

**Uma parte diz "Arquivo removido".** O arquivo saiu do fuckingfast. Ele não é tentado de novo automaticamente. Veja na página do jogo se há um upload mais novo.

**A página trava com o DevTools aberto.** O fuckingfast tem um script anti-debugger. Feche o DevTools depois de colar o script.

**Os links não foram copiados no fim.** O navegador só libera a área de transferência com a aba em foco. Use **Copiar N links**.

Qualquer outra coisa: [abra uma issue](https://github.com/paodelonga/digrab/issues/new/choose).
