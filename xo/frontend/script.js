const board = document.querySelector('.board');

async function boardClickHandler(event) {
    const child = event.target;
    const parent = event.target.parentElement;

    const row = parent.dataset.row;
    const col = child.dataset.col;

    let moveRes = await playerMove(row, col);

    updateState(moveRes);
    
    const newBoard = await getUpdatedBoard();

    updateBoard(newBoard);
}

board.addEventListener('click', boardClickHandler);


//=====================================
// Functions connected to C++
//=====================================

async function playerMove(row, col) {
    let res = await cpp_playerMove(row, col);
    return res;
}

async function getUpdatedBoard() {

    let res = await cpp_getUpdatedBoard();
    // res is the parsed value from the cpp string
    return res;
}

function updateBoard(newBoard) {
    for (let i = 0; i < newBoard.length; i++) {
        for (let j = 0; j < newBoard[0].length; j++) {
            const cell = document.querySelector(`div[data-row='${i}'] > div[data-col='${j}']`);

            cell.innerText = newBoard[i][j];
        }
    }
}

function updateState(stateString) {
    if (stateString === 'IN PROGRESS') {
        return;
    }

    statusMessage = document.querySelector('#status');

    if (stateString === 'WIN') {
        statusMessage.innerText = 'Win';
    }
    else if (stateString === 'DRAW') {
        statusMessage.innerText = 'Draw';
    }

    board.removeEventListener('click', boardClickHandler);
}
