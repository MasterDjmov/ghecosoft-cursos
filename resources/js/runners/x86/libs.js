// Qué ofrece cada biblioteca del Linux y del Windows de mentira (D139, fase 6): los nombres que un programa puede
// importar. Lo que hace cada función está en libc.js, linux.js, windows.js y ventanas.js.

const words = (t) => t.trim().split(/\s+/);

// La biblioteca de C, igual en los dos sistemas.
const C_COMMON = words(`
    printf sprintf scanf sscanf puts putchar getchar fopen fclose fgets fputs fputc fgetc fprintf fscanf fflush fread fwrite
    remove rename feof perror exit abort malloc calloc realloc free strlen strcpy strncpy strcat strncat strcmp strncmp strchr strrchr
    strstr strcspn strspn strtok memcpy memmove memset memcmp atoi atol strtol strtoul toupper tolower isdigit isalpha
    isspace isupper islower isalnum abs labs qsort bsearch rand srand time clock getenv system`);
export const LIBC = new Set([...C_COMMON, ...words(`
    snprintf __printf_chk __sprintf_chk __libc_start_main strdup strnlen strcasecmp strtoll atoll memmem stdin stdout stderr environ
    dlopen dlsym dlclose dlerror dladdr dl_iterate_phdr
    open close read write lseek pread pwrite pipe dup dup2 fdopen fileno isatty getpid getppid fork execv execvp waitpid
    _exit kill ptrace prctl mprotect mmap munmap sleep usleep poll __errno_location strerror getrandom memfd_create gettid`)]);
export const MSVCRT = new Set([...C_COMMON, ...words(`
    _snprintf _strdup _stricmp _strnicmp _strlwr _strupr _atoi64 _strtoi64 _exit _cexit __getmainargs __iob_func
    _errno _fileno _isatty _getpid _getch _kbhit _putch _sleep`)]);
export const X11 = new Set(words(`
    XOpenDisplay XCloseDisplay XDefaultScreen XRootWindow XDefaultRootWindow XBlackPixel XWhitePixel XConnectionNumber
    XCreateSimpleWindow XDestroyWindow XMapWindow XUnmapWindow XStoreName XSelectInput XInternAtom XSetWMProtocols
    XNextEvent XPending XSendEvent XLookupString XCreateGC XFreeGC XSetForeground XSetBackground XClearWindow
    XClearArea XFlush XSync XDrawString XDrawLine XDrawRectangle XFillRectangle XDrawArc XFillArc XDrawPoint
    XMoveWindow XResizeWindow XSetLineAttributes`));
export const GDI32 = new Set(words(`
    GetStockObject CreateSolidBrush CreatePen SelectObject DeleteObject SetBkMode SetBkColor SetTextColor TextOutA
    MoveToEx LineTo Rectangle Ellipse SetPixel GetPixel Polygon`));

// SDL2, igual en los dos sistemas (sdl2.js).
export const SDL2_NAMES = new Set(words(`
    SDL_SetMainReady SDL_Init SDL_Quit SDL_GetError SDL_ClearError SDL_CreateWindow SDL_DestroyWindow SDL_ShowWindow
    SDL_HideWindow SDL_SetWindowTitle SDL_GetWindowTitle SDL_GetWindowSize SDL_CreateRenderer SDL_DestroyRenderer SDL_SetRenderDrawColor
    SDL_RenderClear SDL_RenderFillRect SDL_RenderDrawRect SDL_RenderDrawLine SDL_RenderDrawPoint SDL_RenderPresent
    SDL_PollEvent SDL_WaitEvent SDL_PumpEvents SDL_GetKeyboardState SDL_GetMouseState SDL_Delay SDL_GetTicks
    SDL_GetTicks64 SDL_HasIntersection`));

/** -lX11, -lm, -ldl…: las bibliotecas del sistema que conoce el enlazador. */
export const SYSTEM_LIBS = {
    c: { name: 'c', soname: 'libc.so.6', has: (n) => LIBC.has(n) },
    X11: { name: 'X11', soname: 'libX11.so.6', has: (n) => X11.has(n) },
    SDL2: { name: 'SDL2', soname: 'libSDL2-2.0.so.0', has: (n) => SDL2_NAMES.has(n) },
    dl: { name: 'dl', soname: 'libdl.so.2', has: () => false },
    m: { name: 'm', soname: 'libm.so.6', has: () => false },
};
