const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const scoreS = document.querySelector('#score-s');
const scoreU = document.querySelector('#score-u');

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
    updateScores(moveResponse);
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

function updateScores(moveResponse) {
    if (moveResponse.scoreS !== undefined) {
        scoreS.innerText = `Player S: ${moveResponse.scoreS}`;
    }
    if (moveResponse.scoreU !== undefined) {
        scoreU.innerText = `Player U: ${moveResponse.scoreU}`;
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

    board.removeEventListener('click', boardClickHandler);
}
