(function () {
    ArcadeCore.register({
        id: "obstacles",
        title: "Obstacles XO",
        tabLabel: "Obstacles XO",
        badge: "6x6",
        tag: "OBSTACLES",
        size: 6,
        maxMoves: null,
        cppGameId: 1,
        description: "Align 4 in a row while 2 random cells lock into obstacles every round.",
        setupDesc: "Place X or O on the 6×6 grid. Every round (2 moves), 2 random empty cells turn into permanent obstacles.",
        rule: "Align 4 in a row on the 6×6 board! Every 2 moves, 2 random empty cells become blocked obstacles.",
        preview: {
            type: "grid", size: 4,
            cells: [
                ["x", "X"], null, ["obs", ""], null,
                null, ["o", "O"], null, ["x", "X"],
                ["obs", ""], null, ["o", "O"], null,
                null, ["x", "X"], null, ["obs", ""]
            ]
        },
        createState() {
            return { board: Array.from({ length: 6 }, () => Array(6).fill(" ")) };
        },
        formatMeta(s) {
            const obs = s.board.flat().filter((v) => v === "#").length;
            return `Moves: ${s.nMoves} · Obstacles: ${obs}`;
        },
        findWinLine(board, symbol) {
            return ArcadeCore.findLine(board, symbol, 4);
        },
        applyMove(r, c, runner) {
            const s = runner.state;
            if (s.board[r][c] !== " ") return runner.flashInvalid(r, c);
            const active = s.players[s.turnIndex];
            s.board[r][c] = active.symbol;
            s.nMoves += 1;

            if (s.nMoves % 2 === 0) {
                for (let i = 0; i < 2; i++) {
                    const empty = ArcadeCore.emptyCells(s.board);
                    if (empty.length === 0) break;
                    const [or, oc] = empty[Math.floor(Math.random() * empty.length)];
                    s.board[or][oc] = "#";
                }
            }

            const line = ArcadeCore.findLine(s.board, active.symbol, 4);
            if (line.length > 0) {
                runner.finish("WIN", "VICTORY", `${active.name} (${active.symbol}) Wins!`, `Aligned 4 in a row in ${s.nMoves} moves.`, line, "win-cell");
            } else if (ArcadeCore.emptyCells(s.board).length === 0) {
                runner.finish("DRAW", "DRAW", "It's a Draw!", "The 6×6 board is full with no 4-in-a-row.");
            } else {
                runner.nextTurn();
            }
        }
    });
})();
