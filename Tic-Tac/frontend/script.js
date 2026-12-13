const setupScreen = document.getElementById("setup-screen");
const gameScreen = document.getElementById("game-screen");
const setupForm = document.getElementById("setup-form");

const p1NameInput = document.getElementById("p1-name");
const p1TypeSelect = document.getElementById("p1-type");
const p2NameInput = document.getElementById("p2-name");
const p2TypeSelect = document.getElementById("p2-type");

const btnSetup = document.getElementById("btn-setup");
const btnRestart = document.getElementById("btn-restart");
const btnMenu = document.getElementById("btn-menu");

const hudXCard = document.getElementById("card-x");
const hudOCard = document.getElementById("card-o");
const hudXName = document.getElementById("hud-x-name");
const hudXType = document.getElementById("hud-x-type");
const hudOName = document.getElementById("hud-o-name");
const hudOType = document.getElementById("hud-o-type");
const turnIndicator = document.getElementById("turn-indicator");
const moveCountEl = document.getElementById("move-count");
const maxMovesEl = document.getElementById("max-moves");
const hintBanner = document.getElementById("hint-banner");
const boardEl = document.getElementById("board");

const endModal = document.getElementById("end-modal");
const modalBadge = document.getElementById("modal-badge");
const modalTitle = document.getElementById("modal-title");
const modalSubtitle = document.getElementById("modal-subtitle");
const btnPlayAgain = document.getElementById("btn-play-again");
const btnChangeSetup = document.getElementById("btn-change-setup");
const btnModalMenu = document.getElementById("btn-modal-menu");

const hasCppTicBridge = typeof window.cppTicStartGame === "function";

const localSim = {
    board: [],
    nMoves: 0,
    turnIndex: 0,
    players: []
};

function createLocalInitialBoard() {
    return [
        ["O", "X", "O", "X"],
        [" ", " ", " ", " "],
        [" ", " ", " ", " "],
        ["X", "O", "X", "O"]
    ];
}

function getLocalValidMoves(symbol) {
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const moves = [];
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
            if (localSim.board[r][c] === symbol) {
                for (const [dr, dc] of dirs) {
                    const nr = r + dr;
                    const nc = c + dc;
                    if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4 && localSim.board[nr][nc] === " ") {
                        moves.push([r, c, nr, nc]);
                    }
                }
            }
        }
    }
    return moves;
}

function findLocalWinningLine(s) {
    const b = localSim.board;
    for (let i = 0; i < 4; i++) {
        if (b[i][0] === s && b[i][1] === s && b[i][2] === s) return [[i, 0], [i, 1], [i, 2]];
        if (b[i][1] === s && b[i][2] === s && b[i][3] === s) return [[i, 1], [i, 2], [i, 3]];
        if (b[0][i] === s && b[1][i] === s && b[2][i] === s) return [[0, i], [1, i], [2, i]];
        if (b[1][i] === s && b[2][i] === s && b[3][i] === s) return [[1, i], [2, i], [3, i]];
    }
    for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
            if (b[r][c] === s && b[r + 1][c + 1] === s && b[r + 2][c + 2] === s) {
                return [[r, c], [r + 1, c + 1], [r + 2, c + 2]];
            }
            if (b[r][c + 2] === s && b[r + 1][c + 1] === s && b[r + 2][c] === s) {
                return [[r, c + 2], [r + 1, c + 1], [r + 2, c]];
            }
        }
    }
    return [];
}

function buildLocalResponse(lastMove = null, winner = "", winnerSymbol = "", winningLine = [], gameStatus = "IN PROGRESS") {
    return {
        goodRequest: true,
        board: localSim.board.map((row) => [...row]),
        nMoves: localSim.nMoves,
        maxMoves: 100,
        gameStatus,
        currentPlayer: localSim.players[localSim.turnIndex],
        winner,
        winnerSymbol,
        winningLine,
        lastMove
    };
}

