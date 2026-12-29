const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const restartBtn = document.querySelector('#restart-btn');
const returnBtn = document.querySelector('#return-btn');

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
        applyResponseMarks(moveResponse);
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

function applyResponseMarks(moveResponse) {
    document.querySelectorAll('.cell').forEach((cell) => {
        cell.classList.remove('expiring', 'highlight');
    });

    if (!moveResponse || typeof moveResponse !== 'object') {
        return;
    }

    const expiringCoords = [];
    [
        moveResponse.oldestCell,
        moveResponse.expiringCell,
        moveResponse.nextToVanish,
        moveResponse.oldestMark,
        moveResponse.expiringMark
    ].forEach((item) => addCoord(expiringCoords, item));

    if (Array.isArray(moveResponse.expiringCells)) {
        moveResponse.expiringCells.forEach((item) => addCoord(expiringCoords, item));
    }

    expiringCoords.forEach(({ row, col }) => {
        const cell = document.querySelector(
            `div[data-row='${row}'] > div[data-col='${col}']`
        );
        if (cell) {
            cell.classList.add('expiring');
        }
    });

    const highlightSource = moveResponse.highlightCells || moveResponse.highlightedCells;
    if (Array.isArray(highlightSource)) {
        highlightSource.forEach((item) => {
            const coord = normalizeCoord(item);
            if (!coord) {
                return;
            }
            const cell = document.querySelector(
                `div[data-row='${coord.row}'] > div[data-col='${coord.col}']`
            );
            if (cell) {
                cell.classList.add('highlight');
            }
        });
    }
}

function addCoord(list, item) {
    const coord = normalizeCoord(item);
    if (coord) {
        list.push(coord);
    }
}

function normalizeCoord(item) {
    if (!item) {
        return null;
    }

    let row;
    let col;

    if (Array.isArray(item) && item.length >= 2) {
        row = Number(item[0]);
        col = Number(item[1]);
    } else if (typeof item === 'object') {
        row = Number(item.row ?? item.r);
        col = Number(item.col ?? item.c);
    }

    if (!Number.isFinite(row) || !Number.isFinite(col)) {
        return null;
    }

    return { row, col };
}

function updateState(stateString, winner, moveResponse) {
    statusMessage.className = 'status-banner';

    if (stateString === 'IN PROGRESS') {
        const turn = describeTurn(moveResponse);
        statusMessage.innerText = turn ? `Game In Progress! — ${turn}` : 'Game In Progress!';
        return;
    }

    if (stateString === 'WIN' || stateString === 'LOSE') {
        statusMessage.innerText = winner ? `${winner} Wins` : (stateString === 'WIN' ? 'Win' : 'Lose');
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
        cell.classList.remove('expiring', 'highlight');
    });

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
