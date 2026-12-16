const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');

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

    updateState(moveResponse.gameStatus);
}
board.addEventListener('click', boardClickHandler);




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


    if (stateString === 'WIN') {
        statusMessage.innerText = 'Win';
    }
    else if (stateString === 'DRAW') {
        statusMessage.innerText = 'Draw';
    }

    board.removeEventListener('click', boardClickHandler);
}