const state = {
    board: [],
    currentPlayer: { name: "Player X", symbol: "X", type: "HUMAN" },
    gameStatus: "IN PROGRESS",
    nMoves: 0,
    maxMoves: 100,
    selected: null,       // { row, col }
    validTargets: [],     // [{ row, col }]
    winningLine: [],      // [{ row, col }]
    lastMove: null,       // { fx, fy, x, y, symbol }
    isBusy: false,
    config: {
        p1Name: "Player X",
        p1Type: "HUMAN",
        p2Name: "Player O",
        p2Type: "HUMAN"
    }
};

function buildBoardGrid() {
    boardEl.innerHTML = "";
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
            const cell = document.createElement("div");
            cell.className = "cell";
            cell.dataset.row = String(r);
            cell.dataset.col = String(c);
            cell.setAttribute("role", "gridcell");
            boardEl.appendChild(cell);
        }
    }
}

function showSetupScreen() {
    endModal.classList.add("hidden");
    gameScreen.classList.add("hidden");
    setupScreen.classList.remove("hidden");
    btnSetup.classList.add("hidden");
    btnRestart.classList.add("hidden");
}

function showGameScreen() {
    setupScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
    btnSetup.classList.remove("hidden");
    btnRestart.classList.remove("hidden");
}

function applyGameState(res) {
    state.board = res.board || [];
    state.nMoves = res.nMoves ?? 0;
    state.maxMoves = res.maxMoves ?? 100;
    state.gameStatus = res.gameStatus || "IN PROGRESS";
    state.currentPlayer = res.currentPlayer || state.currentPlayer;
    state.lastMove = res.lastMove || null;
    state.winningLine = (res.winningLine || []).map(([r, c]) => ({ row: r, col: c }));
    state.selected = null;
    state.validTargets = [];

    renderHud();
    renderBoard();

    if (state.gameStatus !== "IN PROGRESS") {
        showEndModal(res);
        return;
    }

    endModal.classList.add("hidden");

    if (state.currentPlayer.type === "BOT") {
        triggerBotTurn();
    }
}

function renderHud() {
    hudXName.textContent = state.config.p1Name;
    hudXType.textContent = state.config.p1Type === "BOT" ? "Bot" : "Human";
    hudOName.textContent = state.config.p2Name;
    hudOType.textContent = state.config.p2Type === "BOT" ? "Bot" : "Human";

    moveCountEl.textContent = String(state.nMoves);
    maxMovesEl.textContent = String(state.maxMoves);

    const activeSym = state.currentPlayer.symbol;
    hudXCard.classList.toggle("active", state.gameStatus === "IN PROGRESS" && activeSym === "X");
    hudOCard.classList.toggle("active", state.gameStatus === "IN PROGRESS" && activeSym === "O");

    if (state.gameStatus === "IN PROGRESS") {
        turnIndicator.textContent = `${state.currentPlayer.name} (${activeSym})`;
    } else {
        turnIndicator.textContent = state.gameStatus;
    }

    updateHintBanner();
}

function updateHintBanner() {
    if (state.gameStatus === "WIN") {
        hintBanner.textContent = "Match complete! 3 in a row achieved.";
        return;
    }
    if (state.gameStatus === "DRAW") {
        hintBanner.textContent = "Match complete! 100-move limit reached.";
        return;
    }
    if (state.currentPlayer.type === "BOT") {
        hintBanner.textContent = `${state.currentPlayer.name} (${state.currentPlayer.symbol}) is thinking...`;
        return;
    }
    if (state.selected) {
        if (state.validTargets.length > 0) {
            hintBanner.textContent = "Step 2: Click a highlighted green cell to slide your piece, or click another piece.";
        } else {
            hintBanner.textContent = "No empty adjacent cells for this piece. Select another piece.";
        }
        return;
    }
    hintBanner.textContent = `Step 1: Select one of your ${state.currentPlayer.symbol} pieces to slide.`;
}

