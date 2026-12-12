const boardEl = document.getElementById("board");
const currentPlayerEl = document.getElementById("current-player");
const restartBtn = document.getElementById("restart-btn");
const resultModal = document.getElementById("result-modal");
const resultTitle = document.getElementById("result-title");
const resultMessage = document.getElementById("result-message");
const playAgainBtn = document.getElementById("play-again-btn");

function isInsideDiamond(r, c) {
    return Math.abs(r - 3) + Math.abs(c - 3) <= 3;
}

function render(state) {
    currentPlayerEl.textContent = state.currentPlayer;
    currentPlayerEl.className = state.currentPlayer === "X" ? "player-x" : "player-o";

    boardEl.innerHTML = "";

    for (let r = 0; r < state.board.length; r++) {
        for (let c = 0; c < state.board[r].length; c++) {
            const val = state.board[r][c];

            const cell = document.createElement("button");
            cell.className = "cell";

            if(!isInsideDiamond(r, c) || val ==="*" ){
                cell.classList.add("invalid");
                cell.disabled =  true;
                boardEl.appendChild(cell);
                continue;
            }

            if (val === "X") {
                cell.textContent = "X";
                cell.classList.add("x");
                cell.disabled = true;
            } else if (val === "O") {
                cell.textContent = "O";
                cell.classList.add("o");
                cell.disabled = true;
            } else if(val ==="#"){
                cell.textContent = "#";
                cell.classList.add("hidden-mark");
                cell.disabled = true;
            }

            if (state.status !== "playing") {
                cell.disabled = true;
            }

            cell.addEventListener("click", () => handleCellClick(r, c));

            boardEl.appendChild(cell);
        }
    }

    if (state.status === "win") {
        resultTitle.textContent = "Game Over!";
        resultMessage.textContent = `Player ${state.winner} Wins!`;
        resultModal.classList.remove("hidden");

    } else if (state.status === "draw") {
        resultTitle.textContent = "Draw!";
        resultMessage.textContent = "Nobody Wins!";
        resultModal.classList.remove("hidden");

    } else {
        resultModal.classList.add("hidden");
    }
}


async function handleCellClick(r, c) {
    const newState = await window.cpp_makeMove(r, c);
    render(newState);
}

async function handleRestart() {
    const newState = await window.cpp_resetGame();
    render(newState);
}

restartBtn.addEventListener("click", handleRestart);
playAgainBtn.addEventListener("click", handleRestart);

window.addEventListener("DOMContentLoaded", handleRestart);

