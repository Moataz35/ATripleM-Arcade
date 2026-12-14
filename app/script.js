const pageTitle = document.getElementById("page-title");
const hubView = document.getElementById("hub-view");
const playView = document.getElementById("play-view");
const btnAllGames = document.getElementById("btn-all-games");
const btnReset = document.getElementById("btn-reset");

const gameCards = document.querySelectorAll(".game-card");
const tabButtons = document.querySelectorAll(".tab-btn");

const setupBar = document.getElementById("setup-bar");
const p1NameInput = document.getElementById("p1-name");
const p1TypeSelect = document.getElementById("p1-type");
const p2NameInput = document.getElementById("p2-name");
const p2TypeSelect = document.getElementById("p2-type");

const cardX = document.getElementById("card-x");
const cardO = document.getElementById("card-o");
const hudXName = document.getElementById("hud-x-name");
const hudXType = document.getElementById("hud-x-type");
const hudOName = document.getElementById("hud-o-name");
const hudOType = document.getElementById("hud-o-type");
const turnPill = document.getElementById("turn-pill");
const moveMeta = document.getElementById("move-meta");
const ruleBanner = document.getElementById("rule-banner");
const boardEl = document.getElementById("board");

const endModal = document.getElementById("end-modal");
const modalBadge = document.getElementById("modal-badge");
const modalTitle = document.getElementById("modal-title");
const modalSubtitle = document.getElementById("modal-subtitle");
const btnPlayAgain = document.getElementById("btn-play-again");
const btnModalHub = document.getElementById("btn-modal-hub");

const GAME_META = {
    xo: {
        title: "Classic XO",
        size: 3,
        maxMoves: 9,
        rule: "Align 3 matching marks horizontally, vertically, or diagonally to win.",
        danger: false
    },
    tic: {
        title: "4×4 Moving Tic-Tac-Toe",
        size: 4,
        maxMoves: 100,
        rule: "Step 1: Select one of your pieces. Step 2: Slide it 1 cell orthogonally to align 3 in a row.",
        danger: false
    },
    misere: {
        title: "Misère Tic-Tac-Toe",
        size: 3,
        maxMoves: 9,
        rule: "Warning: Completing 3 in a row LOSES the game! Force your opponent into a line.",
        danger: true
    },
    obstacles: {
        title: "Obstacles XO",
        size: 6,
        maxMoves: null,
        rule: "Align 4 in a row on the 6×6 board! Every 2 moves, 2 random empty cells become blocked obstacles.",
        danger: false
    },
    memory: {
        title: "Memory Game",
        size: 3,
        maxMoves: 9,
        rule: "Placed marks are hidden as '?' tiles immediately. Remember positions to align 3 in a row!",
        danger: false
    },
    pyramid: {
        title: "Pyramid Tic-Tac-Toe",
        size: 3,
        maxMoves: 9,
        rule: "Align 3 matching marks along any row or diagonal of the 1-3-5 pyramid.",
        danger: false
    }
};

const PYRAMID_WALL = "#";
const PYRAMID_LAYOUT = [[2], [1, 2, 3], [0, 1, 2, 3, 4]];
const PYRAMID_LINES = [
    [[0, 2], [1, 2], [2, 2]],
    [[0, 2], [1, 1], [2, 0]],
    [[0, 2], [1, 3], [2, 4]],
    [[1, 1], [1, 2], [1, 3]],
    [[2, 0], [2, 1], [2, 2]],
    [[2, 1], [2, 2], [2, 3]],
    [[2, 2], [2, 3], [2, 4]]
];

const state = {
    gameId: null,
    board: [],
    nMoves: 0,
    turnIndex: 0,
    status: "IN PROGRESS",
    selected: null,
    validTargets: [],
    highlightLine: [],
    highlightClass: "",
    isBusy: false,
    botTimer: null,
    players: [
        { name: "Player 1", symbol: "X", type: "HUMAN" },
        { name: "Player 2", symbol: "O", type: "HUMAN" }
    ]
};

function clearBotTimer() {
    if (state.botTimer) {
        clearTimeout(state.botTimer);
        state.botTimer = null;
    }
}

function showHub() {
    clearBotTimer();
    state.gameId = null;
    endModal.classList.add("hidden");
    playView.classList.add("hidden");
    hubView.classList.remove("hidden");
    btnAllGames.classList.add("hidden");
    btnReset.classList.add("hidden");
    pageTitle.textContent = "Choose a Game";
}

