const boardEl = document.querySelector("#board");
const statusMessage = document.querySelector("#status");
const moveCountEl = document.querySelector("#move-count");
const cardX = document.querySelector("#card-x");
const cardO = document.querySelector("#card-o");
const hudXName = document.querySelector("#hud-x-name");
const hudXType = document.querySelector("#hud-x-type");
const hudOName = document.querySelector("#hud-o-name");
const hudOType = document.querySelector("#hud-o-type");

const setupModal = document.querySelector("#setup-modal");
const setupForm = document.querySelector("#setup-form");
const p1NameInput = document.querySelector("#p1-name");
const p1TypeSelect = document.querySelector("#p1-type");
const p2NameInput = document.querySelector("#p2-name");
const p2TypeSelect = document.querySelector("#p2-type");

const endModal = document.querySelector("#end-modal");
const modalBadge = document.querySelector("#modal-badge");
const modalTitle = document.querySelector("#modal-title");
const modalSubtitle = document.querySelector("#modal-subtitle");

const btnSetup = document.querySelector("#btn-setup");
const btnRestart = document.querySelector("#btn-restart");
const btnMenu = document.querySelector("#btn-menu");
const btnSetupMenu = document.querySelector("#btn-setup-menu");
const btnPlayAgain = document.querySelector("#btn-play-again");
const btnModalMenu = document.querySelector("#btn-modal-menu");

const hasCppBridge = typeof window.cppPlayerMove === "function";

const ROWS = 3;
const COLUMNS = 5;
const CELL_COUNT = 9;
const WALL = "#";

const WIN_LINES = [
    [[0, 2], [1, 2], [2, 2]],
    [[0, 2], [1, 1], [2, 0]],
    [[0, 2], [1, 3], [2, 4]],
    [[1, 1], [1, 2], [1, 3]],
    [[2, 0], [2, 1], [2, 2]],
    [[2, 1], [2, 2], [2, 3]],
    [[2, 2], [2, 3], [2, 4]]
];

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
    return [
        [WALL, WALL, " ", WALL, WALL],
        [WALL, " ", " ", " ", WALL],
        [" ", " ", " ", " ", " "]
    ];
}

function getCell(row, col) {
    return boardEl.querySelector(`.cell[data-row='${row}'][data-col='${col}']`);
}

function findWinningLine(matrix, symbol) {
    return WIN_LINES.find((line) => line.every(([r, c]) => {
        const value = matrix[r][c];
        return symbol ? value === symbol : value !== " " && value !== WALL;
    })) || [];
}

function updateBoard(newBoard) {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLUMNS; c++) {
            const cell = getCell(r, c);
            if (!cell) continue;

            const value = newBoard[r][c];
            cell.textContent = value === " " ? "" : value;
            cell.classList.remove("filled", "piece-x", "piece-o", "win-cell");

            if (value === "X") {
                cell.classList.add("filled", "piece-x");
            } else if (value === "O") {
                cell.classList.add("filled", "piece-o");
            }
        }
    }
}

function renderHud() {
    hudXName.textContent = state.players[0].name;
    hudXType.textContent = state.players[0].type === "BOT" ? "Bot" : "Human";
    hudOName.textContent = state.players[1].name;
    hudOType.textContent = state.players[1].type === "BOT" ? "Bot" : "Human";
    moveCountEl.textContent = String(state.nMoves);

    const active = state.players[state.turnIndex];
    cardX.classList.toggle("active", state.gameStatus === "IN PROGRESS" && active.symbol === "X");
    cardO.classList.toggle("active", state.gameStatus === "IN PROGRESS" && active.symbol === "O");
    statusMessage.textContent = state.gameStatus === "IN PROGRESS"
        ? `${active.name} (${active.symbol})`
        : state.gameStatus;
}

function flashInvalid(row, col) {
    const cell = getCell(row, col);
    if (!cell) return;
    cell.classList.remove("invalid-shake");
    void cell.offsetWidth;
    cell.classList.add("invalid-shake");
}

