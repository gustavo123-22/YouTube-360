# Segurança e publicação

- Nunca publique `.env`, `GOOGLE_CLIENT_SECRET`, cookies, tokens ou credenciais no repositório.
- Use HTTPS em produção e defina `NODE_ENV=production`.
- O armazenamento de sessão padrão do Express (`MemoryStore`) é apenas para desenvolvimento/teste. Antes de publicar, configure um session store persistente e seguro.
- Para produção, armazene refresh tokens cifrados em banco de dados, associados ao usuário, com controles de acesso e exclusão.
- Configure política de privacidade, tela de consentimento OAuth, domínios autorizados e URIs de redirecionamento no Google Cloud.
- Solicite apenas `youtube.readonly` para os recursos de leitura deste pacote.
- Não peça nem armazene a senha Google. O usuário autentica diretamente na página do Google.