function renderBoard() {
    const isHumanTurn =
        state.gameStatus === "IN PROGRESS" &&
        state.currentPlayer.type === "HUMAN" &&
        !state.isBusy;

    const cells = boardEl.querySelectorAll(".cell");
    cells.forEach((cell) => {
        const r = Number(cell.dataset.row);
        const c = Number(cell.dataset.col);
        const val = state.board[r]?.[c] ?? " ";

        cell.className = "cell";
        cell.innerHTML = "";

        if (val === "X" || val === "O") {
            const piece = document.createElement("span");
            piece.className = `piece ${val === "X" ? "piece-x" : "piece-o"}`;
            piece.textContent = val;
            cell.appendChild(piece);

            if (isHumanTurn && val === state.currentPlayer.symbol) {
                cell.classList.add("selectable");
            }
        }

        if (state.selected && state.selected.row === r && state.selected.col === c) {
            cell.classList.add("selected");
        }

        if (state.validTargets.some((t) => t.row === r && t.col === c)) {
            cell.classList.add("valid-target");
        }

        if (state.lastMove) {
            if (state.lastMove.fx === r && state.lastMove.fy === c) {
                cell.classList.add("last-origin");
            } else if (state.lastMove.x === r && state.lastMove.y === c) {
                cell.classList.add("last-dest");
            }
        }

        if (state.winningLine.some((w) => w.row === r && w.col === c)) {
            cell.classList.add("win-cell");
        }
    });
}

function showEndModal(res) {
    if (res.gameStatus === "WIN") {
        modalBadge.textContent = "VICTORY";
        modalBadge.classList.remove("draw");
        modalTitle.textContent = `${res.winner || state.currentPlayer.name} (${res.winnerSymbol || state.currentPlayer.symbol}) Wins!`;
        modalSubtitle.textContent = `Aligned 3 in a row in ${state.nMoves} moves.`;
    } else {
        modalBadge.textContent = "DRAW";
        modalBadge.classList.add("draw");
        modalTitle.textContent = "It's a Draw!";
        modalSubtitle.textContent = `Reached ${state.nMoves} / ${state.maxMoves} moves with no 3-in-a-row.`;
    }
    endModal.classList.remove("hidden");
}

async function startMatch() {
    if (state.isBusy) return;
    state.isBusy = true;

    try {
        let res;
        if (hasCppTicBridge) {
            res = await cppTicStartGame(
                state.config.p1Name,
                state.config.p1Type,
                state.config.p2Name,
                state.config.p2Type
            );
        } else {
            localSim.board = createLocalInitialBoard();
            localSim.nMoves = 0;
            localSim.turnIndex = 0;
            localSim.players = [
                { name: state.config.p1Name, symbol: "X", type: state.config.p1Type },
                { name: state.config.p2Name, symbol: "O", type: state.config.p2Type }
            ];
            res = buildLocalResponse();
        }
        if (!res || !res.goodRequest) {
            return;
        }
        showGameScreen();
        state.isBusy = false;
        applyGameState(res);
    } finally {
        state.isBusy = false;
    }
}

async function triggerBotTurn() {
    if (state.isBusy || state.gameStatus !== "IN PROGRESS") return;
    state.isBusy = true;
    renderBoard();

    await new Promise((resolve) => setTimeout(resolve, 360));

    try {
        let res;
        if (hasCppTicBridge) {
            res = await cppTicBotMove();
        } else {
            const active = localSim.players[localSim.turnIndex];
            const moves = getLocalValidMoves(active.symbol);
            if (moves.length > 0) {
                const [fx, fy, x, y] = moves[Math.floor(Math.random() * moves.length)];
                localSim.board[fx][fy] = " ";
                localSim.board[x][y] = active.symbol;
                localSim.nMoves += 1;
                const winLine = findLocalWinningLine(active.symbol);
                if (winLine.length > 0) {
                    res = buildLocalResponse({ fx, fy, x, y, symbol: active.symbol }, active.name, active.symbol, winLine, "WIN");
                } else if (localSim.nMoves >= 100) {
                    res = buildLocalResponse({ fx, fy, x, y, symbol: active.symbol }, "", "", [], "DRAW");
                } else {
                    localSim.turnIndex = 1 - localSim.turnIndex;
                    res = buildLocalResponse({ fx, fy, x, y, symbol: active.symbol });
                }
            }
        }
        state.isBusy = false;
        if (res && res.goodRequest) {
            applyGameState(res);
        }
    } finally {
        state.isBusy = false;
    }
}

