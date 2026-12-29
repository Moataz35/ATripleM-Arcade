const board = document.querySelector('.board');
const statusMessage = document.querySelector('#status');
const restartBtn = document.querySelector('#restart-btn');
const returnBtn = document.querySelector('#return-btn');

const ROWS = 6;
const COLS = 7;

let prevBoard = createEmptyBoard();
let isAnimating = false;
let animToken = 0;

function createEmptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(''));
}

function normalizeBoard(matrix) {
    return matrix.map((row) => row.map((v) => String(v ?? '').trim()));
}

function getCell(row, col) {
    return document.querySelector(`div[data-row='${row}'] > div[data-col='${col}']`);
}

function clearColHover() {
    board.querySelectorAll('.cell.col-hover').forEach((c) => c.classList.remove('col-hover'));
}

board.addEventListener('mouseover', (event) => {
    const cell = event.target.closest('.cell');
    clearColHover();
    if (!cell || isAnimating) return;
    const col = cell.dataset.col;
    if (col === undefined) return;
    board.querySelectorAll(`.cell[data-col='${col}']`).forEach((c) => c.classList.add('col-hover'));
});

board.addEventListener('mouseleave', clearColHover);

async function boardClickHandler(event) {
    if (isAnimating) {
        return;
    }

    const child = event.target;
    const parent = event.target.parentElement;

    if (!child.dataset.col || !parent || !parent.dataset.row) {
        return;
    }

    const row = -1;
    const col = Number(child.dataset.col);

    isAnimating = true;
    const myToken = animToken;

    let moveResponse;
    try {
        moveResponse = await cppPlayerMove(row, col);
    } catch (error) {
        isAnimating = false;
        return;
    }

    if (!moveResponse || moveResponse.goodRequest == false) {
        isAnimating = false;
        return;
    }

    const nextBoard = normalizeBoard(moveResponse.gameBoard);
    const drops = findNewPieces(prevBoard, nextBoard, col);

    if (drops.length > 0) {
        for (let i = 0; i < drops.length; i++) {
            if (myToken !== animToken) {
                return;
            }
            const piece = drops[i];
            await dropPiece(piece.row, piece.col, piece.val, myToken);
            if (myToken !== animToken) {
                return;
            }
            const targetCell = getCell(piece.row, piece.col);
            if (targetCell) {
                targetCell.innerText = piece.val;
                targetCell.dataset.val = piece.val;
            }
            if (i < drops.length - 1) {
                await new Promise((resolve) => window.setTimeout(resolve, 110));
            }
        }
    } else {
        updateBoard(moveResponse.gameBoard);
    }

    if (myToken !== animToken) {
        return;
    }

    prevBoard = nextBoard;
    isAnimating = false;
    updateState(moveResponse.gameStatus, moveResponse.winner, moveResponse);
}

board.addEventListener('click', boardClickHandler);

function findNewPieces(oldBoard, newBoard, clickedCol) {
    const clickedDrops = [];
    const otherDrops = [];

    for (let r = 0; r < newBoard.length; r++) {
        for (let c = 0; c < newBoard[r].length; c++) {
            const oldVal = (oldBoard[r] && oldBoard[r][c]) ? oldBoard[r][c] : '';
            const newVal = newBoard[r][c];
            if (oldVal === '' && newVal !== '') {
                const entry = { row: r, col: c, val: newVal };
                if (c === clickedCol) {
                    clickedDrops.push(entry);
                } else {
                    otherDrops.push(entry);
                }
            }
        }
    }

    // If human and AI dropped in the same column, lower row landed first (human).
    clickedDrops.sort((a, b) => b.row - a.row);
    otherDrops.sort((a, b) => b.row - a.row);

    return clickedDrops.concat(otherDrops);
}

function dropPiece(targetRow, col, val, myToken) {
    return new Promise((resolve) => {
        const targetCell = getCell(targetRow, col);
        if (!targetCell) {
            resolve();
            return;
        }

        const boardRect = board.getBoundingClientRect();
        const targetRect = targetCell.getBoundingClientRect();

        const startTop = -targetRect.height - 6;
        const endTop = targetRect.top - boardRect.top;
        const distance = endTop - startTop;

        const disc = document.createElement('div');
        disc.className = 'falling-piece';
        disc.dataset.val = val;
        disc.innerText = val;
        disc.style.left = `${targetRect.left - boardRect.left}px`;
        disc.style.top = `${startTop}px`;
        disc.style.width = `${targetRect.width}px`;
        disc.style.height = `${targetRect.height}px`;

        board.appendChild(disc);

        const duration = Math.max(240, Math.min(540, Math.round(180 + Math.sqrt(Math.max(0, distance)) * 18)));

        if (typeof disc.animate === 'function') {
            const bounce = Math.min(10, Math.max(4, targetRect.height * 0.14));
            const anim = disc.animate(
                [
                    { transform: 'translateY(0px)', offset: 0, easing: 'cubic-bezier(0.32, 0, 0.67, 0)' },
                    { transform: `translateY(${distance}px)`, offset: 0.78, easing: 'cubic-bezier(0.33, 1, 0.68, 1)' },
                    { transform: `translateY(${distance - bounce}px)`, offset: 0.89, easing: 'cubic-bezier(0.32, 0, 0.67, 0)' },
                    { transform: `translateY(${distance}px)`, offset: 1 }
                ],
                {
                    duration,
                    fill: 'forwards'
                }
            );

            anim.onfinish = () => {
                disc.remove();
                resolve();
            };
            anim.oncancel = () => {
                disc.remove();
                resolve();
            };
        } else {
            disc.style.transition = `transform ${duration}ms cubic-bezier(0.32, 0, 0.67, 0)`;
            void disc.getBoundingClientRect();
            disc.style.transform = `translateY(${distance}px)`;
            window.setTimeout(() => {
                if (myToken === animToken || disc.isConnected) {
                    disc.remove();
                }
                resolve();
            }, duration + 20);
        }
    });
}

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

    clearColHover();
    board.removeEventListener('click', boardClickHandler);
}

async function restartGameHandler() {
    if (typeof cppRestartGame === 'function') {
        const res = await cppRestartGame();
        if (res && res.goodRequest === false) {
            return;
        }
    }

    animToken++;
    isAnimating = false;
    prevBoard = createEmptyBoard();

    board.querySelectorAll('.falling-piece').forEach((el) => el.remove());

    if (window.WinLine) {
        window.WinLine.clear(board);
    }

    document.querySelectorAll('.cell').forEach((cell) => {
        cell.innerText = '';
        cell.dataset.val = '';
    });

    clearColHover();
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
