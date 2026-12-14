(function () {
    ArcadeCore.register({
        id: "misere",
        title: "Misère XO",
        tabLabel: "Misere XO",
        badge: "3x3",
        tag: "INVERSE",
        danger: true,
        size: 3,
        maxMoves: 9,
        cppGameId: 0,
        description: "Completing 3 in a row loses immediately. Force your opponent.",
        setupDesc: "Avoid making 3 in a row! Whoever completes a line of 3 loses immediately.",
        rule: "Warning: Completing 3 in a row LOSES the game! Force your opponent into a line.",
        preview: {
            type: "grid", size: 3,
            cells: [
                ["x", "X"], ["o", "O"], null,
                null, ["x", "X"], ["o", "O"],
                ["o", "O"], null, ["warn", "X"]
            ]
        },
        createState() {
            return { board: Array.from({ length: 3 }, () => Array(3).fill(" ")) };
        },
        applyMove(r, c, runner) {
            const s = runner.state;
            if (s.board[r][c] !== " ") return runner.flashInvalid(r, c);
            const active = s.players[s.turnIndex];
            const opp = s.players[1 - s.turnIndex];
            s.board[r][c] = active.symbol;
            s.nMoves += 1;

            const loseLine = ArcadeCore.findLine(s.board, active.symbol, 3);
            if (loseLine.length > 0) {
                runner.finish("LOSE", "MISÈRE VICTORY", `${opp.name} (${opp.symbol}) Wins!`, `${active.name} completed 3-in-a-row and lost.`, loseLine, "lose-cell");
            } else if (s.nMoves >= 9) {
                runner.finish("DRAW", "DRAW", "It's a Draw!", "All 9 cells filled with no 3-in-a-row.");
            } else {
                runner.nextTurn();
            }
        },
        onBridgeEnd(res, runner, active, opp) {
            if (runner.state.status === "DRAW") {
                runner.finish("DRAW", "DRAW", "It's a Draw!", "All 9 cells filled with no 3-in-a-row.");
            } else {
                const line = ArcadeCore.findLine(runner.state.board, active.symbol, 3);
                runner.finish("LOSE", "MISÈRE VICTORY", `${res.winner || opp.name} Wins!`, `${active.name} (${active.symbol}) completed 3-in-a-row and lost.`, line, "lose-cell");
            }
        }
    });
})();