async function handleCellClick(event) {
    if (state.isBusy || state.gameStatus !== "IN PROGRESS") return;
    if (state.currentPlayer.type !== "HUMAN") return;

    const cell = event.target.closest(".cell");
    if (!cell) return;

    const r = Number(cell.dataset.row);
    const c = Number(cell.dataset.col);
    const cellValue = state.board[r]?.[c] ?? " ";

    // Step 2: Clicking a valid destination cell executes the move
    const isTarget = state.validTargets.some((t) => t.row === r && t.col === c);
    if (state.selected && isTarget) {
        state.isBusy = true;
        try {
            let res;
            if (hasCppTicBridge) {
                res = await cppTicMove(state.selected.row, state.selected.col, r, c);
            } else {
                const fx = state.selected.row;
                const fy = state.selected.col;
                const active = localSim.players[localSim.turnIndex];
                localSim.board[fx][fy] = " ";
                localSim.board[r][c] = active.symbol;
                localSim.nMoves += 1;
                const winLine = findLocalWinningLine(active.symbol);
                if (winLine.length > 0) {
                    res = buildLocalResponse({ fx, fy, x: r, y: c, symbol: active.symbol }, active.name, active.symbol, winLine, "WIN");
                } else if (localSim.nMoves >= 100) {
                    res = buildLocalResponse({ fx, fy, x: r, y: c, symbol: active.symbol }, "", "", [], "DRAW");
                } else {
                    localSim.turnIndex = 1 - localSim.turnIndex;
                    res = buildLocalResponse({ fx, fy, x: r, y: c, symbol: active.symbol });
                }
            }
            state.isBusy = false;
            if (res && res.goodRequest) {
                applyGameState(res);
            }
        } finally {
            state.isBusy = false;
        }
        return;
    }

    // Clicking the already-selected piece deselects it
    if (state.selected && state.selected.row === r && state.selected.col === c) {
        state.selected = null;
        state.validTargets = [];
        updateHintBanner();
        renderBoard();
        return;
    }

    // Step 1: Clicking one of the active player's pieces selects it & queries valid moves
    if (cellValue === state.currentPlayer.symbol) {
        state.isBusy = true;
        try {
            let res;
            if (hasCppTicBridge) {
                res = await cppTicGetValidMoves(r, c);
            } else {
                const validMoves = getLocalValidMoves(state.currentPlayer.symbol)
                    .filter(([fx, fy]) => fx === r && fy === c)
                    .map(([, , x, y]) => [x, y]);
                res = { goodRequest: true, fx: r, fy: c, validMoves };
            }
            state.isBusy = false;
            if (res && res.goodRequest) {
                state.selected = { row: r, col: c };
                state.validTargets = (res.validMoves || []).map(([tx, ty]) => ({ row: tx, col: ty }));
                updateHintBanner();
                renderBoard();
            }
        } finally {
            state.isBusy = false;
        }
    }
}

async function goBackToMenu() {
    if (typeof cppTicBackToMenu === "function") {
        await cppTicBackToMenu();
    } else if (typeof cppChangeFile === "function") {
        await cppChangeFile("app/index.html");
    } else {
        window.location.href = "../../frontend/index.html";
    }
}

setupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    state.config = {
        p1Name: p1NameInput.value.trim() || "Player X",
        p1Type: p1TypeSelect.value,
        p2Name: p2NameInput.value.trim() || "Player O",
        p2Type: p2TypeSelect.value
    };
    await startMatch();
});

boardEl.addEventListener("click", handleCellClick);
btnRestart.addEventListener("click", startMatch);
btnPlayAgain.addEventListener("click", startMatch);
btnSetup.addEventListener("click", showSetupScreen);
btnChangeSetup.addEventListener("click", showSetupScreen);
btnMenu.addEventListener("click", goBackToMenu);
btnModalMenu.addEventListener("click", goBackToMenu);

buildBoardGrid();
showSetupScreen();
