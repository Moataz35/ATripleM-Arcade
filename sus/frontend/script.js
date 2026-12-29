const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const scoreSEl = document.querySelector('#score-s');
const scoreUEl = document.querySelector('#score-u');
const restartBtn = document.querySelector('#restart-btn');
const returnBtn = document.querySelector('#return-btn');

let prevBoard = [
    ['', '', ''],
    ['', '', ''],
    ['', '', '']
];
const scores = { S: 0, U: 0 };

async function boardClickHandler(event) {
    const child = event.target;
    const parent = event.target.parentElement;

    if (!child.dataset.col || !parent || !parent.dataset.row) {
        return;
    }

    const row = Number(parent.dataset.row);
    const col = Number(child.dataset.col);

    let moveResponse = await cppPlayerMove(row, col);

    if (moveResponse.goodRequest == false) {
        return;
    }

    updateScores(moveResponse.gameBoard, row, col);
    updateBoard(moveResponse.gameBoard);
    updateState(moveResponse.gameStatus, moveResponse.winner, moveResponse);
}

board.addEventListener('click', boardClickHandler);

function isSUS(a, b, c) {
    return a === 'S' && b === 'U' && c === 'S';
}

function countSUSThrough(grid, r, c) {
    let points = 0;
    if (isSUS(grid[r][0], grid[r][1], grid[r][2])) points++;
    if (isSUS(grid[0][c], grid[1][c], grid[2][c])) points++;
    if (r === c && isSUS(grid[0][0], grid[1][1], grid[2][2])) points++;
    if (r + c === 2 && isSUS(grid[0][2], grid[1][1], grid[2][0])) points++;
    return points;
}

function updateScores(newBoard, clickedRow, clickedCol) {
    const normalized = newBoard.map((r) => r.map((v) => String(v || '').trim().toUpperCase()));
    const tracked = prevBoard.map((r) => r.slice());

    const applyMove = (r, c) => {
        const sym = normalized[r][c];
        if ((sym === 'S' || sym === 'U') && tracked[r][c] === '') {
            tracked[r][c] = sym;
            scores[sym] += countSUSThrough(tracked, r, c);
        }
    };

    applyMove(clickedRow, clickedCol);

    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
            applyMove(r, c);
        }
    }

    prevBoard = normalized;
    scoreSEl.innerText = scores.S;
    scoreUEl.innerText = scores.U;
}

function updateBoard(newBoard) {
    for (let i = 0; i < newBoard.length; i++) {
        for (let j = 0; j < newBoard[0].length; j++) {
            const cell = document.querySelector(
                `div[data-row='${i}'] > div[data-col='${j}']`
            );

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

    prevBoard = [
        ['', '', ''],
        ['', '', ''],
        ['', '', '']
    ];
    scores.S = 0;
    scores.U = 0;
    scoreSEl.innerText = '0';
    scoreUEl.innerText = '0';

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
