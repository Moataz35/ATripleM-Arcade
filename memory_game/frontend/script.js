const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const restartBtn = document.querySelector('#restart-btn');
const returnBtn = document.querySelector('#return-btn');

let revealSession = 0;

function getCell(row, col) {
    return document.querySelector(`div[data-row='${row}'] > div[data-col='${col}']`);
}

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

    if (moveResponse.gameStatus === 'IN PROGRESS') {
        updateBoard(moveResponse.gameBoard);
        updateState(moveResponse.gameStatus, moveResponse.winner, moveResponse);
        return;
    }

    // Game ended: lock board immediately, flip all cards open, then draw the win line.
    board.removeEventListener('click', boardClickHandler);
    updateState(moveResponse.gameStatus, moveResponse.winner, moveResponse);
    await revealAllCards(moveResponse.gameBoard, revealSession);

    if (
        (moveResponse.gameStatus === 'WIN' || moveResponse.gameStatus === 'LOSE') &&
        window.WinLine &&
        Array.isArray(moveResponse.winningLines)
    ) {
        window.WinLine.draw(board, moveResponse.winningLines, { lineType: moveResponse.lineType });
    }
}

board.addEventListener('click', boardClickHandler);

function updateBoard(newBoard) {
    for (let i = 0; i < newBoard.length; i++) {
        for (let j = 0; j < newBoard[0].length; j++) {
            const cell = getCell(i, j);
            if (!cell) continue;

            cell.innerText = newBoard[i][j];
            cell.dataset.val = newBoard[i][j].trim();
        }
    }
}

function wait(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function revealAllCards(finalBoard, session) {
    const flipPromises = [];
    let delayIndex = 0;

    for (let i = 0; i < finalBoard.length; i++) {
        for (let j = 0; j < finalBoard[i].length; j++) {
            const cell = getCell(i, j);
            if (!cell) continue;

            const value = String(finalBoard[i][j] ?? '').trim();
            if (!value) {
                cell.innerText = '';
                cell.dataset.val = '';
                continue;
            }

            const delay = delayIndex * 65;
            delayIndex++;

            flipPromises.push((async () => {
                await wait(delay);
                if (session !== revealSession) return;

                cell.classList.remove('flip-in');
                cell.classList.add('flip-out');

                await wait(180);
                if (session !== revealSession) return;

                cell.innerText = value;
                cell.dataset.val = value;
                cell.classList.add('revealed');
                cell.classList.remove('flip-out');
                cell.classList.add('flip-in');

                await wait(220);
                if (session !== revealSession) return;
                cell.classList.remove('flip-in');
            })());
        }
    }

    await Promise.all(flipPromises);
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

    revealSession++;

    if (window.WinLine) {
        window.WinLine.clear(board);
    }

    document.querySelectorAll('.cell').forEach((cell) => {
        cell.innerText = '';
        cell.dataset.val = '';
        cell.classList.remove('flip-out', 'flip-in', 'revealed');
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
