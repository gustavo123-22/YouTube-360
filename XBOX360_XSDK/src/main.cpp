// Ponto de partida ilustrativo para o projeto nativo.
// Este arquivo NÃO é um aplicativo Xbox 360 completo e não gera XEX sozinho.
// Configure-o em um projeto Xbox 360 usando uma instalação legítima do XDK.

#if defined(_XBOX)
#include <xtl.h>

int main()
{
    // TODO: inicializar gráficos/entrada com as APIs da versão do XDK instalada.
    // TODO: criar a interface nativa e o fluxo de navegação com o controle.
    // TODO: conectar ao backend HTTPS e tratar erros/offline.
    // TODO: implementar reprodução de mídia usando formatos suportados pelo console.
    return 0;
}
#else
int main()
{
    // Permite validar a estrutura em compiladores C++ comuns.
    return 0;
}
#endif
