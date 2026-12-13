const ROWS = 6;
const COLS = 6;
const WIN_BY = 4;
const OBSTACLES_PER_ROUND = 2;

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const moveCountEl = document.getElementById("move-count");
const obstacleCountEl = document.getElementById("obstacle-count");
const cardX = document.getElementById("card-x");
const cardO = document.getElementById("card-o");
const hudXName = document.getElementById("hud-x-name");
const hudXType = document.getElementById("hud-x-type");
const hudOName = document.getElementById("hud-o-name");
const hudOType = document.getElementById("hud-o-type");

const setupModal = document.getElementById("setup-modal");
const setupForm = document.getElementById("setup-form");
const p1NameInput = document.getElementById("p1-name");
const p1TypeSelect = document.getElementById("p1-type");
const p2NameInput = document.getElementById("p2-name");
const p2TypeSelect = document.getElementById("p2-type");

const endModal = document.getElementById("end-modal");
const modalBadge = document.getElementById("modal-badge");
const modalTitle = document.getElementById("modal-title");
const modalSubtitle = document.getElementById("modal-subtitle");

const btnSetup = document.getElementById("btn-setup");
const btnRestart = document.getElementById("btn-restart");
const btnMenu = document.getElementById("btn-menu");
const btnSetupMenu = document.getElementById("btn-setup-menu");
const btnPlayAgain = document.getElementById("btn-play-again");
const btnModalMenu = document.getElementById("btn-modal-menu");

const hasCppBridge = typeof window.cppPlayerMove === "function";

const state = {
    board: createEmptyBoard(),
    nMoves: 0,
    turnIndex: 0,
    gameStatus: "IN PROGRESS",
    isBusy: false,
    players: [
        { name: "Player 1", symbol: "X", type: "HUMAN" },
        { name: "Player 2", symbol: "O", type: "HUMAN" }
    ]
};

function createEmptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(" "));
}

function buildGrid() {
    boardEl.innerHTML = "";
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement("div");
            cell.className = "cell";
            cell.dataset.row = String(r);
            cell.dataset.col = String(c);
            cell.setAttribute("role", "gridcell");
            boardEl.appendChild(cell);
        }
    }
}

function findFourInARow(matrix, symbol) {
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (matrix[r][c] !== symbol) continue;
            for (const [dr, dc] of dirs) {
                const line = [];
                for (let k = 0; k < WIN_BY; k++) {
                    const nr = r + dr * k;
                    const nc = c + dc * k;
                    if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || matrix[nr][nc] !== symbol) {
                        break;
                    }
                    line.push([nr, nc]);
                }
                if (line.length === WIN_BY) return line;
            }
        }
    }
    return [];
}

function isBoardFull(matrix) {
    return matrix.every((row) => row.every((cell) => cell !== " "));
}

function countObstacles(matrix) {
    let count = 0;
    for (const row of matrix) {
        for (const cell of row) {
            if (cell === "#") count++;
        }
    }
    return count;
}

function render() {
    const cells = boardEl.querySelectorAll(".cell");
    cells.forEach((cell) => {
        const r = Number(cell.dataset.row);
        const c = Number(cell.dataset.col);
        const val = state.board[r][c];
        cell.className = "cell";
        if (val === "#") {
            cell.classList.add("obstacle");
            cell.textContent = "";
        } else if (val === "X") {
            cell.classList.add("filled", "piece-x");
            cell.textContent = "X";
        } else if (val === "O") {
            cell.classList.add("filled", "piece-o");
            cell.textContent = "O";
        } else {
            cell.textContent = "";
        }
    });

    hudXName.textContent = state.players[0].name;
    hudXType.textContent = state.players[0].type === "BOT" ? "Bot" : "Human";
    hudOName.textContent = state.players[1].name;
    hudOType.textContent = state.players[1].type === "BOT" ? "Bot" : "Human";
    moveCountEl.textContent = String(state.nMoves);
    obstacleCountEl.textContent = String(countObstacles(state.board));

    const active = state.players[state.turnIndex];
    cardX.classList.toggle("active", state.gameStatus === "IN PROGRESS" && active.symbol === "X");
    cardO.classList.toggle("active", state.gameStatus === "IN PROGRESS" && active.symbol === "O");
    statusEl.textContent = state.gameStatus === "IN PROGRESS"
        ? `${active.name} (${active.symbol})`
        : state.gameStatus;
}

function showEndModal(status, winnerName, winnerSymbol) {
    if (status === "WIN") {
        const winLine = findFourInARow(state.board, winnerSymbol);
        winLine.forEach(([r, c]) => {
            const cell = boardEl.querySelector(`.cell[data-row='${r}'][data-col='${c}']`);
            if (cell) cell.classList.add("win-cell");
        });
        modalBadge.textContent = "VICTORY";
        modalBadge.classList.remove("draw");
        modalTitle.textContent = `${winnerName} (${winnerSymbol}) Wins!`;
        modalSubtitle.textContent = `Aligned 4 in a row in ${state.nMoves} moves.`;
    } else {
        modalBadge.textContent = "DRAW";
        modalBadge.classList.add("draw");
        modalTitle.textContent = "It's a Draw!";
        modalSubtitle.textContent = "The 6x6 board is full with no 4-in-a-row.";
    }
    endModal.classList.remove("hidden");
}

