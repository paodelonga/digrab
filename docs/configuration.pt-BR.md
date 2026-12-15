# Configuração

O Digrab tem uma única opção no painel, e o resto é fixo no script. Abaixo: o que dá para mudar e os números por trás do que o painel faz.

English: [configuration](configuration.md).

## Opções do painel

| Opção | Valores | Padrão |
| --- | --- | --- |
| Partes por vez | 1, 2, 3, 4, 6, 8 | 2 |

Os outros controles agem sobre uma execução: **Iniciar**, **Pausar**, **Continuar**, **Tentar de novo**, **Copiar N links**, **Salvar como .txt**, o filtro, **Todas** e **Nenhuma**, **Copiar lista de partes**, o botão *Recolher* e **Recentes**. Estão descritos no [guia do usuário](user-guide.pt-BR.md#o-painel).

O idioma da interface segue o do navegador: português para `pt-*`, inglês para o resto.

## Endereços

| Endereço | O que faz |
| --- | --- |
| `https://fuckingfast.co/<id>#digrab=<lista>` | Uma lista entregue à aba do fuckingfast. `<lista>` é JSON codificado na URL, com os links das partes e um nonce. O Digrab monta esse endereço quando você clica em **Obter links diretos**. Uma lista que não veio da sua aba da FitGirl espera **Iniciar**; o link *Abra ela aqui* conta como vindo dela. Só páginas de parte do fuckingfast são mantidas, até 500. |
| Qualquer página suportada com `#digrab-demo` | Uma execução simulada com links de exemplo, um momento de captcha e uma espera por limite de requisições. Nada é baixado. |

## Tempos e limites

Estes valores são fixos no script. Estão listados para que o que você vê no painel faça sentido.

### Por parte

| O quê | Valor |
| --- | --- |
| Tempo permitido para uma parte | 60 s |
| Tempo permitido enquanto a parte espera por você (captcha, verificação do Cloudflare) | 5 min |
| Primeiro clique em DOWNLOAD | 0,6 s depois de a página carregar |
| Segundo clique | 1,5 s depois do primeiro |
| Clicar de novo se nada aconteceu | a cada 8 s, até 6 cliques |
| O quadro fica roxo | depois de 15 s sem resposta |
| Novas tentativas automáticas das partes que falharam, no fim | 1 rodada, uma parte por vez |

### Limite de requisições (HTTP 429)

| O quê | Valor |
| --- | --- |
| Primeira pausa | 15 s |
| A pausa dobra enquanto os limites continuam, até | 120 s |
| O `Retry-After` do servidor é seguido, até | 15 min |
| Partes por vez depois de um limite | cai pela metade |
| Uma parte limitada tantas vezes conta como falha | 8 |

### Execução e listas

| O quê | Valor |
| --- | --- |
| Páginas inesperadas seguidas que param a execução | 3 |
| Partes em uma lista | 500 |
| Execuções guardadas em Recentes | 15 |
| Links guardados por execução em Recentes | 2.000 |

## Onde ficam os dados

Recentes fica no `localStorage` do site em que o painel roda, na chave `digrab:history`. Nunca sai do seu navegador.
