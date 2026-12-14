(function () {
    ArcadeCore.register({
        id: "xo",
        title: "Classic XO",
        tabLabel: "Classic XO",
        badge: "3x3",
        tag: "CLASSIC",
        size: 3,
        maxMoves: 9,
        cppGameId: 0,
        description: "Standard 3×3 grid. Align 3 matching marks in any line to win.",
        setupDesc: "Take turns placing X and O on the 3×3 grid. First player to align 3 in a row wins!",
        rule: "Align 3 matching marks horizontally, vertically, or diagonally to win.",
        preview: {
            type: "grid", size: 3,
            cells: [
                ["x", "X"], null, ["o", "O"],
                null, ["x", "X"], null,
                ["o", "O"], null, ["x", "X"]
            ]
        },
        createState() {
            return { board: Array.from({ length: 3 }, () => Array(3).fill(" ")) };
        },
        applyMove(r, c, runner) {
            const s = runner.state;
            if (s.board[r][c] !== " ") return runner.flashInvalid(r, c);
            const active = s.players[s.turnIndex];
            s.board[r][c] = active.symbol;
            s.nMoves += 1;

            const line = ArcadeCore.findLine(s.board, active.symbol, 3);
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
