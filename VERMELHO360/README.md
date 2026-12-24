# VERMELHO360

Projeto independente de interface de vídeo para Xbox 360 RGH/JTAG e navegador de desenvolvimento.

> **Estado:** protótipo funcional de interface + base nativa experimental. Este ZIP não contém `default.xex` nem afirma ter login oficial do YouTube, upload real ou acesso garantido aos serviços do Google.

## O que já existe
- Interface web responsiva inspirada em aplicativos de TV: menu lateral, início, explorar, inscrições, biblioteca e pesquisa.
- Identidade visual VERMELHO360 com a logomarca fornecida.
- Modal HTML5 demonstrativo; a origem de mídia e a reprodução ainda não estão implementadas.
- Cartões de demonstração e navegação por controle/teclado.
- Tela de conta demonstrativa (não autentica em Google/YouTube).
- Esqueleto C++ para iniciar um aplicativo nativo Xbox 360.
- Workflow de CI que valida os arquivos do protótipo.

## Estrutura
```text
VERMELHO360/
├── assets/vermelho360-logo.png
├── web/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── server/                 # OAuth Google + YouTube Data API v3
│   ├── package.json
│   ├── server.js
│   ├── .env.example
│   └── SECURITY.md
├── xbox360/
│   └── src/main.cpp
├── .github/workflows/ci.yml
├── LICENSE
└── README.md
```

## Testar no celular
Abra `web/index.html` no navegador ou publique a pasta `web/` como GitHub Pages.

## Xbox 360
O diretório `xbox360/` é apenas uma base inicial. Para gerar um XEX é necessário configurar um ambiente Xbox 360 compatível e suas dependências de desenvolvimento. O workflow público deste repositório **não** inventa nem baixa XDK/XSDK proprietário. Não existe compilação XEX automática pronta neste primeiro pacote.

O `main.cpp` é um ponto de partida nativo; a interface HTML não roda automaticamente no dashboard Xbox 360. A integração do frontend com uma UI nativa e um backend ainda precisa ser implementada e testada em console real.

## Conta Google/YouTube (OAuth real preparado)
A versão 2 inclui backend Express com fluxo OAuth 2.0 Authorization Code, validação de `state`, escopo `youtube.readonly`, sessão e endpoints para:
- Perfil/canal (`channels.list` com `mine=true`)
- Inscrições (`subscriptions.list` com `mine=true`)
- Playlists próprias (`playlists.list` com `mine=true`)
- Itens de playlist (`playlistItems.list`)

### Configuração
1. Crie um projeto no Google Cloud e ative YouTube Data API v3.
2. Configure a tela de consentimento OAuth e crie um cliente OAuth do tipo Web application.
3. Adicione `http://localhost:3000/auth/google/callback` como URI de redirecionamento autorizado para teste local.
4. Copie `server/.env.example` para `server/.env` e preencha as credenciais. Nunca publique `.env`.
5. No terminal: `cd server && npm install && npm start`.
6. Abra `http://localhost:3000` e escolha **Conectar YouTube**.

O login só funcionará depois de configurar credenciais OAuth válidas, ativar a API e configurar os domínios/URIs autorizados. Em produção, use HTTPS e um session store persistente; o MemoryStore padrão é somente para desenvolvimento.

### Limites da API
A API oficial não fornece acesso geral ao histórico privado de exibição nem garante acesso à playlist especial "Assistir mais tarde". O pacote não simula esses dados. Comentários, likes e upload também não estão implementados nesta versão; exigem escopos adicionais e telas/rotas próprias.

## Referências e atribuição
Este projeto foi escrito de forma independente. Usa ideias gerais de navegação de apps de TV e player de vídeo, sem copiar arquivos-fonte, marcas, contas, credenciais ou serviços privados de outros projetos.
- Tube360: https://github.com/revive360/tube360
- NewTube: https://github.com/sebbz360/NewTube

Verifique as licenças dos projetos de referência antes de reutilizar qualquer arquivo deles. O Tube360 atual declara PolyForm Strict 1.0.0, com restrições a modificações e redistribuição.

## Próximas etapas técnicas
1. Definir a arquitetura nativa (renderização, rede, áudio e decodificação).
2. Integrar um backend próprio e autenticação autorizada.
3. Implementar catálogo e APIs de conteúdo permitidas.
4. Integrar um player nativo compatível com codecs suportados no Xbox 360.
5. Configurar compilação no ambiente Xbox 360 e testar em hardware real.
