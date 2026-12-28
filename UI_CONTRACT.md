# Frontend UI Contract — Board Game Arcade

Follow this contract strictly when generating frontends for our games.

---

## 1. Strict Backend & File Guardrails (NON-NEGOTIABLE)

- **DO NOT touch `backend/` or any C++/build/core files.** Never edit, delete, rename, refactor, or add files inside `<game>/backend/` or anywhere outside `<game>/frontend/`.
- **Only edit `<game>/frontend/`:** `index.html`, `style.css`, and `script.js`.
- **Keep `script.js` lightweight and focused on UI/flow.** C++ handles all core game rules, validation, scoring, and win/draw logic. Do **not** re-implement game rules or build giant frameworks in JS.
- **Add small flow extras only when needed.** Your JS blueprint below is the starting pattern, not a strict bottleneck—if a game's flow needs extra UI updates (such as displaying scores, current player/letter, turn updates, or handling extra response fields), add only small, clean helpers needed for that flow.
- **Do not modify C++ for missing fields.** If something is unclear, stop and ask.

---

## 2. JavaScript Blueprint (Starting Pattern, Extendable for Flow)

Use this structure as the core blueprint for `script.js`, extending it lightly only when a game's flow requires extra UI/state handling:

```javascript
const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const restartBtn = document.querySelector('#restart-btn');
const returnBtn = document.querySelector('#return-btn');

async function boardClickHandler(event) {
    const child = event.target;
    const parent = event.target.parentElement;

    const row = parent.dataset.row;
    const col = child.dataset.col;

    let moveResponse = await cppPlayerMove(Number(row), Number(col));

    if (moveResponse.goodRequest == false) {
        return;
    }

    updateBoard(moveResponse.gameBoard);

    updateState(moveResponse.gameStatus, moveResponse.winner, moveResponse);
}

board.addEventListener('click', boardClickHandler);

function updateBoard(newBoard) {
    for (let i = 0; i < newBoard.length; i++) {
        for (let j = 0; j < newBoard[0].length; j++) {
            const cell = document.querySelector(
                `div[data-row='${i}'] > div[data-col='${j}']`
            );

            cell.innerText = newBoard[i][j];
        }
    }
}

function updateState(stateString, winner, moveResponse) {
    if (stateString === 'IN PROGRESS') {
        const player = moveResponse && moveResponse.currentPlayer;
        const symbol = moveResponse && moveResponse.currentSymbol && moveResponse.currentSymbol.trim();
        if (player) {
            statusMessage.innerText = symbol ? `${player}'s Turn (${symbol})` : `${player}'s Turn`;
        }
        return;
    }

    if (stateString === 'WIN' || stateString === 'LOSE') {
        statusMessage.innerText = winner ? `${winner} Wins!` : 'Win';
    }
    else if (stateString === 'DRAW') {
        statusMessage.innerText = 'Draw';
    }

    board.removeEventListener('click', boardClickHandler);
}

async function restartGameHandler() {
    if (typeof cppRestartGame === 'function') {
        const res = await cppRestartGame();
        if (res && res.goodRequest === false) {
            return;
        }
    }

    document.querySelectorAll('.cell').forEach((cell) => {
        cell.innerText = '';
    });

    statusMessage.innerText = 'Game In Progress!';
    board.removeEventListener('click', boardClickHandler);
    board.addEventListener('click', boardClickHandler);
}

restartBtn.addEventListener('click', restartGameHandler);

async function returnMenuHandler() {
    if (typeof cppChangeFile === 'function') {
        await cppChangeFile('app/index.html');
        return;
    }

    window.location.href = '../../app/index.html';
}

returnBtn.addEventListener('click', returnMenuHandler);
```

---

## 3. Visual Style & Layout Rules

Every game frontend must follow the dark-card visual style shown in the reference design while adapting the board geometry to fit that game's rules.

### 3.1 Outer Backdrop & Centered Card

- Use a deep dark backdrop (around `#0d1218` to `#171717`).
- Center the game UI inside a rounded dark card (`#1b222c` to `#222a36`).
- The card should have:
  - `border-radius: 14px–18px`.
  - A subtle border and shadow.
  - Comfortable outer and inner padding.
- Keep the overall composition balanced and visually centered.

### 3.2 Header & Rule Subtitle

- Place a bold, high-contrast white game title centered at the top of the card.
- Directly below it, add a concise 1–2 line muted-gray summary explaining the game's objective or winning condition.
- Maintain clear visual hierarchy between the title, subtitle, status banner, and board.

### 3.3 Status Banner (`#status`)

- Place a full-width, rounded dark status bar above the board.
- Use a background shade between `#10151d` and `#161b22`.
- Apply `border-radius: 8px–10px`.
- Center the status text vertically and horizontally.
- Display the current game state, turn information, or active player when applicable.
- Use `"Game In Progress!"` or the appropriate backend-provided status during gameplay.
- Display game-end results such as `"Win"`, `"Draw"`, or other backend-provided outcomes.
- Keep status text readable and visually distinct without overpowering the board.

### 3.4 Board (`.board`) & Cells

- Center the board inside the main card with even spacing.
- Use rounded tiles with `border-radius: 8px–12px`.
- Cell backgrounds should use muted slate/charcoal shades (`#2d3746` to `#3a4656`).
- Provide clean and consistent hover, active, and interaction states.
- Adapt the board geometry and cell arrangement to each game's actual rules. Examples include:
  - Standard 3×3 grids.
  - Diamond-shaped boards.
  - Rows and columns.
  - Custom or irregular board arrangements.
- Do not force every game into a standard grid if its rules require a different layout.
- Maintain the same dark-card aesthetic, typography, spacing, and rounded-tile appearance across all games, regardless of board geometry.

### 3.5 Action Buttons (`#restart-btn`, `#return-btn`)

- Place a full-width action row below `.board` inside the main card containing **Restart Game** (`#restart-btn`) and **Main Menu** (`#return-btn`).
- Match the dark-card slate palette (`border-radius: 8px–10px`, subtle border, and clean hover/active states).
- Clicking `#restart-btn` must call `cppRestartGame()`, clear the board cells (and any game-specific UI such as scores), reset `#status` to `"Game In Progress!"`, and re-attach `boardClickHandler` so play can resume after a finished game.
- Clicking `#return-btn` must call `cppChangeFile('app/index.html')` (with a `../../app/index.html` fallback) to return to the main menu.

### 3.6 Viewport & Scrollbars

- Design responsively for the available desktop WebView viewport.
- Ensure the entire game interface fits comfortably within the viewport whenever possible.
- Avoid unintended horizontal or vertical scrollbars.
- Use responsive sizing for the card, board, cells, typography, and spacing.
- Prevent oversized boards or fixed dimensions from causing overflow.
- Preserve board readability and usability across different viewport dimensions.

### 3.7 Visual Consistency

All games must share the same overall visual identity:

- Deep dark outer backdrop.
- Centered rounded dark card.
- White game title and muted subtitle.
- Full-width dark status banner.
- Slate-colored rounded board cells.
- Consistent spacing, typography, borders, and subtle shadows.

Only the board geometry and game-specific UI elements should vary according to the game's requirements. Avoid introducing unrelated visual themes or drastically different styling between games.

---

**Final Priority:** Backend integrity always comes first. The frontend must communicate with the existing C++ game logic, follow the lightweight JavaScript blueprint, and maintain the shared dark-card visual identity across all games.