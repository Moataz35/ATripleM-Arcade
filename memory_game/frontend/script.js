(function () {
    ArcadeCore.register({
        id: "memory",
        title: "Memory XO",
        tabLabel: "Memory XO",
        badge: "3x3",
        tag: "HIDDEN",
        size: 3,
        maxMoves: 9,
        cppGameId: 2,
        description: "Placed marks stay hidden as mystery tiles until the match ends.",
        setupDesc: "Marks are concealed as '?' tiles after placement. Remember every cell to complete 3 in a row!",
        rule: "Placed marks are hidden as '?' tiles immediately. Remember positions to align 3 in a row!",
        preview: {
            type: "grid", size: 3,
            cells: [
                ["mem", "?"], null, ["mem", "?"],
                null, ["mem", "?"], null,
                ["mem", "?"], ["mem", "?"], null
            ]
        },
        createState() {
            return { board: Array.from({ length: 3 }, () => Array(3).fill(" ")) };
        },
        getCellView(r, c, s) {
            const val = s.board[r][c];
            if (val === " ") return { text: "", cls: [], locked: false };
            if (s.status === "IN PROGRESS") return { text: "?", cls: ["hidden-tile"], locked: true };
            return { text: val, cls: [val === "X" ? "piece-x" : "piece-o"], locked: true };
        },
        applyMove(r, c, runner) {
            const s = runner.state;
            if (s.board[r][c] !== " ") return runner.flashInvalid(r, c);
            const active = s.players[s.turnIndex];
            s.board[r][c] = active.symbol;
            s.nMoves += 1;

            const line = ArcadeCore.findLine(s.board, active.symbol, 3);
            if (line.length > 0) {
                runner.finish("WIN", "VICTORY", `${active.name} (${active.symbol}) Wins!`, `Board revealed! Aligned 3 in a row in ${s.nMoves} moves.`, line, "win-cell");
            } else if (s.nMoves >= 9) {
                runner.finish("DRAW", "DRAW", "It's a Draw!", "Board revealed! All 9 cells filled with no winner.");
            } else {
                runner.nextTurn();
            }
        }
    });
})();