function selectGame(gameId) {
    if (!GAME_META[gameId]) return;
    state.gameId = gameId;

    hubView.classList.add("hidden");
    playView.classList.remove("hidden");
    btnAllGames.classList.remove("hidden");
    btnReset.classList.remove("hidden");

    tabButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.game === gameId);
    });

    startMatch();
}

function createInitialBoard(gameId) {
    if (gameId === "tic") {
        return [
            ["O", "X", "O", "X"],
            [" ", " ", " ", " "],
            [" ", " ", " ", " "],
            ["X", "O", "X", "O"]
        ];
    }
    if (gameId === "pyramid") {
        return [
            [PYRAMID_WALL, PYRAMID_WALL, " ", PYRAMID_WALL, PYRAMID_WALL],
            [PYRAMID_WALL, " ", " ", " ", PYRAMID_WALL],
            [" ", " ", " ", " ", " "]
        ];
    }
    const size = GAME_META[gameId].size;
    return Array.from({ length: size }, () => Array(size).fill(" "));
}

function startMatch() {
    clearBotTimer();
    if (!state.gameId) return;

    const meta = GAME_META[state.gameId];
    pageTitle.textContent = meta.title;
    state.players = [
        { name: p1NameInput.value.trim() || "Player 1", symbol: "X", type: p1TypeSelect.value },
        { name: p2NameInput.value.trim() || "Player 2", symbol: "O", type: p2TypeSelect.value }
    ];
    state.board = createInitialBoard(state.gameId);
    state.nMoves = 0;
    state.turnIndex = 0;
    state.status = "IN PROGRESS";
    state.selected = null;
    state.validTargets = [];
    state.highlightLine = [];
    state.highlightClass = "";
    state.isBusy = false;

    endModal.classList.add("hidden");
    buildBoardGrid(meta.size);
    render();
    maybeTriggerBot();
}

function buildBoardGrid(size) {
    boardEl.innerHTML = "";

    if (state.gameId === "pyramid") {
        boardEl.className = "board pyramid";
        PYRAMID_LAYOUT.forEach((columns, r) => {
            const rowEl = document.createElement("div");
            rowEl.className = "pyramid-row";
            columns.forEach((c) => {
                const cell = document.createElement("div");
                cell.className = "cell";
                cell.dataset.row = String(r);
                cell.dataset.col = String(c);
                cell.setAttribute("role", "gridcell");
                rowEl.appendChild(cell);
            });
            boardEl.appendChild(rowEl);
        });
        return;
    }

    boardEl.className = `board size-${size}`;
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            const cell = document.createElement("div");
            cell.className = "cell";
            cell.dataset.row = String(r);
            cell.dataset.col = String(c);
            cell.setAttribute("role", "gridcell");
            boardEl.appendChild(cell);
        }
    }
}

function findPyramidLine(matrix, symbol) {
    return PYRAMID_LINES.find((line) => line.every(([r, c]) => matrix[r][c] === symbol)) || [];
}

function render() {
    const meta = GAME_META[state.gameId];
    const active = state.players[state.turnIndex];
    const revealMemory = state.status !== "IN PROGRESS";

    hudXName.textContent = state.players[0].name;
    hudXType.textContent = state.players[0].type === "BOT" ? "Bot" : "Human";
    hudOName.textContent = state.players[1].name;
    hudOType.textContent = state.players[1].type === "BOT" ? "Bot" : "Human";

    cardX.classList.toggle("active", state.status === "IN PROGRESS" && active.symbol === "X");
    cardO.classList.toggle("active", state.status === "IN PROGRESS" && active.symbol === "O");

    turnPill.textContent = state.status === "IN PROGRESS" ? `${active.name} (${active.symbol})` : state.status;

    if (state.gameId === "obstacles") {
        const obsCount = state.board.flat().filter((v) => v === "#").length;
        moveMeta.textContent = `Moves: ${state.nMoves} · Obstacles: ${obsCount}`;
    } else {
        moveMeta.textContent = `Moves: ${state.nMoves} / ${meta.maxMoves}`;
    }

    ruleBanner.textContent = meta.rule;
    ruleBanner.className = meta.danger ? "rule-banner danger" : "rule-banner";

    const cells = boardEl.querySelectorAll(".cell");
    cells.forEach((cell) => {
        const r = Number(cell.dataset.row);
        const c = Number(cell.dataset.col);
        const val = state.board[r][c];
        cell.className = "cell";
        cell.textContent = "";

        if (val === "#") {
            cell.classList.add("obstacle", "locked");
            cell.textContent = "";
        } else if (val === "X" || val === "O") {
            if (state.gameId === "memory" && !revealMemory) {
                cell.classList.add("hidden-tile", "locked");
                cell.textContent = "?";
            } else {
                cell.classList.add(val === "X" ? "piece-x" : "piece-o");
                cell.textContent = val;
                if (state.gameId !== "tic" || val !== active.symbol || state.status !== "IN PROGRESS" || active.type === "BOT") {
                    cell.classList.add("locked");
                }
            }
        }

        if (state.selected && state.selected.r === r && state.selected.c === c) {
            cell.classList.add("selected");
        }
        if (state.validTargets.some((t) => t.r === r && t.c === c)) {
            cell.classList.add("valid-target");
        }
        if (state.highlightLine.some(([hr, hc]) => hr === r && hc === c)) {
            cell.classList.add(state.highlightClass);
        }
    });
}

