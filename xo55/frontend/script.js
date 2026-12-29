const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const restartBtn = document.querySelector('#restart-btn');
const returnBtn = document.querySelector('#return-btn');
const metaStrip = document.querySelector('#meta-strip');
const scoreXEl = document.querySelector('#score-x');
const scoreOEl = document.querySelector('#score-o');

let busy = false;
let gameOver = false;

async function boardClickHandler(event) {
    const cell = event.target.closest('.cell');
    if (!cell || busy || gameOver || cell.dataset.val) {
        return;
    }

    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);

    busy = true;
    try {
        const moveResponse = await cppPlayerMove(row, col);

        if (!moveResponse || moveResponse.goodRequest == false) {
            return;
        }

        updateBoard(moveResponse.gameBoard);
        updateOptionalInfo(moveResponse);
        updateState(moveResponse.gameStatus, moveResponse.winner, moveResponse);
    } catch (error) {
        statusMessage.innerText = 'Game backend not connected.';
        statusMessage.className = 'status-banner error';
    } finally {
        busy = false;
    }
}

board.addEventListener('click', boardClickHandler);

function updateBoard(newBoard) {
    if (!Array.isArray(newBoard)) {
        return;
    }

    for (let i = 0; i < newBoard.length; i++) {
        for (let j = 0; j < newBoard[i].length; j++) {
            const cell = document.querySelector(
                `div[data-row='${i}'] > div[data-col='${j}']`
            );

            if (!cell) {
                continue;
            }

            const value = String(newBoard[i][j] ?? '').trim();
            cell.innerText = value;

            if (value) {
                cell.dataset.val = value;
                cell.setAttribute('aria-label', `Row ${i + 1}, Column ${j + 1}, ${value}`);
            } else {
                delete cell.dataset.val;
                cell.setAttribute('aria-label', `Row ${i + 1}, Column ${j + 1}, empty`);
            }
        }
    }
}

function updateState(stateString, winner, moveResponse) {
    statusMessage.className = 'status-banner';

    if (stateString === 'IN PROGRESS') {
        const turn = describeTurn(moveResponse);
        statusMessage.innerText = turn ? `Game In Progress! — ${turn}` : 'Game In Progress!';
        return;
    }

    if (stateString === 'WIN' || stateString === 'LOSE') {
        statusMessage.innerText = winner ? `${winner} Wins` : 'Game Over';
        statusMessage.classList.add('win');
        if (window.WinLine && moveResponse && Array.isArray(moveResponse.winningLines)) {
            window.WinLine.draw(board, moveResponse.winningLines, { lineType: moveResponse.lineType });
        }
    } else if (stateString === 'DRAW') {
        statusMessage.innerText = 'Draw';
        statusMessage.classList.add('draw');
    }

    gameOver = true;
    board.removeEventListener('click', boardClickHandler);
}

function updateOptionalInfo(moveResponse) {
    if (!moveResponse || typeof moveResponse !== 'object') {
        return;
    }

    const scoreX = pickNumber(moveResponse, [
        'scoreX', 'xScore', 'xSequences', 'score1', 'player1Score'
    ]);
    const scoreO = pickNumber(moveResponse, [
        'scoreO', 'oScore', 'oSequences', 'score2', 'player2Score'
    ]);

    if (scoreX === null && scoreO === null) {
        return;
    }

    metaStrip.hidden = false;
    scoreXEl.innerText = scoreX === null ? '\u2014' : scoreX;
    scoreOEl.innerText = scoreO === null ? '\u2014' : scoreO;
}

function describeTurn(moveResponse) {
    if (!moveResponse || typeof moveResponse !== 'object') {
        return '';
    }

    const symbol = pickString(moveResponse, [
        'currentSymbol', 'symbol', 'turnSymbol', 'nextSymbol'
    ]).toUpperCase();
    const player = pickString(moveResponse, [
        'currentPlayer', 'turnPlayer', 'activePlayer', 'nextPlayer'
    ]);

    if (player && symbol) {
        return `${player} (${symbol})`;
    }
    if (player) {
        return player;
    }
    if (symbol) {
        return `${symbol}'s turn`;
    }
    return '';
}

function pickNumber(source, keys) {
    for (const key of keys) {
        if (source[key] !== undefined && source[key] !== null && source[key] !== '') {
            const value = Number(source[key]);
            if (Number.isFinite(value)) {
                return value;
            }
        }
    }
    return null;
}

function pickString(source, keys) {
    for (const key of keys) {
        if (typeof source[key] === 'string' && source[key].trim() !== '') {
            return source[key].trim();
        }
    }
    return '';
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
        delete cell.dataset.val;
    });

    metaStrip.hidden = true;
    scoreXEl.innerText = '\u2014';
    scoreOEl.innerText = '\u2014';
    statusMessage.innerText = 'Game In Progress!';
    statusMessage.className = 'status-banner';
    busy = false;
    gameOver = false;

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
