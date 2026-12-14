---
title: "Um jogo de 2003 que ainda merece suporte"
slug: "brasfoot-ainda-merece-suporte"
description: "O Brasfoot parou de receber atualização oficial em 2023 e continua reunindo gente. Como passei a atualizá-lo com um agente de IA sem fugir do desenho original do jogo."
category: "Projetos pessoais"
tags: ["brasfoot", "java", "bytecode", "agentes de código", "game design"]
order: 18
publishedAt: "2026-12-14"
---

O Brasfoot foi lançado em 2003. Quem fez foi o Emmanuel dos Santos, que na época [cursava Ciência da Computação](https://clubedovideogame.com.br/brasfoot-conheca-o-tao-popular-jogo-de-futebol-para-pc/) e seguiu programando o jogo praticamente sozinho, com a ajuda de uma equipe de testadores. Mais de vinte anos depois, um simulador sem gráfico de partida, feito quase de forma artesanal por uma pessoa, ainda reúne uma comunidade grande em volta dele.

Isso não é óbvio, e vale entender por quê.

## Por que ele ainda funciona

Na minha leitura, são três motivos. O primeiro é o conceito: você é o técnico, e o jogo é o calendário, o elenco, o caixa e a tabela. Nada além disso, e nada falta.

O segundo é o desenho técnico. O Brasfoot é Java puro, com interface Swing: tabelas, combos e diálogos nativos. Isso envelheceu melhor do que parece. O jogo pesa pouco, [pouco mais de 17 MB](https://tribunademinas.com.br/colunas/maistendencias/?p=49965), abre em qualquer máquina, e os dados de times e jogadores ficam abertos para edição, o que permitiu à comunidade manter os elencos em dia por anos. Pra quem enxerga o valor, a falta de enfeite é qualidade.

O terceiro é a imersão. Não tem animação de gol. Tem o placar, a súmula e a tabela, e o resto quem completa é quem joga. Cada jogador de Brasfoot tem a sua relação com o jogo, e quase sempre ela dura mais do que com qualquer jogo de gráfico de ponta. É curioso que um jogo sem imagens, só simulação, continue sendo o preferido de tanta gente apaixonada por futebol brasileiro, e por futebol em geral.

## Quando o suporte parou

A última versão oficial é a 22-23. As atualizações pararam em 2023 e, desde o fim de 2025, o registro é gratuito no [site oficial](https://www.brasfoot.com/). A comunidade seguiu com patches de dados (eu jogo com o Mega Patch 2026), mas num ritmo menor, e as regras que já não batiam com o futebol de hoje ficaram como estavam.

Isso me frustrou. O jogo não ficou ruim, ficou parado: os elencos continuam sendo atualizados, mas copas, mercado, salários e calendário seguem com as regras de 2022.

## Um agente dedicado ao jogo

Com os agentes de código de hoje, ficou viável fazer o que antes exigiria meses de engenharia reversa: um agente do Claude dedicado ao Brasfoot, com manual próprio e regras escritas, para atualizar mecânicas, corrigir regras de negócio e acrescentar o que aumenta a imersão. A condição era uma só: respeitar o desenho do jogo e não fugir da proposta.

Na prática, isso virou um conjunto de regras técnicas:

- **Não reescrever o jogo.** O código original continua lá. Cada mod é um pacote Java novo que entra por poucos ganchos no bytecode, feitos com ASM: uma chamada trocada por outra de mesma assinatura, ou uma instrução inserida no começo ou no fim de um método. Trocar uma classe inteira é exceção.
- **Tudo desliga.** Cada mod tem `--status` e `--reverter`, que desfaz só o que ele mudou. Cada comportamento novo tem uma chave, como `-Dtransfer.precoReal=false`, para voltar ao do jogo.
- **O save continua sendo do jogo.** Nenhum campo novo nas classes que o jogo serializa. O estado extra fica num arquivo ao lado do save, e sem o mod o save abre e roda normalmente.
- **O motor de partida é o original.** Nenhum mod decide placar. Quando precisei de probabilidade, calibrei o modelo nos jogos que o próprio motor simula.
- **Erro de mod não trava carreira.** Todo gancho repete o comportamento original quando algo falha.

## O que mudou

O mercado foi o primeiro. No jogo original, um clube médio podia comprar a estrela de um gigante sem conferir orçamento nem elenco, e jogador europeu nunca vinha para o Brasil. Agora o clube só compra quem cabe no time e no caixa, veteranos saem da Europa para Brasil, Arábia, MLS e México, e preço deixou de ser igual a valor: cada transferência sai com taxa, sem custo ou como empréstimo, respeitando a janela de cada país. Na bancada, as transferências absurdas, de jogador muito acima do nível do clube de destino, foram de duas dezenas por janela a zero.

Os salários eram lineares na força e quase iguais em toda liga. Viraram exponenciais, calibrados por liga e divisão com pesquisa de mercado real. Calibrar cada liga pela própria mediana não bastou: um jogador de força 70 ganhava 292 mil na Série A e 138 mil na Premier League: craque num lugar, reserva no outro. A versão final usa uma âncora comum, e a liga mais rica paga igual ou mais pela mesma força. O técnico também passou a ter salário calculado.

O calendário ganhou o que o futebol ganhou depois de 2022: Copa do Nordeste e Copa Verde em paralelo com o Brasileirão, a Copa Sul-Sudeste, o Super Mundial de 32 clubes e uma terceira copa continental, fictícia. Essa última é uma segunda instância da própria Sul-Americana do jogo, então tabela, jogo ao vivo e súmula funcionam sem nenhuma tela nova. As datas partem do calendário real da Conmebol, com pelo menos três dias de descanso para todo clube.

A parte que mais aumentou a imersão foi a que menos mexe em regra. A tela principal ganhou a TV do BF Esporte, com rumores, contratações, demissões e resultados. Ao lado dela, o Futt, uma rede social fictícia em que clubes, imprensa, torcedores e perfis inventados reagem ao que acontece na carreira.

![Futt, a rede social fictícia dentro do Brasfoot, com posts de clubes, imprensa e torcida depois de uma derrota no Paulistão](img/blog/brasfoot-ainda-merece-suporte/futt.webp "O Futt reage ao save: resultado, mercado, véspera de jogo, título e queda.")

![Tela principal do Brasfoot com o elenco e, no canto, a TV do BF Esporte anunciando uma transferência](img/blog/brasfoot-ainda-merece-suporte/tv-tela-principal.webp "A TV entra na tela principal com a mesma cara do resto do jogo.")

A previsão da temporada simula o resto do calendário 5.000 vezes e mostra a chance de título, vaga e rebaixamento de cada clube. O modelo é Poisson, calibrado em 9.325 jogos do motor do Brasfoot. Ela não decide nada. Só conta o que o motor tende a fazer.

![Previsão da temporada do Brasileirão: faixa de posição e chances de título, vaga e rebaixamento por clube](img/blog/brasfoot-ainda-merece-suporte/previsao-da-temporada.webp "Monte Carlo em cima do motor original: chance de título, vaga e rebaixamento a cada rodada.")

## Validar antes de jogar

Nenhum mod chega ao jogo de verdade sem passar por uma cópia. Primeiro, uma bancada sem interface simula temporadas inteiras e mede o efeito, como no caso do mercado. Depois, uma cópia escondida do jogo percorre as telas e tira print de cada uma. "Compilou" e "passou no teste" não contam como pronto: pronto é jogado com janela, caçando bug. E o save principal, que é uma carreira de anos, nunca serve de teste.

## Trabalho artesanal, com outra ferramenta

No fim, isso continua sendo trabalho artesanal, só que com outra ferramenta. O jogo segue sendo o do Emmanuel: as telas, o motor e o jeito de jogar. O que muda é que ele volta a acompanhar o futebol de agora.

É um projeto pessoal, aplicado na minha cópia do jogo, e não substitui uma atualização oficial. Mas um jogo que juntou tanta gente por tanto tempo merece esse cuidado, oficial ou não.
