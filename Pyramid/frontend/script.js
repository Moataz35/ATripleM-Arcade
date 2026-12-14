(function () {
    const LAYOUT = [[2], [1, 2, 3], [0, 1, 2, 3, 4]];
    const WIN_LINES = [
        [[0, 2], [1, 2], [2, 2]],
        [[0, 2], [1, 1], [2, 0]],
        [[0, 2], [1, 3], [2, 4]],
        [[1, 1], [1, 2], [1, 3]],
        [[2, 0], [2, 1], [2, 2]],
        [[2, 1], [2, 2], [2, 3]],
        [[2, 2], [2, 3], [2, 4]]
    ];

    function findWinLine(board, symbol) {
        return WIN_LINES.find((line) => line.every(([r, c]) => board[r][c] === symbol)) || [];
    }

    ArcadeCore.register({
        id: "pyramid",
        title: "Pyramid XO",
        tabLabel: "Pyramid XO",
        badge: "3×5",
        tag: "PYRAMID",
        size: "pyramid",
        maxMoves: 9,
        cppGameId: 0,
        description: "Place marks on a 1-3-5 pyramid. Align 3 along a row or diagonal to win.",
        setupDesc: "Take turns placing X and O on the pyramid. First player to align 3 in a row wins!",
        rule: "Align 3 matching marks along any row or diagonal of the 1-3-5 pyramid.",
        preview: {
            type: "pyramid",
            rows: [
                [["x", "X"]],
                [["", ""], ["o", "O"], ["", ""]],
                [["o", "O"], ["", ""], ["x", "X"], ["", ""], ["o", "O"]]
            ]
        },
        createState() {
            return {
                board: [
                    ["#", "#", " ", "#", "#"],
                    ["#", " ", " ", " ", "#"],
                    [" ", " ", " ", " ", " "]
                ]
            };
        },
        buildBoard(boardEl) {
            boardEl.className = "board pyramid";
            LAYOUT.forEach((cols, r) => {
                const row = document.createElement("div");
                row.className = "pyramid-row";
                cols.forEach((c) => {
                    const cell = document.createElement("div");
                    cell.className = "cell";
                    cell.dataset.row = String(r);
                    cell.dataset.col = String(c);
                    cell.setAttribute("role", "gridcell");
                    row.appendChild(cell);
                });
                boardEl.appendChild(row);
            });
        },
        findWinLine,
        applyMove(r, c, runner) {
            const s = runner.state;
            if (s.board[r][c] !== " ") return runner.flashInvalid(r, c);
            const active = s.players[s.turnIndex];
            s.board[r][c] = active.symbol;
            s.nMoves += 1;

            const line = findWinLine(s.board, active.symbol);
            if (line.length > 0) {
                runner.finish("WIN", "VICTORY", `${active.name} (${active.symbol}) Wins!`, `Aligned 3 in a row in ${s.nMoves} moves.`, line, "win-cell");
            } else if (s.nMoves >= 9) {
                runner.finish("DRAW", "DRAW", "It's a Draw!", "All 9 cells filled with no winner.");
            } else {
                runner.nextTurn();
            }
        }
    });
})();
