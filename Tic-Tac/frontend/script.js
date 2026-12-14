(function () {
    const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    function validTargets(board, fx, fy, symbol) {
        if (board[fx]?.[fy] !== symbol) return [];
        const targets = [];
        for (const [dr, dc] of DIRS) {
            const nr = fx + dr;
            const nc = fy + dc;
            if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4 && board[nr][nc] === " ") {
                targets.push([nr, nc]);
            }
        }
        return targets;
    }

    function allMoves(board, symbol) {
        const moves = [];
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                if (board[r][c] === symbol) {
                    validTargets(board, r, c, symbol).forEach(([nr, nc]) => moves.push([r, c, nr, nc]));
                }
            }
        }
        return moves;
    }

    function applySlide(fx, fy, x, y, runner) {
        const s = runner.state;
        const active = s.players[s.turnIndex];
        s.board[fx][fy] = " ";
        s.board[x][y] = active.symbol;
        s.nMoves += 1;
        s.selected = null;
        s.validTargets = [];
        s.lastMove = { fx, fy, x, y };

        const winLine = ArcadeCore.findLine(s.board, active.symbol, 3);
        if (winLine.length > 0) {
            runner.finish("WIN", "VICTORY", `${active.name} (${active.symbol}) Wins!`, `Aligned 3 in a row in ${s.nMoves} moves.`, winLine, "win-cell");
        } else if (s.nMoves >= 100) {
            runner.finish("DRAW", "DRAW", "It's a Draw!", "Reached 100 / 100 moves with no winner.");
        } else {
            runner.nextTurn();
        }
    }

    function syncBridgeState(res, runner) {
        const s = runner.state;
        s.board = res.board || s.board;
        s.nMoves = res.nMoves ?? s.nMoves;
        s.lastMove = res.lastMove || null;
        s.selected = null;
        s.validTargets = [];
        if (res.currentPlayer) {
            s.turnIndex = res.currentPlayer.symbol === "O" ? 1 : 0;
        }
        if (res.gameStatus === "WIN") {
            const sym = res.winnerSymbol || s.players[s.turnIndex].symbol;
            const name = res.winner || s.players[s.turnIndex].name;
            runner.finish("WIN", "VICTORY", `${name} (${sym}) Wins!`, `Aligned 3 in a row in ${s.nMoves} moves.`, res.winningLine || [], "win-cell");
        } else if (res.gameStatus === "DRAW") {
            runner.finish("DRAW", "DRAW", "It's a Draw!", `Reached ${s.nMoves} / 100 moves with no winner.`);
        } else {
            runner.render();
            runner.scheduleBot();
        }
    }

    const useBridge = (runner) => !runner.isHub && typeof window.cppTicStartGame === "function";

    ArcadeCore.register({
        id: "tic",
        title: "4×4 Moving XO",
        tabLabel: "4x4 Moving",
        badge: "4x4",
        tag: "SLIDING",
        size: 4,
        maxMoves: 100,
        customBridge: true,
        description: "Slide pieces 1 step orthogonally into empty cells to align 3.",
        setupDesc: "Select one of your pieces and slide it 1 step orthogonally into an empty cell. First to align 3 in a row wins! Draw at 100 moves.",
        rule: "Step 1: Select one of your pieces. Step 2: Slide it 1 cell orthogonally to align 3 in a row.",
        preview: {
            type: "grid", size: 4,
            cells: [
                ["o", "O"], ["x", "X"], ["o", "O"], ["x", "X"],
                null, ["move-hint", ""], null, null,
                null, null, null, null,
                ["x", "X"], ["o", "O"], ["x", "X"], ["o", "O"]
            ]
        },
        createState() {
            return {
                board: [
                    ["O", "X", "O", "X"],
                    [" ", " ", " ", " "],
                    [" ", " ", " ", " "],
                    ["X", "O", "X", "O"]
                ],
                selected: null,
                validTargets: [],
                lastMove: null
            };
        },
        async onStart(runner) {
            if (useBridge(runner)) {
                const [p1, p2] = runner.state.players;
                const res = await window.cppTicStartGame(p1.name, p1.type, p2.name, p2.type);
                if (res?.goodRequest) syncBridgeState(res, runner);
                return;
            }
            runner.render();
            runner.scheduleBot();
        },
        getRuleText(s) {
            const active = s.players[s.turnIndex];
            if (s.status !== "IN PROGRESS") return this.rule;
            if (active.type === "BOT") return `${active.name} (${active.symbol}) is thinking...`;
            if (s.selected) {
                return s.validTargets.length > 0
                    ? "Step 2: Click a highlighted cell to slide your piece, or click another piece."
                    : "No empty adjacent cells for this piece. Select another piece.";
            }
            return `Step 1: Select one of your ${active.symbol} pieces to slide 1 cell orthogonally.`;
        },
        getCellView(r, c, s) {
            const val = s.board[r][c];
            const active = s.players[s.turnIndex];
            const isHuman = s.status === "IN PROGRESS" && active.type === "HUMAN" && !s.isBusy;
            const cls = [];
            let text = "";
            let locked = true;

            if (val === "X" || val === "O") {
                text = val;
                cls.push(val === "X" ? "piece-x" : "piece-o");
                if (isHuman && val === active.symbol) {
                    cls.push("selectable");
                    locked = false;
                }
            }
            if (s.selected && s.selected[0] === r && s.selected[1] === c) cls.push("selected");
            if (s.validTargets.some(([tr, tc]) => tr === r && tc === c)) {
                cls.push("valid-target");
                locked = false;
            }
            if (s.lastMove) {
                if (s.lastMove.fx === r && s.lastMove.fy === c) cls.push("last-origin");
                else if (s.lastMove.x === r && s.lastMove.y === c) cls.push("last-dest");
            }
            return { text, cls, locked };
        },
        async onCellClick(r, c, runner) {
            const s = runner.state;
            const active = s.players[s.turnIndex];
            const isTarget = s.validTargets.some(([tr, tc]) => tr === r && tc === c);

            if (s.selected && isTarget) {
                const [fx, fy] = s.selected;
                if (useBridge(runner)) {
                    const res = await window.cppTicMove(fx, fy, r, c);
                    if (res?.goodRequest) syncBridgeState(res, runner);
                    return;
                }
                applySlide(fx, fy, r, c, runner);
                return;
            }

            if (s.selected && s.selected[0] === r && s.selected[1] === c) {
                s.selected = null;
                s.validTargets = [];
                runner.render();
                return;
            }

            if (s.board[r][c] === active.symbol) {
                if (useBridge(runner)) {
                    const res = await window.cppTicGetValidMoves(r, c);
                    if (res?.goodRequest) {
                        s.selected = [r, c];
                        s.validTargets = res.validMoves || [];
                        runner.render();
                    }
                    return;
                }
                s.selected = [r, c];
                s.validTargets = validTargets(s.board, r, c, active.symbol);
                runner.render();
            }
        },
        async onBotTurn(runner) {
            if (useBridge(runner)) {
                const res = await window.cppTicBotMove();
                if (res?.goodRequest) syncBridgeState(res, runner);
                return;
            }
            const moves = allMoves(runner.state.board, runner.state.players[runner.state.turnIndex].symbol);
            if (moves.length > 0) {
                const [fx, fy, x, y] = moves[Math.floor(Math.random() * moves.length)];
                applySlide(fx, fy, x, y, runner);
            }
        },
        onBack() {
            if (typeof window.cppTicBackToMenu === "function") return window.cppTicBackToMenu();
            return ArcadeCore.backToMenu();
        }
    });
})();