function findLine(matrix, symbol, needed) {
    const size = matrix.length;
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (matrix[r][c] !== symbol) continue;
            for (const [dr, dc] of dirs) {
                const line = [];
                for (let k = 0; k < needed; k++) {
                    const nr = r + dr * k;
                    const nc = c + dc * k;
                    if (nr < 0 || nr >= size || nc < 0 || nc >= size || matrix[nr][nc] !== symbol) break;
                    line.push([nr, nc]);
                }
                if (line.length === needed) return line;
            }
        }
    }
    return [];
}

function getTicValidTargets(fx, fy, symbol) {
    if (state.board[fx]?.[fy] !== symbol) return [];
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const targets = [];
    for (const [dr, dc] of dirs) {
        const nr = fx + dr;
        const nc = fy + dc;
        if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4 && state.board[nr][nc] === " ") {
            targets.push({ r: nr, c: nc });
        }
    }
    return targets;
}

function getAllTicMoves(symbol) {
    const moves = [];
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
            if (state.board[r][c] === symbol) {
                for (const t of getTicValidTargets(r, c, symbol)) {
                    moves.push({ fx: r, fy: c, x: t.r, y: t.c });
                }
            }
        }
    }
    return moves;
}

function flashInvalid(r, c) {
    const cell = boardEl.querySelector(`.cell[data-row='${r}'][data-col='${c}']`);
    if (!cell) return;
    cell.classList.remove("invalid-shake");
    void cell.offsetWidth;
    cell.classList.add("invalid-shake");
}

function finishMatch(status, badge, title, subtitle, line = [], lineClass = "") {
    state.status = status;
    state.selected = null;
    state.validTargets = [];
    state.highlightLine = line;
    state.highlightClass = lineClass;
    render();

    modalBadge.textContent = badge;
    modalBadge.classList.toggle("draw", status === "DRAW");
    modalTitle.textContent = title;
    modalSubtitle.textContent = subtitle;
    endModal.classList.remove("hidden");
}

function applyPlacementMove(r, c) {
    if (state.board[r][c] !== " ") {
        flashInvalid(r, c);
        return;
    }

    const active = state.players[state.turnIndex];
    const opponent = state.players[1 - state.turnIndex];
    state.board[r][c] = active.symbol;
    state.nMoves += 1;

    if (state.gameId === "obstacles") {
        const isFull = () => state.board.every((row) => row.every((cell) => cell !== " "));
        if (state.nMoves % 2 === 0 && !isFull()) {
            for (let i = 0; i < 2; i++) {
                const empty = [];
                for (let rr = 0; rr < 6; rr++) {
                    for (let cc = 0; cc < 6; cc++) {
                        if (state.board[rr][cc] === " ") empty.push([rr, cc]);
                    }
                }
                if (empty.length === 0) break;
                const [or, oc] = empty[Math.floor(Math.random() * empty.length)];
                state.board[or][oc] = "#";
            }
        }
        const winLine = findLine(state.board, active.symbol, 4);
        if (winLine.length > 0) {
            finishMatch("WIN", "VICTORY", `${active.name} (${active.symbol}) Wins!`, `Aligned 4 in a row in ${state.nMoves} moves.`, winLine, "win-cell");
            return;
        }
        if (isFull()) {
            finishMatch("DRAW", "DRAW", "It's a Draw!", "The 6×6 board is full with no 4-in-a-row.");
            return;
        }
    } else if (state.gameId === "misere") {
        const loseLine = findLine(state.board, active.symbol, 3);
        if (loseLine.length > 0) {
            finishMatch("LOSE", "MISÈRE VICTORY", `${opponent.name} (${opponent.symbol}) Wins!`, `${active.name} completed 3-in-a-row and lost.`, loseLine, "lose-cell");
            return;
        }
        if (state.nMoves >= 9) {
            finishMatch("DRAW", "DRAW", "It's a Draw!", "All 9 cells filled with no 3-in-a-row.");
            return;
        }
    } else if (state.gameId === "pyramid") {
        const winLine = findPyramidLine(state.board, active.symbol);
        if (winLine.length > 0) {
            finishMatch("WIN", "VICTORY", `${active.name} (${active.symbol}) Wins!`, `Aligned 3 in a row in ${state.nMoves} moves.`, winLine, "win-cell");
            return;
        }
        if (state.nMoves >= 9) {
            finishMatch("DRAW", "DRAW", "It's a Draw!", "All 9 cells filled with no winner.");
            return;
        }
    } else {
        // xo or memory
        const winLine = findLine(state.board, active.symbol, 3);
        if (winLine.length > 0) {
            finishMatch("WIN", "VICTORY", `${active.name} (${active.symbol}) Wins!`, `Aligned 3 in a row in ${state.nMoves} moves.`, winLine, "win-cell");
            return;
        }
        if (state.nMoves >= 9) {
            finishMatch("DRAW", "DRAW", "It's a Draw!", "All 9 cells filled with no winner.");
            return;
        }
    }

    state.turnIndex = 1 - state.turnIndex;
    render();
    maybeTriggerBot();
}

