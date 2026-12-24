# YouTube Clone — preparação para Xbox 360 (XSDK)

## Integridade do original
A pasta `../` (raiz do repositório) contém o projeto Next.js/React enviado. Ela foi mantida sem alterações. Este diretório é uma adição separada para documentar e iniciar o trabalho de port nativo.

## Estado real
- O código original é uma aplicação web Next.js 15 + React 19.
- Ele **não é código nativo Xbox 360** e não pode ser convertido diretamente em XEX.
- Esta pasta ainda é apenas uma base de port: não contém um port funcional, bibliotecas do XDK, assets convertidos, serviços de backend compatíveis ou um XEX.
- O Xbox 360 XDK/XSDK é um ambiente separado e não pode ser redistribuído neste ZIP. Use uma instalação/licença legítima do SDK.

## Arquitetura sugerida
1. Manter o site original intacto na raiz.
2. Criar a interface nativa do Xbox 360 em `src/`, usando XUI/Direct3D/XDK conforme a versão instalada.
3. Implementar um backend HTTPS separado que exponha APIs próprias para catálogo, busca, canais e metadados.
4. Adaptar mídia para codecs, resolução, memória e APIs suportadas pelo console.
5. Compilar e gerar o `.xex` em ambiente com XDK autorizado. GitHub Actions/Codespaces não substituem o XDK.

## Teste do projeto web original
Na raiz do repositório:
```bash
npm ci
npm run build
```
Isso testa somente a aplicação web, não gera XEX.

## Próxima etapa nativa
Abra `src/main.cpp` no ambiente XDK e substitua o ponto de entrada de exemplo pela inicialização do app. Configure um projeto Xbox 360 no XDK e adicione os arquivos conforme o template oficial instalado. Não existe um comando universal de conversão ZIP/Next.js para XEX.
