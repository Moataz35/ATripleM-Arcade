const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const restartBtn = document.querySelector('#restart-btn');
const returnBtn = document.querySelector('#return-btn');

async function boardClickHandler(event) {
    const child = event.target;
    const parent = event.target.parentElement;

    if (!child.dataset.col || !parent || !parent.dataset.row) {
        return;
    }

    const row = parent.dataset.row;
    const col = child.dataset.col;

    let moveResponse = await cppPlayerMove(Number(row), Number(col));

    if (moveResponse.goodRequest == false) {
        return;
    }

    updateBoard(moveResponse.gameBoard);

    updateState(moveResponse.gameStatus, moveResponse.winner, moveResponse);
}

board.addEventListener('click', boardClickHandler);

function updateBoard(newBoard) {
    for (let i = 0; i < newBoard.length; i++) {
        for (let j = 0; j < newBoard[0].length; j++) {
            const cell = document.querySelector(
                `div[data-row='${i}'] > div[data-col='${j}']`
            );
            if (!cell) {
                continue;
            }

            cell.innerText = newBoard[i][j];
            cell.dataset.val = newBoard[i][j].trim();
        }
    }
}

function updateState(stateString, winner, moveResponse) {
    if (stateString === 'IN PROGRESS') {
        const player = moveResponse && moveResponse.currentPlayer;
        const symbol = moveResponse && moveResponse.currentSymbol && moveResponse.currentSymbol.trim();
        if (player) {
            statusMessage.innerText = symbol ? `${player}'s Turn (${symbol})` : `${player}'s Turn`;
        }
        return;
    }

    if (stateString === 'WIN' || stateString === 'LOSE') {
        statusMessage.innerText = winner ? `${winner} Wins!` : 'Win';
        statusMessage.classList.add('win');
        if (window.WinLine && moveResponse && Array.isArray(moveResponse.winningLines)) {
            window.WinLine.draw(board, moveResponse.winningLines, { lineType: moveResponse.lineType });
        }
    }
    else if (stateString === 'DRAW') {
        statusMessage.innerText = 'Draw';
        statusMessage.classList.add('draw');
    }

    board.removeEventListener('click', boardClickHandler);
}

async function restartGameHandler() {
    if (typeof cppRestartGame === 'function') {
        const res = await cppRestartGame();
        if (res && res.goodRequest === false) {
            return;
        }
    }

    if (window.WinLine) {
        window.WinLine.clear(board);
    }

    document.querySelectorAll('.cell').forEach((cell) => {
        cell.innerText = '';
        cell.dataset.val = '';
    });

    statusMessage.innerText = 'Game In Progress!';
    statusMessage.classList.remove('win', 'draw');

    board.removeEventListener('click', boardClickHandler);
    board.addEventListener('click', boardClickHandler);
}

restartBtn.addEventListener('click', restartGameHandler);

async function returnMenuHandler() {
    if (typeof cppChangeFile === 'function') {
        await cppChangeFile('app/index.html');
        return;
    }

    window.location.href = '../../app/index.html';
}

returnBtn.addEventListener('click', returnMenuHandler);