function flashInvalid(r, c) {
    const cell = boardEl.querySelector(`.cell[data-row='${r}'][data-col='${c}']`);
    if (!cell) return;
    cell.classList.remove("invalid-shake");
    void cell.offsetWidth;
    cell.classList.add("invalid-shake");
}

function spawnObstacles() {
    for (let i = 0; i < OBSTACLES_PER_ROUND; i++) {
        const empty = [];
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (state.board[r][c] === " ") empty.push([r, c]);
            }
        }
        if (empty.length === 0) break;
        const [or, oc] = empty[Math.floor(Math.random() * empty.length)];
        state.board[or][oc] = "#";
    }
}

async function executeMove(r, c) {
    if (state.isBusy || state.gameStatus !== "IN PROGRESS") return;
    const active = state.players[state.turnIndex];

    if (hasCppBridge) {
        state.isBusy = true;
        try {
            const res = await window.cppPlayerMove(r, c);
            if (!res || res.goodRequest === false) {
                flashInvalid(r, c);
                return;
            }
            state.board = res.gameBoard;
            state.nMoves += 1;
            state.gameStatus = res.gameStatus;
            if (state.gameStatus === "IN PROGRESS") {
                state.turnIndex = 1 - state.turnIndex;
                render();
                maybeTriggerBot();
            } else {
                render();
                showEndModal(state.gameStatus, res.winner || active.name, active.symbol);
            }
        } finally {
            state.isBusy = false;
        }
        return;
    }

    // Standalone browser fallback implementing ObstaclesXOBoard rules
    if (state.board[r][c] !== " ") {
        flashInvalid(r, c);
        return;
    }

    state.board[r][c] = active.symbol;
    state.nMoves += 1;

    if (state.nMoves % 2 === 0 && !isBoardFull(state.board)) {
        spawnObstacles();
    }

    if (findFourInARow(state.board, active.symbol).length > 0) {
        state.gameStatus = "WIN";
        render();
        showEndModal("WIN", active.name, active.symbol);
    } else if (isBoardFull(state.board)) {
        state.gameStatus = "DRAW";
        render();
        showEndModal("DRAW", "", "");
    } else {
        state.turnIndex = 1 - state.turnIndex;
        render();
        maybeTriggerBot();
    }
}

function maybeTriggerBot() {
    if (state.gameStatus !== "IN PROGRESS") return;
    const active = state.players[state.turnIndex];
    if (active.type !== "BOT") return;

    const valid = [];
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (state.board[r][c] === " ") valid.push([r, c]);
        }
    }
    if (valid.length === 0) return;

    state.isBusy = true;
    setTimeout(async () => {
        state.isBusy = false;
        const [r, c] = valid[Math.floor(Math.random() * valid.length)];
        await executeMove(r, c);
    }, 340);
}

function startMatch() {
    state.board = createEmptyBoard();
    state.nMoves = 0;
    state.turnIndex = 0;
    state.gameStatus = "IN PROGRESS";
    state.isBusy = false;
    setupModal.classList.add("hidden");
    endModal.classList.add("hidden");
    btnSetup.classList.remove("hidden");
    btnRestart.classList.remove("hidden");
    render();
    maybeTriggerBot();
}

async function resetMatch() {
    if (hasCppBridge && typeof window.cppPlayGame === "function") {
        await window.cppPlayGame(1).catch(() => {});
    }
    startMatch();
}

async function backToMenu() {
    if (typeof window.cppChangeFile === "function") {
        await window.cppChangeFile("app/index.html");
    } else {
        window.location.href = "../../frontend/index.html";
    }
}

setupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.players = [
        { name: p1NameInput.value.trim() || "Player 1", symbol: "X", type: p1TypeSelect.value },
        { name: p2NameInput.value.trim() || "Player 2", symbol: "O", type: p2TypeSelect.value }
    ];
    startMatch();
});

boardEl.addEventListener("click", (e) => {
    if (state.players[state.turnIndex].type === "BOT") return;
    const cell = e.target.closest(".cell");
    if (!cell) return;
    executeMove(Number(cell.dataset.row), Number(cell.dataset.col));
});

btnSetup.addEventListener("click", () => setupModal.classList.remove("hidden"));
btnRestart.addEventListener("click", resetMatch);
btnPlayAgain.addEventListener("click", resetMatch);
btnMenu.addEventListener("click", backToMenu);
btnSetupMenu.addEventListener("click", backToMenu);
btnModalMenu.addEventListener("click", backToMenu);

buildGrid();
render();
