const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');

async function boardClickHandler(event) {
    const cell = event.target.closest('.col');
    if (!cell) {
        return;
    }

    const row = -1; // Connect 4 uses gravity; the backend picks the lowest available row.
    const col = Number(cell.dataset.col);

    let moveResponse = await cppPlayerMove(row, col);

    if (!moveResponse || moveResponse.goodRequest == false) {
        return;
    }

    updateBoard(moveResponse.gameBoard);
    updateState(moveResponse.gameStatus, moveResponse.winner);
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

function updateState(stateString, winner) {
    if (stateString === 'IN PROGRESS') {
        statusMessage.innerText = 'In Progress';
        return;
    }

    if (stateString === 'WIN') {
        statusMessage.innerText = winner ? `${winner} Wins` : 'Win';
    }
    else if (stateString === 'DRAW') {
        statusMessage.innerText = 'Draw';
    }
    else if (stateString === 'LOSE') {
        statusMessage.innerText = winner ? `${winner} Wins` : 'Lose';
    }

    board.removeEventListener('click', boardClickHandler);
}
