const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const letterInput = document.querySelector('#letter-input');
const restartBtn = document.querySelector('#restart-btn');
const returnBtn = document.querySelector('#return-btn');

letterInput.addEventListener('input', () => {
    const cleaned = letterInput.value.replace(/[^a-zA-Z]/g, '').toUpperCase();
    letterInput.value = cleaned.slice(0, 1);
});

async function boardClickHandler(event) {
    const child = event.target;
    const parent = event.target.parentElement;

    if (!child.dataset.col || !parent || !parent.dataset.row) {
        return;
    }

    const letter = letterInput.value.trim().toUpperCase();
    if (!/^[A-Z]$/.test(letter)) {
        statusMessage.innerText = 'Enter a letter (A–Z) first';
        letterInput.focus();
        return;
    }

    const row = parent.dataset.row;
    const col = child.dataset.col;

    let moveResponse = await cppPlayerMove(Number(row), Number(col), letter);

    if (moveResponse.goodRequest == false) {
        return;
    }

    letterInput.value = '';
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

            cell.innerText = newBoard[i][j].trim().toUpperCase();
        }
    }
}

function updateState(stateString, winner, moveResponse) {
    if (stateString === 'IN PROGRESS') {
        const player = moveResponse && moveResponse.currentPlayer;
        statusMessage.innerText = player ? `${player}'s Turn` : 'Game In Progress!';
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
    });

    letterInput.value = '';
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
