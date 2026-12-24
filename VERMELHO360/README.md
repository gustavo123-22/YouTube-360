# VERMELHO360 — versão 0.2

Aplicativo independente de vídeo para Xbox 360 RGH/JTAG, com interface TV e integração de conta Google pelo fluxo oficial OAuth para TVs e dispositivos com entrada limitada.

## Recursos implementados
- Identidade visual e logotipo enviados pelo usuário.
- Interface TV com menu lateral e navegação.
- Autorização real Google/YouTube por código de dispositivo (sem digitar senha no console).
- Carregamento da identidade do canal autorizado (`channels.list mine=true`).
- Inscrições (`subscriptions.list mine=true`).
- Playlists próprias (`playlists.list mine=true`).
- Vídeos curtidos, quando disponibilizados à conta pela API (`playlistItems.list` com playlist `LL`).
- Atualização de access token em memória usando refresh token.
- Logout e sessão de backend em memória.
- Indicação explícita das limitações da API.

## Limitações importantes
- O histórico privado de visualização não é disponibilizado pelo YouTube Data API v3. A interface explica essa limitação e não tenta ler cookies ou raspar a conta.
- A playlist "Assistir mais tarde" não é exposta de forma geral pela API pública; ela não é simulada.
- Os recursos são de leitura. Upload, likes, comentários e alterações de conta não estão implementados nesta versão.
- A conta e tokens ficam apenas na memória do processo Node; reiniciar o servidor encerra a sessão e exige nova autorização. Não há armazenamento persistente de tokens.
- A interface web é um protótipo navegável; não é um XEX e não contém um player nativo Xbox 360.
- O acesso a vídeos e recursos depende das permissões, elegibilidade, cotas e políticas do Google/YouTube.

## Configuração da conta Google
1. No [Google Cloud Console](https://console.cloud.google.com/), crie um projeto e habilite **YouTube Data API v3**.
2. Na área de credenciais, crie um OAuth Client do tipo **TVs and Limited Input devices**.
3. Configure a tela de consentimento OAuth e os usuários de teste, se o projeto estiver em modo de teste.
4. Copie o Client ID para a variável `GOOGLE_CLIENT_ID` no ambiente do servidor (ou preencha `web/config.js` apenas para exibição/configuração; o backend usa a variável de ambiente).
5. Execute com Node.js 20 ou superior:
   ```bash
   npm start
   ```
6. Abra o endereço do servidor. Selecione **Conectar Google**, gere o código e autorize em outro dispositivo na página indicada.

O fluxo de TV/dispositivo limitado usa os escopos `youtube.readonly`, `openid`, `email` e `profile`. A senha Google nunca é solicitada pelo VERMELHO360.

## Testar no GitHub Codespaces
- Envie o repositório ao GitHub.
- Abra Codespaces, configure `GOOGLE_CLIENT_ID` em Secrets/Environment.
- Execute `npm start`.
- Abra a porta 3000 pelo painel Ports. Use HTTPS do Codespaces para o fluxo de autorização.

## Xbox 360
`xbox360/src/main.cpp` continua sendo um ponto de entrada nativo experimental. A interface web/backend não é automaticamente executável no Xbox 360. Para um XEX, ainda é necessário integrar a UI e a camada de rede nativas, implementar armazenamento seguro adequado ao console, integrar decodificação de vídeo e compilar em ambiente Xbox 360 compatível.

## Referências técnicas
- [Google OAuth para TVs e dispositivos com entrada limitada](https://developers.google.com/identity/protocols/oauth2/limited-input-device)
- [YouTube Data API — autorização](https://developers.google.com/youtube/data/guides/authentication)
- [YouTube Data API — subscriptions.list](https://developers.google.com/youtube/data/reference/rest/v3/subscriptions/list)
- [Tube360](https://github.com/revive360/tube360) e [NewTube](https://github.com/sebbz360/NewTube) foram consultados como referências de produto. Este repositório não redistribui seus arquivos-fonte; respeite as respectivas licenças.

## CI
GitHub Actions valida a presença dos arquivos principais. A compilação XEX ainda não está configurada.


## Nota sobre `xtl.h` e `main.cpp`
`xbox360/src/main.cpp` contém o loop inicial da aplicação e pontos de integração para gráficos, controle, rede e áudio. O arquivo `xbox360/include/xtl.h` é **somente um shim de compatibilidade para validar a sintaxe em computadores comuns**. Ele não é o header oficial da Microsoft e não substitui o SDK. Para compilar um XEX, defina `_XBOX` e use o `xtl.h` genuíno fornecido pelo ambiente Xbox 360 autorizado.