function showEndModal(status, winnerName, winnerSymbol) {
    if (status === "WIN") {
        for (const [r, c] of findWinningLine(state.board, winnerSymbol)) {
            const cell = getCell(r, c);
            if (cell) cell.classList.add("win-cell");
        }
        modalBadge.textContent = "VICTORY";
        modalBadge.classList.remove("draw");
        modalTitle.textContent = `${winnerName} (${winnerSymbol}) Wins!`;
        modalSubtitle.textContent = `Aligned 3 in a row in ${state.nMoves} moves.`;
    } else {
        modalBadge.textContent = "DRAW";
        modalBadge.classList.add("draw");
        modalTitle.textContent = "It's a Draw!";
        modalSubtitle.textContent = "All 9 cells are filled with no winner.";
    }
    endModal.classList.remove("hidden");
}

async function executeMove(row, col) {
    if (state.isBusy || state.gameStatus !== "IN PROGRESS") return;
    const active = state.players[state.turnIndex];

    if (hasCppBridge) {
        state.isBusy = true;
        try {
            const moveResponse = await window.cppPlayerMove(row, col);
            if (!moveResponse || moveResponse.goodRequest === false) {
                flashInvalid(row, col);
                return;
            }
            state.board = moveResponse.gameBoard;
            state.nMoves += 1;
            state.gameStatus = moveResponse.gameStatus;
            updateBoard(state.board);

            if (state.gameStatus === "IN PROGRESS") {
                state.turnIndex = 1 - state.turnIndex;
                renderHud();
                maybeTriggerBot();
            } else {
                renderHud();
                showEndModal(state.gameStatus, moveResponse.winner || active.name, active.symbol);
            }
        } finally {
            state.isBusy = false;
        }
        return;
    }

    // Standalone browser fallback
    if (state.board[row][col] !== " ") {
        flashInvalid(row, col);
        return;
    }

    state.board[row][col] = active.symbol;
    state.nMoves += 1;
    updateBoard(state.board);

    if (findWinningLine(state.board, active.symbol).length > 0) {
        state.gameStatus = "WIN";
        renderHud();
        showEndModal("WIN", active.name, active.symbol);
    } else if (state.nMoves >= CELL_COUNT) {
        state.gameStatus = "DRAW";
        renderHud();
        showEndModal("DRAW", "", "");
    } else {
        state.turnIndex = 1 - state.turnIndex;
        renderHud();
        maybeTriggerBot();
    }
}

function maybeTriggerBot() {
    if (state.gameStatus !== "IN PROGRESS") return;
    const active = state.players[state.turnIndex];
    if (active.type !== "BOT") return;

    const valid = [];
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLUMNS; c++) {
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
    updateBoard(state.board);
    renderHud();
    maybeTriggerBot();
}

async function restartGame() {
    if (hasCppBridge && typeof window.cppPlayGame === "function") {
        await window.cppPlayGame(0);
        return;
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

setupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.players = [
        { name: p1NameInput.value.trim() || "Player 1", symbol: "X", type: p1TypeSelect.value },
        { name: p2NameInput.value.trim() || "Player 2", symbol: "O", type: p2TypeSelect.value }
    ];
    startMatch();
});

boardEl.addEventListener("click", (event) => {
    if (state.isBusy || state.gameStatus !== "IN PROGRESS") return;
    if (state.players[state.turnIndex].type === "BOT") return;

    const cell = event.target.closest(".cell");
    if (!cell) return;

    executeMove(Number(cell.dataset.row), Number(cell.dataset.col));
});

btnSetup.addEventListener("click", () => setupModal.classList.remove("hidden"));
btnRestart.addEventListener("click", restartGame);
btnPlayAgain.addEventListener("click", restartGame);
btnMenu.addEventListener("click", backToMenu);
btnSetupMenu.addEventListener("click", backToMenu);
btnModalMenu.addEventListener("click", backToMenu);

updateBoard(state.board);
renderHud();
