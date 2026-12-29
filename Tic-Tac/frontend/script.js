const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const restartBtn = document.querySelector('#restart-btn');
const returnBtn = document.querySelector('#return-btn');

let selected = null;
let busy = false;
let gameOver = false;

async function boardClickHandler(event) {
    const cell = event.target.closest('.cell');
    if (!cell || busy || gameOver) {
        return;
    }

    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    const value = (cell.dataset.val || '').trim();

    if (!selected) {
        if (value) {
            selectCell(cell, row, col);
            return;
        }

        // If the board already contains tokens, this is a movement game and the
        // player must select a token first. Otherwise allow direct placement via
        // the standard two-argument move call.
        if (board.querySelector('.cell[data-val]')) {
            statusMessage.innerText = 'Select one of your tokens first.';
            statusMessage.className = 'status-banner';
            return;
        }

        await submitMove({ row, col });
        return;
    }

    if (value) {
        clearSelection();
        selectCell(cell, row, col);
        return;
    }

    const from = selected;
    clearSelection();
    await submitMove({ row, col }, from);
}

board.addEventListener('click', boardClickHandler);

function selectCell(cell, row, col) {
    selected = { row, col };
    cell.classList.add('selected');
    statusMessage.innerText = 'Token selected. Choose an empty destination.';
    statusMessage.className = 'status-banner';
}

function clearSelection() {
    if (!selected) {
        return;
    }

    const oldCell = document.querySelector(
        `div[data-row='${selected.row}'] > div[data-col='${selected.col}']`
    );

    if (oldCell) {
        oldCell.classList.remove('selected');
    }

    selected = null;
}

async function submitMove(to, from) {
    busy = true;

    try {
        const moveResponse = from
            ? await cppPlayerMove(from.row, from.col, to.row, to.col)
            : await cppPlayerMove(to.row, to.col);

        if (!moveResponse || moveResponse.goodRequest == false) {
            statusMessage.innerText = from
                ? 'Invalid move. Select a token and try again.'
                : 'Move rejected by the game backend.';
            statusMessage.className = 'status-banner error';
            return;
        }

        updateBoard(moveResponse.gameBoard);
        updateState(moveResponse.gameStatus, moveResponse.winner, moveResponse);
    } catch (error) {
        statusMessage.innerText = 'Game backend not connected.';
        statusMessage.className = 'status-banner error';
    } finally {
        busy = false;
    }
}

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
    clearSelection();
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

    clearSelection();

    if (window.WinLine) {
        window.WinLine.clear(board);
    }

    updateBoard([
        ['O', 'X', 'O', 'X'],
        [' ', ' ', ' ', ' '],
        [' ', ' ', ' ', ' '],
        ['X', 'O', 'X', 'O']
    ]);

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
