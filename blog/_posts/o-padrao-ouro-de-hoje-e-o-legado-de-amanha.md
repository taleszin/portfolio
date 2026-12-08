---
title: "O padrão-ouro de hoje é o legado de amanhã"
slug: "o-padrao-ouro-de-hoje-e-o-legado-de-amanha"
description: "Toda ferramenta que já foi sinal de seriedade técnica virou, um dia, coisa do passado. Uma reflexão sobre setup, ego e o que de fato separa quem entrega de quem só tem opinião sobre o editor dos outros."
category: "IA"
tags: ["agentes de código", "claude code", "carreira", "engenharia de software", "opinião"]
order: 17
publishedAt: "2026-12-08"
---

Existe uma pergunta que aparece com alguma frequência em roda de desenvolvedor. Alguém conta que trabalha quase todo o tempo com um agente de IA, e logo vem, num tom de quem está um degrau acima: "mas você sabe o que está fazendo no nível do código?". Como se o editor aberto na tela fosse um atestado de competência.

Eu trabalho exatamente assim, então a pergunta me interessa. E acho que ela diz mais sobre quem pergunta do que sobre quem responde.

## Toda ferramenta já foi a certa

Deploy arrastando pasta por FTP. SVN. jQuery em tudo. Eclipse e NetBeans como "IDE de gente séria". Dreamweaver. Cada um desses foi, por um bom tempo, o jeito certo de trabalhar, e quem não usava parecia amador.

Quase todos sumiram num piscar de olhos. Alguns voltaram com outro nome, outros morreram de vez. Tecnologia é assim: o padrão-ouro de hoje é o legado de amanhã. Quem amarra a própria identidade técnica a uma ferramenta acaba defendendo a ferramenta, quando deveria estar defendendo o resultado.

O VS Code é ótimo, e eu usei por anos. Mas ele é um editor de texto. Tratar o hábito de abri-lo toda manhã como prova de profundidade técnica é confundir instrumento com competência.

## Construir virou commodity

A mudança é mais funda do que a troca de ferramenta. Hoje existem agentes que, com pouca instrução, constroem com boa confiabilidade e deixam o sistema manutenível. Saber escrever o código, sozinho, está deixando de ser o que separa quem entrega de quem não entrega.

O que passa a pesar é o resto: saber o que construir, cortar o escopo até o mínimo que gera valor, desenhar o processo que impede o erro de chegar em produção e, principalmente, fazer o produto chegar nas pessoas. Ninguém usa um sistema porque o código está bonito.

Por isso a pergunta útil nunca foi "você sabe o que está fazendo no código?". É "o que você entrega com isso, e como garante que funciona?".

## Nem bala de prata, nem bala de festim

Uma das primeiras coisas que a gente aprende em engenharia de software é que não existe bala de prata. O Fred Brooks escreveu isso em 1986, em [No Silver Bullet](https://en.wikipedia.org/wiki/No_Silver_Bullet), e continua valendo: nenhuma ferramenta, sozinha, resolve o problema de construir software.

Eu acrescento o contrário. Se não existe bala de prata, também não existe bala de festim, aquela que faz barulho e não acerta nada. Descartar o que alguém alcança só porque a ferramenta dela não é a sua é o mesmo erro de quem acredita em bala de prata, com o sinal trocado. É subestimar resultado, de gente técnica ou não, por causa do caminho que a pessoa escolheu.

Quem desdenha do setup alheio costuma cometer os dois erros de uma vez: trata o próprio jeito de trabalhar como bala de prata e o do outro como bala de festim.

## Não cheguei aqui por preguiça

Eu uso o Claude pra praticamente tudo, e não foi por preguiça de abrir um editor. Talvez um pouco, confesso.

Acompanho IA aplicada a código desde quando a coisa mais impressionante que ela fazia era completar uma linha, e isso já parecia bruxaria. Passei por cada fase, do autocomplete ao chat no navegador, do agente no repositório a um time de agentes, e contei esse caminho em [Do autocomplete à orquestração](../do-autocomplete-a-orquestracao/). O que aprendi nesse percurso é que o ganho não vem da ferramenta crua. Vem de adaptá-la ao próprio fluxo, de trabalho e até de organização pessoal, até ela parecer feita sob medida.

Hoje meu ambiente de engenharia com IA tem quatro peças que se completam:

- **Contexto.** Centenas de notas de memória, cada uma com uma decisão e o motivo dela, mais um dossiê dos meus projetos. Toda sessão começa sabendo onde está pisando: qual branch publica em produção, qual rede bloqueia o banco, qual erro já cometemos.
- **Processo.** Eu não peço código, eu passo uma tarefa. Agentes levantam o terreno em paralelo, outro tenta derrubar o plano, outro implementa, revisores por tecnologia apontam arquivo e linha, e um último testa no app de verdade. O que chega em mim já passou por várias camadas de crítica.
- **Travas.** Ficam no sistema, não no prompt. Push na branch principal, deploy de produção e comando destrutivo no banco param antes de executar e só seguem com autorização explícita. Todo fim de turno roda checagem de tipos, e se algo quebrou, o agente conserta antes de me devolver.
- **Sustentação.** Modelo barato pra investigar, modelo caro só pra sintetizar e verificar. Gate local em vez de CI paga. E backup do contexto inteiro, três vezes por dia, pra que o agente volte sabendo o que sabe mesmo se a máquina morrer.

Com isso eu falo do jeito mais natural possível e tenho um time de agentes que conhece meus projetos, minha stack e minhas preferências, cooperando pra entregar o que eu quero. Como eu acelero sem perder o controle, contei em [Velocidade com freio](../velocidade-com-freio/).

## Quem lê o código, então?

A pergunta do começo parte da ideia de que, sem editor, ninguém olha o código. No meu fluxo acontece o contrário: o código é lido mais vezes do que quando eu programava sozinho. Só que quem lê linha por linha são revisores com papéis diferentes, e nenhum deles pode dizer "isso já é tratado em outro lugar" sem mostrar onde.

Já tive PR devolvida porque uma premissa nunca tinha sido conferida no código. A conclusão não foi voltar pro editor. Foi colocar a verificação no processo, pra não depender de eu lembrar de olhar. Saber o que você está fazendo nunca foi sobre qual janela está aberta. É sobre o que acontece entre a ideia e a produção, e quem confere cada passo.

## De que lado da frase

Faço a mim mesmo a pergunta que deixo aqui: se eu tivesse ficado no editor e no autocomplete, teria a produtividade que tenho hoje tocando três produtos ao mesmo tempo? Eu sei a minha resposta.

Isto é mais reflexão do que verdade absoluta. Tem gente excelente trabalhando do jeito clássico, e tem gente usando IA muito mal. Mas quando a ferramenta que a gente usa vira motivo de orgulho, e o orgulho vira régua pra medir os outros, vale desconfiar. Esse incômodo pode ser um bom alerta, desde que sirva pra abrir os olhos e não pra fechar a conversa.

O padrão-ouro de hoje é o legado de amanhã. A escolha é de que lado dessa frase você quer estar quando o amanhã chegar.
