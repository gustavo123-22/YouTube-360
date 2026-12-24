// VERMELHO360 — Xbox 360 native application entry point.
//
// Xbox 360 build:
//   Define _XBOX and compile with the official Xbox 360 SDK toolchain.
//   The SDK's real <xtl.h> must be available in the compiler include paths.
//
// Host-only validation:
//   Without _XBOX this uses the local compatibility shim in ../include.
//   The shim is NOT an Xbox SDK replacement and must never be used to build an XEX.

#if defined(_XBOX)
    #include <xtl.h>
#else
    #include "../include/xtl.h"
#endif

#include <cstdio>

namespace
{
    void InitializeApplication()
    {
        // TODO: initialize graphics, controller input, networking and audio.
        // Keep platform-specific initialization behind _XBOX.
    }

    void UpdateApplication()
    {
        // TODO: process controller input and update the application state.
    }

    void RenderApplication()
    {
        // TODO: render the VERMELHO360 dashboard and video UI.
    }

    void ShutdownApplication()
    {
        // TODO: release graphics, audio and network resources.
    }
}

int main()
{
    InitializeApplication();

    bool running = true;
    while (running)
    {
        UpdateApplication();
        RenderApplication();

        // Temporary pacing only. Replace with the Xbox 360 frame scheduler.
        Sleep(16);
    }

    ShutdownApplication();
    return 0;
}
