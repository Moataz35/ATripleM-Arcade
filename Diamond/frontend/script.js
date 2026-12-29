const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const restartBtn = document.querySelector('#restart-btn');
const returnBtn = document.querySelector('#return-btn');

let busy = false;
let gameOver = false;

async function boardClickHandler(event) {
    const cell = event.target.closest('.cell');
    if (!cell || cell.classList.contains('invalid') || busy || gameOver || cell.dataset.val) {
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
        applyHighlights(moveResponse);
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

            const raw = String(newBoard[i][j] ?? '').trim();
            const isInactiveMarker = raw === '*' || raw === '#';

            if (cell.dataset.inactive === 'true' || isInactiveMarker) {
                cell.classList.add('invalid');
                cell.innerText = '';
                delete cell.dataset.val;
                continue;
            }

            cell.classList.remove('invalid');
            cell.innerText = raw;
            cell.setAttribute(
                'aria-label',
                raw
                    ? `Row ${i + 1}, Column ${j + 1}, ${raw}`
                    : `Row ${i + 1}, Column ${j + 1}, empty`
            );

            if (raw) {
                cell.dataset.val = raw;
            } else {
                delete cell.dataset.val;
            }
        }
    }
}

function applyHighlights(moveResponse) {
    document.querySelectorAll('.cell').forEach((cell) => {
        cell.classList.remove('highlight');
    });

    if (!moveResponse || typeof moveResponse !== 'object') {
        return;
    }

    const highlighted = collectHighlightCoords(moveResponse);

    highlighted.forEach(({ row, col }) => {
        const cell = document.querySelector(
            `div[data-row='${row}'] > div[data-col='${col}']`
        );
        if (cell && !cell.classList.contains('invalid')) {
            cell.classList.add('highlight');
        }
    });
}

function collectHighlightCoords(moveResponse) {
    const coords = [];
    const seen = new Set();

    function addCoord(item) {
        if (!item) {
            return;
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
            return;
        }

        const key = `${row},${col}`;
        if (!seen.has(key)) {
            seen.add(key);
            coords.push({ row, col });
        }
    }

    function addSource(source) {
        if (!Array.isArray(source)) {
            return;
        }

        source.forEach((item) => {
            if (!item) {
                return;
            }

            if (Array.isArray(item)) {
                if (item.length >= 2 && typeof item[0] === 'number') {
                    addCoord(item);
                } else {
                    item.forEach(addCoord);
                }
                return;
            }

            if (typeof item === 'object' && Array.isArray(item.cells)) {
                item.cells.forEach(addCoord);
                return;
            }

            addCoord(item);
        });
    }

    addSource(moveResponse.highlightCells);
    addSource(moveResponse.highlightedCells);
    addSource(moveResponse.winningCells);
    addSource(moveResponse.completedLines);
    addSource(moveResponse.winningLines);

    return coords;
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
        cell.classList.remove('highlight');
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