function applyTicSlideMove(fx, fy, x, y) {
    const active = state.players[state.turnIndex];
    state.board[fx][fy] = " ";
    state.board[x][y] = active.symbol;
    state.nMoves += 1;
    state.selected = null;
    state.validTargets = [];

    const winLine = findLine(state.board, active.symbol, 3);
    if (winLine.length > 0) {
        finishMatch("WIN", "VICTORY", `${active.name} (${active.symbol}) Wins!`, `Aligned 3 in a row in ${state.nMoves} moves.`, winLine, "win-cell");
        return;
    }
    if (state.nMoves >= 100) {
        finishMatch("DRAW", "DRAW", "It's a Draw!", "Reached 100 / 100 moves with no winner.");
        return;
    }

    state.turnIndex = 1 - state.turnIndex;
    render();
    maybeTriggerBot();
}

function maybeTriggerBot() {
    if (state.status !== "IN PROGRESS") return;
    const active = state.players[state.turnIndex];
    if (active.type !== "BOT") return;

    state.isBusy = true;
    state.botTimer = setTimeout(() => {
        state.isBusy = false;
        if (state.status !== "IN PROGRESS") return;

        if (state.gameId === "tic") {
            const moves = getAllTicMoves(active.symbol);
            if (moves.length > 0) {
                const m = moves[Math.floor(Math.random() * moves.length)];
                applyTicSlideMove(m.fx, m.fy, m.x, m.y);
            }
        } else {
            const valid = [];
            for (let r = 0; r < state.board.length; r++) {
                for (let c = 0; c < state.board[r].length; c++) {
                    if (state.board[r][c] === " ") valid.push([r, c]);
                }
            }
            if (valid.length > 0) {
                const [r, c] = valid[Math.floor(Math.random() * valid.length)];
                applyPlacementMove(r, c);
            }
        }
    }, 350);
}

function handleCellClick(event) {
    if (state.isBusy || state.status !== "IN PROGRESS") return;
    const active = state.players[state.turnIndex];
    if (active.type === "BOT") return;

    const cell = event.target.closest(".cell");
    if (!cell) return;
    const r = Number(cell.dataset.row);
    const c = Number(cell.dataset.col);

    if (state.gameId === "tic") {
        const isTarget = state.validTargets.some((t) => t.r === r && t.c === c);
        if (state.selected && isTarget) {
            applyTicSlideMove(state.selected.r, state.selected.c, r, c);
            return;
        }
        if (state.selected && state.selected.r === r && state.selected.c === c) {
            state.selected = null;
            state.validTargets = [];
            render();
            return;
        }
        if (state.board[r][c] === active.symbol) {
            state.selected = { r, c };
            state.validTargets = getTicValidTargets(r, c, active.symbol);
            render();
        }
        return;
    }

    applyPlacementMove(r, c);
}

gameCards.forEach((card) => {
    card.addEventListener("click", () => selectGame(card.dataset.game));
});

tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectGame(btn.dataset.game));
});

setupBar.addEventListener("submit", (e) => {
    e.preventDefault();
    startMatch();
});

boardEl.addEventListener("click", handleCellClick);
btnAllGames.addEventListener("click", showHub);
btnReset.addEventListener("click", startMatch);
btnPlayAgain.addEventListener("click", startMatch);
btnModalHub.addEventListener("click", showHub);
