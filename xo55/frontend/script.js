(function () {
    const LINES = [];
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
            if (c <= 2) LINES.push([[r, c], [r, c + 1], [r, c + 2]]);
            if (r <= 2) LINES.push([[r, c], [r + 1, c], [r + 2, c]]);
            if (r <= 2 && c <= 2) LINES.push([[r, c], [r + 1, c + 1], [r + 2, c + 2]]);
            if (r <= 2 && c >= 2) LINES.push([[r, c], [r + 1, c - 1], [r + 2, c - 2]]);
        }
    }

    function analyze(board) {
        let scoreX = 0;
        let scoreO = 0;
        const cellsX = new Set();
        const cellsO = new Set();
        const coordsX = [];
        const coordsO = [];

        for (const line of LINES) {
            const [a, b, c] = line;
            const v = board[a[0]][a[1]];
            if (v !== "X" && v !== "O") continue;
            if (board[b[0]][b[1]] !== v || board[c[0]][c[1]] !== v) continue;
            if (v === "X") {
                scoreX += 1;
                line.forEach(([r, col]) => { cellsX.add(`${r},${col}`); coordsX.push([r, col]); });
            } else {
                scoreO += 1;
                line.forEach(([r, col]) => { cellsO.add(`${r},${col}`); coordsO.push([r, col]); });
            }
        }
        return { scoreX, scoreO, cellsX, cellsO, coordsX, coordsO };
    }

    function finishXO55(runner) {
        const s = runner.state;
        const stats = s.stats || analyze(s.board);
        const [p1, p2] = s.players;
        if (stats.scoreX > stats.scoreO) {
            runner.finish("WIN", "VICTORY", `${p1.name} (X) Wins!`, `Score: X ${stats.scoreX} – ${stats.scoreO} O (1 cell left).`, stats.coordsX, "win-cell");
        } else if (stats.scoreO > stats.scoreX) {
            runner.finish("WIN", "VICTORY", `${p2.name} (O) Wins!`, `Score: O ${stats.scoreO} – ${stats.scoreX} X (1 cell left).`, stats.coordsO, "win-cell");
        } else {
            runner.finish("DRAW", "DRAW", "It's a Draw!", `Tied at ${stats.scoreX} sequences each (1 cell left).`);
        }
    }

    ArcadeCore.register({
        id: "xo55",
        title: "5×5 XO",
        tabLabel: "5×5 XO",
        badge: "5x5",
        tag: "SCORE",
        size: 5,
        maxMoves: 24,
        showScores: true,
        description: "Fill 24 of 25 cells on a 5×5 board. Most 3-in-a-row sequences wins.",
        setupDesc: "Take turns placing X and O until 24 moves are played (1 cell stays empty). Highest count of 3-in-a-row sequences wins!",
        rule: "Fill 24 of 25 cells (1 empty cell stays). Count every 3-in-a-row sequence — highest score wins!",
        preview: {
            type: "grid", size: 5,
            cells: [
                ["x", "X"], ["x", "X"], ["x", "X"], null, ["o", "O"],
                null, ["o", "O"], null, ["o", "O"], null,
                ["x", "X"], null, ["o", "O"], null, ["x", "X"],
                null, ["x", "X"], null, ["o", "O"], null,
                ["o", "O"], null, ["x", "X"], null, null
            ]
        },
        createState() {
            const board = Array.from({ length: 5 }, () => Array(5).fill(" "));
            return { board, scores: [0, 0], stats: analyze(board) };
        },
        getCellView(r, c, s) {
            const val = s.board[r][c];
            if (val !== "X" && val !== "O") return { text: "", cls: [], locked: false };
            const key = `${r},${c}`;
            const cls = [val === "X" ? "piece-x" : "piece-o"];
            if (val === "X" && s.stats?.cellsX.has(key)) cls.push("seq-x");
            if (val === "O" && s.stats?.cellsO.has(key)) cls.push("seq-o");
            return { text: val, cls, locked: true };
        },
        applyMove(r, c, runner) {
            const s = runner.state;
            if (s.board[r][c] !== " " || s.nMoves >= 24) {
                runner.flashInvalid(r, c);
                return;
            }
            s.board[r][c] = s.players[s.turnIndex].symbol;
            s.nMoves += 1;
            s.stats = analyze(s.board);
            s.scores = [s.stats.scoreX, s.stats.scoreO];

            if (s.nMoves >= 24) {
                finishXO55(runner);
            } else {
                runner.nextTurn();
            }
        },
        onBridgeEnd(res, runner) {
            runner.state.stats = analyze(runner.state.board);
            runner.state.scores = [runner.state.stats.scoreX, runner.state.stats.scoreO];
            finishXO55(runner);
        },
        async onBotTurn(runner) {
            const s = runner.state;
            const sym = s.players[s.turnIndex].symbol;
            const empty = ArcadeCore.emptyCells(s.board);
            if (empty.length === 0) return;

            let bestScore = -1;
            let bestMoves = [];
            for (const [r, c] of empty) {
                s.board[r][c] = sym;
                const st = analyze(s.board);
                const sc = sym === "X" ? st.scoreX : st.scoreO;
                s.board[r][c] = " ";
                if (sc > bestScore) {
                    bestScore = sc;
                    bestMoves = [[r, c]];
                } else if (sc === bestScore) {
                    bestMoves.push([r, c]);
                }
            }
            const [br, bc] = bestMoves[Math.floor(Math.random() * bestMoves.length)];
            await runner.placeMove(br, bc);
        }
    });
})();
