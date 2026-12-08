# Modo editor

Edita os textos do site direto na página e grava no `index.html` deste Mac. Só funciona aqui: o servidor escuta em `127.0.0.1` e exige um token que só existe neste disco.

## Como usar

- **Site público:** abra uma vez `http://127.0.0.1:4321/__editor/enable` digitando na barra do navegador. Ele redireciona para `https://taleszin.github.io/portfolio/` com o token, e a página guarda o token. Depois disso basta abrir o site normalmente.
- **Local:** abra `http://localhost:4321/`. O modo editor já liga sozinho.
- Clique num texto e edite. O texto é salvo ao sair do campo, com Enter ou com Cmd+S. Esc desfaz.
- **Publicar** faz o commit só do `index.html` na `main` ("Texto: ajustes pelo modo editor") e dá push. O GitHub Pages atualiza em 1 ou 2 minutos. Até lá o site público continua mostrando o texto antigo.
- **Sair** desliga o modo editor neste navegador.
- O modo editor só funciona em português. Se a página estiver em inglês, ela recarrega em PT.

## Peças

- `scripts/editor-server.mjs`: servidor Node sem dependências, na porta 4321 (`EDITOR_PORT`). Também serve o repo como site estático. A raiz pode ser trocada com `PORTFOLIO_ROOT`. Rotas: `/__editor/ping`, `source`, `save` `{old,new}`, `publish` e `enable`.
- `assets/editor.js`: interface de edição. Ela é carregada do servidor local pelo trecho no início do `app.js`, e só para quem tem a chave `tales-editor` no localStorage.
- Token: `~/.config/portfolio-editor/token` (modo 600). Apague o arquivo e reinicie o serviço para trocar o token.
- launchd: `~/Library/LaunchAgents/com.tales.portfolio-editor.plist`. O log fica em `~/Library/Logs/portfolio-editor.log`.

```sh
launchctl kickstart -k gui/$(id -u)/com.tales.portfolio-editor   # reiniciar
launchctl bootout gui/$(id -u)/com.tales.portfolio-editor        # desligar
```

## Segurança

O servidor aceita só o Host `127.0.0.1` ou `localhost` (proteção contra DNS rebinding). Do navegador, só aceita as origens `taleszin.github.io` e localhost:4321; qualquer outra origem recebe 403. Sem token, a resposta é 401. O `save` recusa `<script`, `on*=` e `javascript:`. O token só é injetado no `index.html` aberto direto no navegador, nunca dentro de um iframe de outro site.
