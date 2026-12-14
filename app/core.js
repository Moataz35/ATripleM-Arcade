(function (global) {
    const list = [];
    const byId = new Map();

    function register(def) {
        if (!byId.has(def.id)) {
            list.push(def);
        }
        byId.set(def.id, def);
        if (typeof document !== "undefined") {
            const root = document.getElementById("game-root");
            if (root && !root.dataset.mounted) {
                root.dataset.mounted = def.id;
                mountStandalone(def.id, root);
            }
        }
    }

    function findLine(matrix, symbol, needed) {
        const rows = matrix.length;
        const cols = matrix[0]?.length || 0;
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (matrix[r][c] !== symbol) continue;
                for (const [dr, dc] of dirs) {
                    const line = [];
                    for (let k = 0; k < needed; k++) {
                        const nr = r + dr * k;
                        const nc = c + dc * k;
                        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || matrix[nr][nc] !== symbol) break;
                        line.push([nr, nc]);
                    }
                    if (line.length === needed) return line;
                }
            }
        }
        return [];
    }

    function emptyCells(board) {
        const out = [];
        for (let r = 0; r < board.length; r++) {
            for (let c = 0; c < board[r].length; c++) {
                if (board[r][c] === " ") out.push([r, c]);
            }
        }
        return out;
    }

    function renderMiniPreview(preview) {
        if (preview.type === "pyramid") {
            return `<div class="mini-pyramid">${preview.rows.map((row) =>
                `<div class="mini-row">${row.map(([cls, txt]) => `<span class="${cls}">${txt}</span>`).join("")}</div>`
            ).join("")}</div>`;
        }
        return `<div class="mini-grid mini-${preview.size}">${preview.cells.map((cell) => {
            if (!cell) return "<span></span>";
            const [cls, txt] = Array.isArray(cell) ? cell : [cell, ""];
            return `<span class="${cls}">${txt}</span>`;
        }).join("")}</div>`;
    }

    async function backToMenu() {
        if (typeof global.cppChangeFile === "function") {
            await global.cppChangeFile("app/index.html");
        } else {
            global.location.href = "../../app/index.html";
        }
    }

    function createRunner(ui, opts = {}) {
        const isHub = Boolean(opts.isHub);
        let currentGame = null;
        let state = null;
        let botTimer = null;

        function clearBot() {
            if (botTimer) {
                clearTimeout(botTimer);
                botTimer = null;
            }
        }

        function cleanup() {
            clearBot();
            if (currentGame?.onCleanup) currentGame.onCleanup();
        }

        function flashInvalid(r, c) {
            const cell = ui.boardEl.querySelector(`.cell[data-row='${r}'][data-col='${c}']`);
            if (!cell) return;
            cell.classList.remove("invalid-shake");
            void cell.offsetWidth;
            cell.classList.add("invalid-shake");
        }

        function readPlayers(def) {
            const d = def.defaultNames || ["Player 1", "Player 2"];
            return [
                { name: ui.p1NameInput.value.trim() || d[0], symbol: def.p1Badge || "X", type: ui.p1TypeSelect.value },
                { name: ui.p2NameInput.value.trim() || d[1], symbol: def.p2Badge || "O", type: ui.p2TypeSelect.value }
            ];
        }

        function buildBoard(def) {
            ui.boardEl.innerHTML = "";
            if (def.buildBoard) {
                def.buildBoard(ui.boardEl);
                return;
            }
            const size = def.size;
            ui.boardEl.className = `board size-${size}`;
            for (let r = 0; r < size; r++) {
                for (let c = 0; c < size; c++) {
                    const cell = document.createElement("div");
                    cell.className = "cell";
                    cell.dataset.row = String(r);
                    cell.dataset.col = String(c);
                    cell.setAttribute("role", "gridcell");
                    ui.boardEl.appendChild(cell);
                }
            }
        }

        function render() {
            if (!currentGame || !state) return;
            const def = currentGame;
            const active = state.players[state.turnIndex];
            const inProg = state.status === "IN PROGRESS";

            ui.hudXBadge.textContent = def.p1Badge || "X";
            ui.hudOBadge.textContent = def.p2Badge || "O";
            ui.hudXName.textContent = state.players[0].name;
            ui.hudXType.textContent = state.players[0].type === "BOT" ? "Bot" : "Human";
            ui.hudOName.textContent = state.players[1].name;
            ui.hudOType.textContent = state.players[1].type === "BOT" ? "Bot" : "Human";

            if (ui.hudXScore && ui.hudOScore) {
                const show = Boolean(def.showScores);
                ui.hudXScore.classList.toggle("hidden", !show);
                ui.hudOScore.classList.toggle("hidden", !show);
                if (show && state.scores) {
                    ui.hudXScore.textContent = String(state.scores[0]);
                    ui.hudOScore.textContent = String(state.scores[1]);
                }
            }

            ui.cardX.classList.toggle("active", inProg && state.turnIndex === 0);
            ui.cardO.classList.toggle("active", inProg && state.turnIndex === 1);
            ui.turnPill.textContent = inProg ? `${active.name} (${active.symbol})` : state.status;
            ui.moveMeta.textContent = def.formatMeta ? def.formatMeta(state, def) : `Moves: ${state.nMoves} / ${def.maxMoves}`;

            const ruleText = def.getRuleText ? def.getRuleText(state, def) : def.rule;
            ui.ruleBanner.textContent = ruleText;
            ui.ruleBanner.className = def.danger ? "rule-banner danger" : "rule-banner";

            if (ui.controlsEl) {
                if (def.renderControls) {
                    ui.controlsEl.classList.remove("hidden");
                    def.renderControls(ui.controlsEl, runner);
                } else {
                    ui.controlsEl.classList.add("hidden");
                    ui.controlsEl.innerHTML = "";
                }
            }

            const hl = state.highlightLine || [];
            ui.boardEl.querySelectorAll(".cell").forEach((cell) => {
                const r = Number(cell.dataset.row);
                const c = Number(cell.dataset.col);
                const val = state.board[r]?.[c] ?? " ";

                cell.className = "cell";
                cell.textContent = "";

                if (def.getCellView) {
                    const view = def.getCellView(r, c, state, runner);
                    if (view.text) cell.textContent = view.text;
                    if (view.cls) view.cls.forEach((k) => k && cell.classList.add(k));
                    if (view.locked) cell.classList.add("locked");
                } else {
                    if (val === "#") {
                        cell.classList.add("obstacle", "locked");
                    } else if (val === "X" || val === "O") {
                        cell.classList.add(val === "X" ? "piece-x" : "piece-o", "locked");
                        cell.textContent = val;
                    }
                }

                if (hl.some(([hr, hc]) => hr === r && hc === c) && state.highlightClass) {
                    cell.classList.add(state.highlightClass);
                }
            });
        }

        function finish(status, badge, title, subtitle, line = [], lineClass = "") {
            clearBot();
            state.status = status;
            state.isBusy = false;
            state.highlightLine = line;
            state.highlightClass = lineClass;
            render();

            ui.modalBadge.textContent = badge;
            ui.modalBadge.classList.toggle("draw", status === "DRAW");
            ui.modalTitle.textContent = title;
            ui.modalSubtitle.textContent = subtitle;
            ui.endModal.classList.remove("hidden");
        }

        function nextTurn() {
            state.turnIndex = 1 - state.turnIndex;
            render();
            scheduleBot();
        }

        function scheduleBot() {
            clearBot();
            if (!currentGame || !state || state.status !== "IN PROGRESS") return;
            const active = state.players[state.turnIndex];
            if (active.type !== "BOT") return;

            state.isBusy = true;
            botTimer = setTimeout(async () => {
                botTimer = null;
                state.isBusy = false;
                if (!currentGame || state.status !== "IN PROGRESS") return;
                if (currentGame.onBotTurn) {
                    await currentGame.onBotTurn(runner);
                } else {
                    const valid = emptyCells(state.board);
                    if (valid.length > 0) {
                        const [r, c] = valid[Math.floor(Math.random() * valid.length)];
                        await placeMove(r, c);
                    }
                }
            }, 340);
        }

        async function placeMove(r, c, extraSymbol) {
            if (!currentGame || !state || state.isBusy || state.status !== "IN PROGRESS") return;
            const def = currentGame;

            if (!isHub && typeof global.cppPlayerMove === "function" && !def.customBridge) {
                state.isBusy = true;
                try {
                    const args = extraSymbol !== undefined ? [r, c, extraSymbol] : [r, c];
                    const res = await global.cppPlayerMove(...args);
                    if (!res || res.goodRequest === false) {
                        flashInvalid(r, c);
                        return;
                    }
                    state.board = res.gameBoard;
                    state.nMoves += 1;
                    state.status = res.gameStatus;
                    if (state.status === "IN PROGRESS") {
                        nextTurn();
                    } else {
                        const active = state.players[state.turnIndex];
                        const opp = state.players[1 - state.turnIndex];
                        if (def.onBridgeEnd) {
                            def.onBridgeEnd(res, runner, active, opp);
                        } else if (state.status === "DRAW") {
                            finish("DRAW", "DRAW", "It's a Draw!", "No winner this match.");
                        } else {
                            const line = def.findWinLine ? def.findWinLine(state.board, active.symbol) : findLine(state.board, active.symbol, 3);
                            finish("WIN", "VICTORY", `${res.winner || active.name} (${active.symbol}) Wins!`, `Completed in ${state.nMoves} moves.`, line, "win-cell");
                        }
                    }
                } finally {
                    state.isBusy = false;
                }
                return;
            }

            if (def.applyMove) {
                def.applyMove(r, c, runner, extraSymbol);
            }
        }

        async function startMatch(def = currentGame, matchOpts = {}) {
            if (!def) return;
            if (currentGame && currentGame.id !== def.id && currentGame.onCleanup) {
                currentGame.onCleanup();
            }
            clearBot();
            currentGame = def;
            state = def.createState();
            state.players = readPlayers(def);
            state.nMoves = state.nMoves ?? 0;
            state.turnIndex = state.turnIndex ?? 0;
            state.status = "IN PROGRESS";
            state.highlightLine = [];
            state.highlightClass = "";
            state.isBusy = false;

            ui.endModal.classList.add("hidden");
            buildBoard(def);
            if (opts.onStart) opts.onStart(def, state);

            if (matchOpts.previewOnly) {
                render();
                return;
            }
            if (def.onStart) {
                await def.onStart(runner);
            } else {
                render();
                scheduleBot();
            }
        }

        ui.boardEl.addEventListener("click", async (e) => {
            if (!currentGame || !state || state.isBusy || state.status !== "IN PROGRESS") return;
            if (state.players[state.turnIndex].type === "BOT") return;
            const cell = e.target.closest(".cell");
            if (!cell) return;
            const r = Number(cell.dataset.row);
            const c = Number(cell.dataset.col);
            if (currentGame.onCellClick) {
                await currentGame.onCellClick(r, c, runner);
            } else {
                await placeMove(r, c);
            }
        });

        const runner = {
            get game() { return currentGame; },
            get state() { return state; },
            get isHub() { return isHub; },
            ui,
            render,
            finish,
            nextTurn,
            scheduleBot,
            clearBot,
            cleanup,
            flashInvalid,
            placeMove,
            startMatch
        };

        return runner;
    }

    function mountStandalone(gameId, root) {
        const def = byId.get(gameId);
        if (!def || !root) return;
        const p1Badge = def.p1Badge || "X";
        const p2Badge = def.p2Badge || "O";
        const dNames = def.defaultNames || ["Player 1", "Player 2"];
        document.title = def.title;

        root.innerHTML = `
            <div class="app-shell">
                <header class="top-bar">
                    <div class="brand">
                        <img class="brand-logo" src="../../app/logo.jpeg" alt="ATripleM Arcade logo">
                        <span class="brand-badge">${def.badge}</span>
                        <h1>${def.title}</h1>
                    </div>
                    <div class="top-actions">
                        <button id="btn-setup" class="btn btn-ghost hidden" type="button">Setup</button>
                        <button id="btn-restart" class="btn btn-ghost hidden" type="button">Reset Match</button>
                        <button id="btn-menu" class="btn btn-secondary" type="button">← Back to Menu</button>
                    </div>
                </header>
                <main class="game-main">
                    <section class="hud">
                        <div id="card-x" class="hud-player hud-x active">
                            <span id="hud-x-badge" class="symbol-pill symbol-x">${p1Badge}</span>
                            <div class="hud-player-info">
                                <span id="hud-x-name" class="hud-name">${dNames[0]}</span>
                                <span id="hud-x-type" class="hud-role">Human</span>
                            </div>
                            <span id="hud-x-score" class="hud-score hidden">0</span>
                        </div>
                        <div class="hud-center">
                            <div id="turn-pill" class="turn-pill">Turn</div>
                            <div id="move-meta" class="move-counter">Moves: 0</div>
                        </div>
                        <div id="card-o" class="hud-player hud-o">
                            <span id="hud-o-badge" class="symbol-pill symbol-o">${p2Badge}</span>
                            <div class="hud-player-info">
                                <span id="hud-o-name" class="hud-name">${dNames[1]}</span>
                                <span id="hud-o-type" class="hud-role">Human</span>
                            </div>
                            <span id="hud-o-score" class="hud-score hidden">0</span>
                        </div>
                    </section>
                    <div id="rule-banner" class="rule-banner">${def.rule}</div>
                    <div id="game-controls" class="hidden"></div>
                    <section class="board-stage"><div id="board" class="board" role="grid"></div></section>
                </main>
            </div>
            <div id="setup-modal" class="modal-backdrop" role="dialog" aria-modal="true">
                <div class="modal-card">
                    <div class="modal-badge ${def.danger ? "danger" : "info"}">${def.tag}</div>
                    <h2>${def.title}</h2>
                    <p>${def.setupDesc || def.description}</p>
                    <form id="setup-form">
                        <div class="player-setup-grid">
                            <div class="player-config player-x">
                                <div class="config-title"><span class="symbol-pill symbol-x">${p1Badge}</span><span>${dNames[0]}</span></div>
                                <label class="field"><span>Name</span><input id="p1-name" type="text" maxlength="20" value="${dNames[0]}"></label>
                                <label class="field"><span>Type</span><select id="p1-type"><option value="HUMAN" selected>Human</option><option value="BOT">Bot (Random)</option></select></label>
                            </div>
                            <div class="player-config player-o">
                                <div class="config-title"><span class="symbol-pill symbol-o">${p2Badge}</span><span>${dNames[1]}</span></div>
                                <label class="field"><span>Name</span><input id="p2-name" type="text" maxlength="20" value="${dNames[1]}"></label>
                                <label class="field"><span>Type</span><select id="p2-type"><option value="HUMAN" selected>Human</option><option value="BOT">Bot (Random)</option></select></label>
                            </div>
                        </div>
                        <div class="modal-actions">
                            <button class="btn btn-primary" type="submit">Start Match</button>
                            <button id="btn-setup-menu" class="btn btn-secondary" type="button">Back to Menu</button>
                        </div>
                    </form>
                </div>
            </div>
            <div id="end-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true">
                <div class="modal-card">
                    <div id="modal-badge" class="modal-badge">VICTORY</div>
                    <h2 id="modal-title">Winner</h2>
                    <p id="modal-subtitle"></p>
                    <div class="modal-actions">
                        <button id="btn-play-again" class="btn btn-primary" type="button">Play Again</button>
                        <button id="btn-modal-menu" class="btn btn-secondary" type="button">Back to Menu</button>
                    </div>
                </div>
            </div>
        `;

        const $ = (id) => document.getElementById(id);
        const setupModal = $("setup-modal");
        const btnSetup = $("btn-setup");
        const btnRestart = $("btn-restart");

        const runner = createRunner({
            boardEl: $("board"),
            controlsEl: $("game-controls"),
            cardX: $("card-x"),
            cardO: $("card-o"),
            hudXBadge: $("hud-x-badge"),
            hudOBadge: $("hud-o-badge"),
            hudXName: $("hud-x-name"),
            hudXType: $("hud-x-type"),
            hudOName: $("hud-o-name"),
            hudOType: $("hud-o-type"),
            hudXScore: $("hud-x-score"),
            hudOScore: $("hud-o-score"),
            turnPill: $("turn-pill"),
            moveMeta: $("move-meta"),
            ruleBanner: $("rule-banner"),
            endModal: $("end-modal"),
            modalBadge: $("modal-badge"),
            modalTitle: $("modal-title"),
            modalSubtitle: $("modal-subtitle"),
            p1NameInput: $("p1-name"),
            p1TypeSelect: $("p1-type"),
            p2NameInput: $("p2-name"),
            p2TypeSelect: $("p2-type")
        }, { isHub: false });

        async function resetMatch() {
            if (typeof global.cppPlayerMove === "function" && typeof global.cppPlayGame === "function" && def.cppGameId != null) {
                await global.cppPlayGame(def.cppGameId).catch(() => {});
            }
            await runner.startMatch(def);
        }

        $("setup-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            setupModal.classList.add("hidden");
            btnSetup.classList.remove("hidden");
            btnRestart.classList.remove("hidden");
            await runner.startMatch(def);
        });

        btnSetup.addEventListener("click", () => setupModal.classList.remove("hidden"));
        btnRestart.addEventListener("click", resetMatch);
        $("btn-play-again").addEventListener("click", resetMatch);

        const goBack = () => (def.onBack ? def.onBack() : backToMenu());
        $("btn-menu").addEventListener("click", goBack);
        $("btn-setup-menu").addEventListener("click", goBack);
        $("btn-modal-menu").addEventListener("click", goBack);

        runner.startMatch(def, { previewOnly: true });
    }

    global.ArcadeCore = {
        register,
        list,
        byId,
        findLine,
        emptyCells,
        renderMiniPreview,
        backToMenu,
        createRunner,
        mountStandalone
    };
})(window);
