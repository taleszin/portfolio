---
title: "Antes de rir do setup alheio: não existe bala de prata, nem bala de merda"
slug: "nem-bala-de-prata-nem-bala-de-merda"
description: "Ouvi um dev desdenhar de alguém porque o setup dela era \"só um Claude\". Ele usava VS Code e não entendia como alguém sobe coisa sem saber o que está fazendo. Se o seu diferencial é o editor que você abre de manhã, vale ler até o fim."
category: "IA"
tags: ["agentes de código", "claude code", "carreira", "engenharia de software", "opinião"]
order: 17
publishedAt: "2026-12-08"
---

Outro dia eu ouvi um desenvolvedor desdenhando de outra pessoa. Ela tinha contado que o setup dela era, basicamente, um Claude. Ele usava VS Code, e não entendia como alguém conseguia subir coisa pra produção sem saber o que estava fazendo no nível do código.

O tom era de quem está um degrau acima. E eu fiquei com aquilo na cabeça por uns dias, porque eu sou exatamente a pessoa de quem ele estava rindo.

## Padrão-ouro tem prazo de validade

A primeira coisa que me veio foi uma lista. Deploy por FTP arrastando pasta. SVN. jQuery em tudo. Eclipse e NetBeans como "IDE de gente séria". Dreamweaver. Cada um desses foi, por um bom tempo, o jeito certo de trabalhar. Quem não usava parecia amador.

Quase todos sumiram num piscar de olhos. Alguns voltaram com outro nome, outros morreram de vez. Tecnologia é assim: o padrão-ouro de hoje é o legado de amanhã, e quem amarra a própria identidade técnica a uma ferramenta acaba defendendo a ferramenta em vez de defender o resultado.

O VS Code é ótimo. Eu usei por anos. Mas ele é um editor de texto. Achar que abrir ele toda manhã te coloca num patamar técnico acima de alguém é confundir instrumento com competência.

## Construir virou commodity

Tem uma mudança mais funda acontecendo. Hoje existem ferramentas que, com pouca instrução, constroem com boa confiabilidade e deixam o sistema manutenível. Saber escrever o código, sozinho, está deixando de ser o que separa quem entrega de quem não entrega.

O que passa a pesar é o resto: saber o que construir, cortar o escopo até o mínimo que gera valor, desenhar o processo que impede o erro de chegar em produção e, principalmente, fazer o produto chegar nas pessoas. Distribuição. Ninguém usa um sistema porque o código está bonito.

Então, quando alguém diz "meu setup é só um Claude", a pergunta útil não é "mas você sabe o que tá fazendo no código?". É "o que você entrega com isso, e como garante que funciona?".

## Nem bala de prata, nem bala de merda

Uma das primeiras coisas que a gente aprende em engenharia de software é que não existe bala de prata. O Fred Brooks escreveu isso em 1986, em [No Silver Bullet](https://en.wikipedia.org/wiki/No_Silver_Bullet), e continua valendo: nenhuma ferramenta, sozinha, resolve o problema de construir software.

Eu concordo e acrescento o contrário: se não existe bala de prata, muito menos existe bala de merda. Descartar o que alguém alcança só porque a ferramenta dela não é a sua é o mesmo erro, com o sinal trocado. É subestimar resultado, técnico ou não, por causa do caminho que a pessoa escolheu.

O dev da história cometeu os dois erros de uma vez. Tratou o próprio editor como bala de prata e o setup da outra pessoa como bala de merda.

## Não cheguei aqui por preguiça

Eu uso o Claude pra praticamente tudo. Mas não foi porque eu tive preguiça de abrir um editor. Talvez um pouco, confesso.

Eu acompanho IA aplicada a código desde quando a coisa mais absurda que ela fazia era completar uma linha, e isso já parecia bruxaria. Fui passando por cada fase, do autocomplete ao chat no navegador, do agente no repositório a um time de agentes, e contei esse caminho em [Do autocomplete à orquestração](../do-autocomplete-a-orquestracao/). O que eu aprendi nesse percurso é que o ganho real não vem da ferramenta crua. Vem de adaptar ela ao seu fluxo, de trabalho e até de organização pessoal, até ela parecer feita sob medida.

Hoje meu ambiente de engenharia com IA tem quatro peças que se completam:

- **Contexto.** Centenas de notas de memória, cada uma com uma decisão e o motivo dela, mais um dossiê dos meus projetos. Toda sessão começa sabendo onde está pisando: qual branch publica em produção, qual rede bloqueia o banco, qual erro já cometemos.
- **Processo.** Eu não peço código, eu passo uma tarefa. Agentes levantam o terreno em paralelo, outro tenta derrubar o plano, outro implementa, revisores por tecnologia apontam arquivo e linha, e um último testa no app de verdade. O que chega em mim já passou por várias camadas de crítica.
- **Travas.** Ficam no sistema, não no prompt. Push na branch principal, deploy de produção e comando destrutivo no banco param antes de executar e só seguem com autorização explícita. Todo fim de turno roda checagem de tipos, e se quebrou, o agente conserta antes de me devolver.
- **Sustentação.** Modelo barato pra investigar, modelo caro só pra sintetizar e verificar. Gate local em vez de CI paga. E backup do contexto inteiro, três vezes por dia, pra que o agente volte sabendo o que sabe mesmo se a máquina morrer.

Com isso eu falo do jeito mais natural possível e tenho um time de agentes que conhece meus projetos, minha stack e minhas preferências, cooperando pra entregar o que eu quero. Como eu acelero sem perder o controle, contei em [Velocidade com freio](../velocidade-com-freio/).

## Quem lê o código, então?

Aqui está a ironia da história. O dev achava que quem usa "só um Claude" não sabe o que está acontecendo no código. No meu fluxo, o código é lido mais vezes do que quando eu programava sozinho. Só que quem lê linha por linha são revisores com papéis diferentes, e nenhum deles tem o direito de dizer "isso já é tratado em outro lugar" sem mostrar onde.

Já tive PR devolvida porque uma premissa nunca tinha sido conferida no código. A conclusão não foi "volta pro editor". Foi colocar a verificação no processo, pra não depender de eu lembrar de olhar. Saber o que você está fazendo nunca foi sobre qual janela está aberta na tela. É sobre o que acontece entre a ideia e a produção, e quem confere cada passo.

## Ainda dá tempo

Eu te pergunto o que eu me pergunto: se eu tivesse ficado só no VS Code e no autocomplete, eu teria a produtividade que tenho hoje tocando três produtos ao mesmo tempo? Eu sei a minha resposta.

Isso aqui é mais reflexão do que verdade absoluta. Tem gente muito boa trabalhando do jeito clássico, e tem gente usando IA muito mal. Mas se você acha que a sua forma de trabalhar, meio legada, já basta pra te diferenciar, e usa isso pra rir do setup dos outros, talvez esteja sendo um pouco inocente.

A boa notícia é que ainda dá tempo. Essa massagem no ego pode servir pra alguma coisa: abrir os olhos e se modernizar antes que o seu padrão-ouro vire a próxima linha daquela lista.
