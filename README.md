# ATripleM Arcade

<p align="center">
  <img src="app/logo.jpeg" alt="ATripleM Arcade Logo" width="190">
</p>

A desktop collection of multiplayer board games built with **C++20** and a modular **HTML/CSS/JS** front-end, rendered through the [webview](https://github.com/webview/webview) library.

The native layer provides the game framework and WebView shell, while a lightweight shared front-end runtime (`app/core.js` and `app/style.css`) powers both the main Game Board hub (`app/index.html`) and each game's standalone `frontend/` entry point.

## Games

| Game | Board | Win condition |
|------|-------|---------------|
| **Classic XO** | 3×3 | Align 3 matching marks in a row, column, or diagonal. |
| **4×4 Moving XO** | 4×4 | Slide your pieces one cell orthogonally to align 3 (draw at 100 moves). |
| **Misère XO** | 3×3 | Inverse rules — completing 3-in-a-row *loses*. |
| **Obstacles XO** | 6×6 | Align 4 while 2 random empty cells lock into obstacles every 2 moves. |
| **Memory XO** | 3×3 | Placed marks stay hidden as `?` tiles until the match ends. |
| **Pyramid XO** | 3×5 | Place marks on a 1-3-5 pyramid and align 3 along a row or diagonal. |
| **Word XO** | 3×3 | Place letters `A–Z` and form a valid 3-letter English word along a row, column, or diagonal. |
| **5×5 XO** | 5×5 | Fill 24 of 25 cells (leaving 1 empty); most 3-in-a-row sequences wins. |

Every game supports two players with configurable names and **Human** or **Bot** opponents, quick resets, **Back to Menu** navigation, and board highlighting of winning/losing lines.

## Features

- Dark, arcade-style Game Board hub (`app/index.html`) with live mini-previews, game switcher tabs, HUD, and result modal.
- Shared UI engine (`app/core.js`) and stylesheet (`app/style.css`) reused across the hub and all 8 standalone `<game>/frontend/` pages.
- Interactive **A–Z** keypad and physical keyboard support in **Word XO** (`xo_word`), plus live 3-in-a-row sequence scoring in **5×5 XO** (`xo55`).
- Generic, reusable C++ board-game framework (`lib/BoardGame_Framework.h`) shared by all backends.
- Cross-platform native window via WebView2 (Windows), WebKit (macOS), and WebKitGTK (Linux).

## Architecture

```
┌─────────────────────────────┐
│  HTML / CSS / JS frontend   │   app/  + per-game  <game>/frontend/
│  (core.js, style.css, UI)   │   Shared shell + game plugins
└──────────────┬──────────────┘
               │  JSON over webview bindings (optional)
┌──────────────▼──────────────┐
│  GUI abstraction (GUI.h)    │   game/
│  Connect / changeHtmlFile   │
└──────────────┬──────────────┘
               │
┌──────────────▼──────────────┐
│  Game / GuiGame / ConsoleGame│  game/
└──────────────┬──────────────┘
               │
┌──────────────▼──────────────┐
│  BoardGame_Framework (bgf)  │   lib/
│  Board · Player · Engine · UI│
└──────────────┬──────────────┘
               │
┌──────────────▼──────────────┐
│  Game backends              │   xo/  Tic-Tac/  Misere/  obstacles_xo/
│  (rules + bot logic)        │   memory_game/  Pyramid/  xo_word/  xo55/
└─────────────────────────────┘
```

### Project structure

```
ATripleM-Arcade/
├── main.cpp                 # Program entry point
├── CMakeLists.txt           # Build configuration
├── app/                     # Main Game Board hub + shared UI runtime
│   ├── MainApp.h            # Application shell
│   ├── index.html           # Game Board hub & single-page play view
│   ├── style.css            # Shared arcade theme & layout styles
│   ├── core.js              # Shared ArcadeCore runtime & standalone shell
│   ├── script.js            # Hub cards & tab switcher controller
│   └── logo.jpeg            # App logo
├── game/                    # GUI wrapper and game base classes
│   ├── GUI.h                # webview wrapper + JS bindings
│   ├── Game.h               # Base game interface
│   ├── GuiGame.h            # GUI-driven game implementation
│   ├── ConsoleGame.h        # Terminal game implementation
│   └── EndGame.h            # Game type & GUI game definitions
├── lib/
│   ├── BoardGame_Framework.h# Generic Board / Player / Engine / UI
│   ├── json.h               # Minimal JSON parser/stringifier
│   ├── webview.h            # Embedded browser
│   └── WebView2.h           # Windows WebView2 header
├── xo/                      # Classic XO (backend + frontend)
├── Tic-Tac/                 # 4×4 Moving XO (backend + frontend)
├── Misere/                  # Misère XO (backend + frontend)
├── obstacles_xo/            # Obstacles XO (backend + frontend)
├── memory_game/             # Memory XO (backend + frontend)
├── Pyramid/                 # Pyramid XO (backend + frontend)
├── xo_word/                 # Word XO (backend + frontend)
└── xo55/                    # 5×5 XO (backend + frontend)
```

Each game folder keeps its C++ rules in `backend/` and its UI in `frontend/` (`index.html`, `style.css`, `script.js`), registering with `ArcadeCore` so it runs both standalone and inside the main Game Board hub.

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

Or open `app/index.html` (or any `<game>/frontend/index.html`) directly in a browser. Pick a game from the hub, set player names and Human/Bot types, then press **Start**.

## Adding a new game

1. Create `your_game/backend/` with a `Board` subclass implementing the rules
   (`update_board`, `is_win`, `is_draw`, optional `get_valid_moves`).
2. Add a front-end under `your_game/frontend/` (`index.html`, `style.css`, `script.js`) that registers the game with `ArcadeCore.register({...})`.
3. Include `../your_game/frontend/script.js` (and any game-specific stylesheet) in `app/index.html` to add it to the Game Board hub.
4. Register the backend source file in `CMakeLists.txt` (and `game/EndGame.h` if using C++ bindings).

Because the framework is generic over the cell type `T`, the same base classes also support non-`char` board games.

## License

No license file is included in this repository. Please contact the maintainers before reuse.
