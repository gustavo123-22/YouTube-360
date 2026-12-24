// HOST-ONLY XTL compatibility shim for syntax checks on a normal computer.
// This is NOT Microsoft's Xbox 360 xtl.h and cannot compile or link an XEX.
// Xbox builds must define _XBOX and use the genuine header supplied by the
// installed Xbox 360 SDK (do not copy this file over the SDK header).
#pragma once

#include <chrono>
#include <thread>

inline void Sleep(unsigned long milliseconds)
{
    std::this_thread::sleep_for(std::chrono::milliseconds(milliseconds));
}
