const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const restartBtn = document.querySelector('#restart-btn');

async function boardClickHandler(event) {
    if (!event.target.classList.contains('cell') || event.target.classList.contains('invalid')) {
        return;
    }

    const child = event.target;
    const parent = child.parentElement;

    const row = Number(parent.dataset.row);
    const col = Number(child.dataset.col);

    let playerMove = await playerMove(row, col);
    updateState(playerMove);
    
    const newBoard = await getUpdatedBoard();
    updateBoard(newBoard);
}

board.addEventListener('click', boardClickHandler);

restartBtn.addEventListener('click', async () => {
    const freshBoard = await cppRestartGame();
    updateBoard(freshBoard);
    statusMessage.innerText = 'Game In Progress';
    board.addEventListener('click', boardClickHandler);
});

//=====================================
// Functions connected to C++
//=====================================

async function playerMove(row, col) {
    let res = await cpp_playerMove(row, col);
    return res;
}

async function getUpdatedBoard() {
    let res = await cpp_getUpdatedBoard();
    return res;
}

function updateBoard(newBoard) {
    for (let i = 0; i < newBoard.length; i++) {
        for (let j = 0; j < newBoard[0].length; j++) {
            const cell = document.querySelector(`div[data-row='${i}'] > div[data-col='${j}']`);
            const val = newBoard[i][j].trim();

            cell.innerText = val;
            cell.dataset.val = val;
        }
    }
}

function updateState(stateString) {
    if (stateString === 'IN PROGRESS') {
        return;
    }

    if (stateString === 'WIN') {
        statusMessage.innerText = 'Win';
    }
    else if (stateString === 'DRAW') {
        statusMessage.innerText = 'Draw';
    }

    board.removeEventListener('click', boardClickHandler);
}