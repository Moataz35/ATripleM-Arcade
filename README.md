# ATripleM Arcade

A desktop collection of multiplayer board games built with **C++20** and a modern **HTML/CSS/JS** front-end, rendered through the [webview](https://github.com/webview/webview) library.

The native layer owns the game rules and the browser layer owns the UI, giving you a single lightweight executable with a polished, game-like interface.

## Games

| Game | Board | Win condition |
|------|-------|---------------|
| **Classic XO** | 3×3 | Align 3 matching marks in a row, column, or diagonal. |
| **4×4 Moving XO** | 4×4 | Slide your pieces one cell orthogonally to align 3. |
| **Misère XO** | 3×3 | Inverse rules — completing 3-in-a-row *loses*. |
| **Obstacles XO** | 6×6 | Align 4 while 2 random cells lock into obstacles every round. |
| **Memory XO** | 3×3 | Placed marks stay hidden as `?` tiles until the match ends. |

Every game supports two players with configurable names and **Human** or **Bot** opponents from the start screen, plus a per-match reset and full board highlighting of winning/losing lines.

## Features

- Dark, arcade-style single-page UI with a game hub, in-game HUD, and result modal.
- Generic, reusable board-game framework (`lib/BoardGame_Framework.h`) shared by all games.
- Backend-driven rules with JSON request/response messaging between C++ and JavaScript.
- Flexible `Move` model that supports both placement games and piece-sliding games.
- Built-in `RandomPlayer` bot plus win/draw detection and move validation.
- Cross-platform window via WebView2 (Windows), WebKit (macOS), and WebKitGTK (Linux).

## Architecture

```
┌─────────────────────────────┐
│  HTML / CSS / JS frontend    │   app/  and per-game  frontend/
│  (index.html, script.js)     │
└───────────────┬─────────────┘
                │  JSON over webview bindings
┌───────────────▼─────────────┐
│  GUI abstraction (GUI.h)     │   game/
│  Connect / changeHtmlFile    │
└───────────────┬─────────────┘
                │
┌───────────────▼─────────────┐
│  Game / GuiGame / ConsoleGame│   game/
└───────────────┬─────────────┘
                │
┌───────────────▼─────────────┐
│  BoardGame_Framework (bgf)   │   lib/
│  Board · Player · Engine · UI│
└───────────────┬─────────────┘
                │
┌───────────────▼─────────────┐
│  Game backends               │   xo/  obstacles_xo/  memory_game/
│  (rules + bot logic)         │   Misere/  Tic-Tac/
└─────────────────────────────┘
```

### Project structure

```
ATripleM-Arcade/
├── main.cpp                 # Program entry point
├── CMakeLists.txt           # Build configuration
├── app/                     # Application shell (MainApp + launcher UI)
├── frontend/                # Main multi-game UI used at runtime
├── game/                    # GUI wrapper and game base classes
│   ├── GUI.h                # webview wrapper + JS bindings
│   ├── Game.h               # Base game interface
│   ├── GuiGame.h            # GUI-driven game implementation
│   └── ConsoleGame.h        # Terminal game implementation
├── lib/
│   ├── BoardGame_Framework.h# Generic Board / Player / Engine / UI
│   ├── json.h               # Minimal JSON parser/stringifier
│   └── webview.h            # Embedded browser
├── xo/                      # Classic XO (backend + frontend)
├── obstacles_xo/            # Obstacles XO (backend + frontend)
├── memory_game/             # Memory XO (backend + frontend)
├── Misere/                  # Misère XO (backend + frontend)
└── Tic-Tac/                 # 4×4 Moving XO (backend + frontend)
```

Each game folder keeps its C++ rules in `backend/` and its UI in `frontend/`, so games can be added or removed independently.

## Requirements

- **CMake 3.15+**
- A **C++20** compiler (MinGW-w64 / GCC / Clang / MSVC)
- Platform webview dependencies:
  - **Windows** — [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) (the WebView2 loader headers/libs ship in `lib/`)
  - **macOS** — Xcode command-line tools (Cocoa + WebKit)
  - **Linux** — GTK3 and WebKitGTK (`webkit2gtk-4.0` or `4.1`)

## Build

### Windows (MinGW)

```bash
cmake -B build -G "MinGW Makefiles"
cmake --build build
```

### macOS / Linux

```bash
cmake -B build
cmake --build build
```

The executable is produced at `build/BoardGames.exe` (Windows) or `build/BoardGames` (macOS/Linux).

> The program resolves its HTML assets relative to the source directory recorded at compile time, so **run it from the repository root** (or use the provided VS Code launch configuration).

### VS Code

The repository includes ready-made tasks:

- **CMake Build** — configures and builds the project (default build task).
- **Build and Run BoardGames** — builds and launches the app under `gdb`.

## Running

```bash
./build/BoardGames
```

Pick a game from the hub, set player names and Human/Bot types, then press **Start**.

## Adding a new game

1. Create `your_game/backend/` with a `Board` subclass implementing the rules
   (`update_board`, `is_win`, `is_draw`, optional `get_valid_moves`).
2. Add a front-end under `your_game/frontend/` (`index.html`, `script.js`, `style.css`).
3. Register the game's HTML path in `gameFilePaths` and add a `GuiGame` subclass in `game/EndGame.h`.
4. Add the backend source file to `CMakeLists.txt`.

Because the framework is generic over the cell type `T`, the same base classes also support non-`char` board games.

## License

No license file is included in this repository. Please contact the maintainers before reuse.
