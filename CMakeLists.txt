cmake_minimum_required(VERSION 3.15)
project(BoardGames CXX)

set(CMAKE_CXX_STANDARD 20)

include_directories(
    "lib/"
    "xo/backend/"
    "obstacles_xo/backend/"
    "game/"
    "memory_game/backend/"
    "Misere/backend/"
    "Tic-Tac/"
    "Tic-Tac/backend/"
    "Pyramid/backend/"
    "app/"
)

add_executable(
    BoardGames
    main.cpp
    "xo/backend/XO_Game.cpp"
    "obstacles_xo/backend/Obstacles_XO_Game.cpp"
    "memory_game/backend/memory_game.cpp"
    "Misere/backend/misere.cpp"
    "Tic-Tac/backend/tic.cpp"
    "Pyramid/backend/Pyramid.cpp"
)

target_include_directories(BoardGames PRIVATE ${CMAKE_CURRENT_SOURCE_DIR})

# Platform-specific dependencies handling
if(WIN32)
    # Windows uses WebView2 (Microsoft Edge). 
    # CMake handles subsystems, ensure you linkole32, shell32, etc., if needed.
    # WebView2 loader headers/libs are required by webview.h on Windows.
    target_compile_definitions(BoardGames PRIVATE UNICODE _UNICODE)
    if(MINGW)
        target_link_libraries(BoardGames PRIVATE version shlwapi)
    endif()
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
