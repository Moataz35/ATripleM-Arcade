cmake_minimum_required(VERSION 3.15)
project(BoardGames CXX)

set(CMAKE_CXX_STANDARD 20)

include_directories(
    "lib/"
    "game/"
    "app/"
    "xo/backend/"
    "obstacles_xo/backend/"
    "memory_game/Backend/"
    "sus/backend/"
    "Infinity_xo/backend/"
    "connect4/backend/"
    "Diamond/backend/"
    "Misere/backend/"
    "xo55/backend/"
    "xo_word/backend/"
    "Tic-Tac/backend/"
    "Pyramid/backend/"
)

add_executable(
    BoardGames
    main.cpp
    "xo/backend/XO_Game.cpp"
    "obstacles_xo/backend/Obstacles_XO_Game.cpp"
    "memory_game/Backend/memory_game.cpp"
    "Misere/backend/misere.cpp"
    "Tic-Tac/backend/tic.cpp"
    "Pyramid/backend/Pyramid.cpp"
    "xo55/backend/XO55.cpp"
    "xo_word/backend/XOWord.cpp"
    "Diamond/backend/diamond.cpp"
    "Infinity_xo/backend/Infinity_XO_Game.cpp"
    "sus/backend/SUS_Game.cpp"
    "connect4/backend/connect4_Game.cpp"
    "Tic-Tac/backend/tic.cpp"
    "Pyramid/backend/Pyramid.cpp"
)

target_include_directories(BoardGames PRIVATE ${CMAKE_CURRENT_SOURCE_DIR})

if(MSVC)
    target_compile_options(BoardGames PRIVATE /FC)
endif()

# Platform-specific dependencies handling
if(WIN32)
    # Embed Windows executable icon resource
    enable_language(RC)
    if(MINGW)
        # Compile app.rc from source dir without forwarding -I paths to windres
        # (GNU windres invokes gcc -E via cmd.exe, which breaks on '&' in paths).
        set(APP_RC_OBJ "${CMAKE_CURRENT_BINARY_DIR}/app.rc.obj")
        add_custom_command(
            OUTPUT "${APP_RC_OBJ}"
            COMMAND "${CMAKE_RC_COMPILER}" -O coff -i app.rc -o "${APP_RC_OBJ}"
            DEPENDS "${CMAKE_CURRENT_SOURCE_DIR}/app.rc" "${CMAKE_CURRENT_SOURCE_DIR}/ATripleM_Arcade.ico"
            WORKING_DIRECTORY "${CMAKE_CURRENT_SOURCE_DIR}"
            COMMENT "Compiling Windows resource app.rc"
            VERBATIM
        )
        target_sources(BoardGames PRIVATE "${APP_RC_OBJ}")
    else()
        target_sources(BoardGames PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/app.rc")
    endif()

    # Windows uses WebView2 (Microsoft Edge). 
    # CMake handles subsystems, ensure you linkole32, shell32, etc., if needed.
    # WebView2 loader headers/libs are required by webview.h on Windows.
    target_compile_definitions(BoardGames PRIVATE UNICODE _UNICODE)
    if(MINGW)
        target_link_libraries(BoardGames PRIVATE version shlwapi)
    endif()
    target_link_libraries(BoardGames PRIVATE version)
    target_link_libraries(BoardGames PRIVATE shlwapi.lib)
elseif(APPLE)
    # macOS uses Cocoa and WebKit frameworks
    target_link_libraries(BoardGames PRIVATE 
        "-framework WebKit"
        "-framework Cocoa"
    )
elseif(UNIX)
    # Linux uses GTK3 and WebKitGTK
    find_package(PkgConfig REQUIRED)
    pkg_check_modules(GTK3 REQUIRED gtk+-3.0)
    pkg_check_modules(WEBKITGTK REQUIRED webkit2gtk-4.0) # or webkit2gtk-4.1

    target_include_directories(BoardGames PRIVATE 
        ${GTK3_INCLUDE_DIRS} 
        ${WEBKITGTK_INCLUDE_DIRS}
    )
    target_link_libraries(BoardGames PRIVATE 
        ${GTK3_LIBRARIES} 
        ${WEBKITGTK_LIBRARIES}
    )
endif()
