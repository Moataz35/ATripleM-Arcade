(function () {
    const WORDS = "ace act add ado age ago aid aim air ale all alp amp and ant any ape apt arc are ark arm art ash ask ate auk ave awe awl axe aye bad bag ban bar bat bay bed bee beg bet bib bid big bin bio bit boa bob bod bog boo bop bow box boy bra bud bug bum bun bus but buy bye cab cad cam can cap car cat caw cay cob cod cog col con coo cop cos cot cow cox coy cry cub cud cue cup cur cut dab dad dam dan day deb den dev dew dib did die dig dim din dip doc doe dog dol dom don dot dry dub dud due dug duh dun duo dye ear eat ebb ecu eel egg ego eke eld elf elk elm emu end eon era ere erg ern err eta eve ewe eye fab fad fan far fat fax fay fed fee fen few fey fez fib fid fie fig fin fir fit fix fiz flu fly fob foe fog fon fop for fox fro fry fun fur gab gad gag gal gam gap gar gas gat gay gel gem gen get gig gin gnu gob god goo got gum gun gut guy gym gyp had hag hah ham hap has hat haw hay hem hen hep her hew hex hey hic hid hie him hip his hit hmm hob hod hoe hog hon hop hot how hoy hub hue hug huh hum hut hyp ice icy ill imp ink inn ion ire irk ism its ivy jab jag jam jar jaw jay jet jib jig job joe jog jot joy jug jut keg ken key kid kin kip kit koi lab lac lad lag lam lap law lax lay lea led lee leg lei let leu lib lid lie lin lip lit lob log loo lop lot low lox lug lye mac mad mag man map mar mat maw max may med men met mew mic mid mig mil mix moa mob mod mom moo mop mow mud mug mum nab nag nap naw nay neb net new nib nil nim nip nit nix nob nod nog nom nor not now nth nub nun nut oaf oak oar oat odd ode off oft ohm oil oka old ole one opt orb ore our out ova owe owl own pad pal pan pap par pas pat paw pay pea pec ped pee peg pen pep per pet pew phi pic pie pig pin pip pit ply pod poi pol pom pop pot pow pro pry psi pub pug pul pun pup pur pus put pyx qua rad rag ram ran rap rat raw ray reb rec red ref reg rem rep res ret rev rex rho rib rid rif rig rim rin rip rob roc rod roe rom rot row rub rue rug rum run rut rye sab sac sad sag sal sap sat saw sax say sea sec see set sew sex she shy sib sic sim sin sip sir sis sit six ska ski sky sly sob sod sol son sop sos sot sou sow soy spa spy sty sub sue sum sun sup tab tad tag tan tap tar tat tau tax tea ted tee ten the tho thy tic tie til tin tip tis tit tod toe tog tom ton too top tor tot tow toy try tsk tub tug tun tup tut tux two udo ugh uke urn use van var vat vee veg vet vex via vid vie vig vim vis vow wad wag wan war was wat wax way web wed wee wet who why wig win wis wit woe wok won woo wop wot wow wry yak yam yap yaw yea yen yep yes yet yew yin yip yob yod yon you yow yuk yum yup zag zap zax zed zee zen zig zip zit zoo";
    const WORD_LIST = WORDS.split(" ");
    const WORD_SET = new Set(WORD_LIST);
    const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const LINES = [
        [[0, 0], [0, 1], [0, 2]], [[1, 0], [1, 1], [1, 2]], [[2, 0], [2, 1], [2, 2]],
        [[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]],
        [[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]]
    ];

    let keyHandler = null;
    let activeRunner = null;

    function findWordWin(board) {
        for (const line of LINES) {
            const chars = line.map(([r, c]) => board[r][c]);
            if (chars.some((ch) => ch === " ")) continue;
            const word = chars.join("").toLowerCase();
            if (WORD_SET.has(word)) return { word: word.toUpperCase(), line };
        }
        return null;
    }

    function applyWordMove(r, c, letter, runner) {
        const s = runner.state;
        if (s.board[r][c] !== " " || !/^[A-Z]$/.test(letter)) {
            runner.flashInvalid(r, c);
            return;
        }
        const active = s.players[s.turnIndex];
        s.board[r][c] = letter;
        s.owners[r][c] = s.turnIndex;
        s.nMoves += 1;
        s.selectedLetter = null;
        s.pendingCell = null;

        const win = findWordWin(s.board);
        if (win) {
            runner.finish("WIN", "WORD MATCH", `${active.name} Wins!`, `Formed "${win.word}" in ${s.nMoves} moves.`, win.line, "win-cell");
        } else if (s.nMoves >= 9) {
            runner.finish("DRAW", "DRAW", "It's a Draw!", "All 9 cells filled with no valid 3-letter word.");
        } else {
            runner.nextTurn();
        }
    }

    function pickBotMove(board) {
        const empty = ArcadeCore.emptyCells(board);
        if (empty.length === 0) return null;

        for (const [r, c] of empty) {
            for (const ch of ALPHA) {
                board[r][c] = ch;
                const win = findWordWin(board);
                board[r][c] = " ";
                if (win) return [r, c, ch];
            }
        }

        const good = [];
        for (const [r, c] of empty) {
            for (const line of LINES) {
                const idx = line.findIndex(([lr, lc]) => lr === r && lc === c);
                if (idx === -1) continue;
                const pattern = line.map(([lr, lc]) => (board[lr][lc] === " " ? "." : board[lr][lc].toLowerCase()));
                const filled = pattern.filter((p) => p !== ".").length;
                if (filled === 0) continue;
                for (const w of WORD_LIST) {
                    if (pattern.every((p, i) => p === "." || p === w[i])) {
                        good.push([r, c, w[idx].toUpperCase()]);
                    }
                }
            }
        }
        if (good.length > 0) return good[Math.floor(Math.random() * good.length)];

        const [r, c] = empty[Math.floor(Math.random() * empty.length)];
        const common = "AEIOURSTNLCDMP";
        return [r, c, common[Math.floor(Math.random() * common.length)]];
    }

    function ensureControls(controlsEl) {
        if (!controlsEl.querySelector(".letter-bar")) {
            controlsEl.innerHTML = `
                <div class="letter-bar">
                    <div class="letter-bar-head">
                        <span id="word-prompt">Pick or type a letter (A–Z), then click an empty cell.</span>
                        <span>Letter: <span id="word-chip" class="letter-chip">-</span></span>
                    </div>
                    <div class="letter-pad">${ALPHA.split("").map((ch) => `<button class="letter-key" type="button" data-letter="${ch}">${ch}</button>`).join("")}</div>
                </div>
            `;
        }
        if (controlsEl.dataset.wordClickBound) return;
        controlsEl.dataset.wordClickBound = "1";
        controlsEl.addEventListener("click", (e) => {
            const btn = e.target.closest(".letter-key");
            if (!btn || !activeRunner) return;
            const s = activeRunner.state;
            if (!s || s.isBusy || s.status !== "IN PROGRESS" || s.players[s.turnIndex].type === "BOT") return;
            const letter = btn.dataset.letter;
            if (s.pendingCell) {
                const [pr, pc] = s.pendingCell;
                activeRunner.placeMove(pr, pc, letter);
            } else {
                s.selectedLetter = s.selectedLetter === letter ? null : letter;
                activeRunner.render();
            }
        });
    }

    ArcadeCore.register({
        id: "xo_word",
        title: "Word XO",
        tabLabel: "Word XO",
        badge: "3x3",
        tag: "WORDS",
        size: 3,
        maxMoves: 9,
        p1Badge: "P1",
        p2Badge: "P2",
        description: "Place A–Z letters on a 3×3 grid. First player to form a valid 3-letter word wins.",
        setupDesc: "Take turns placing any letter A–Z on the 3×3 board. First to complete a valid 3-letter English word wins!",
        rule: "Pick or type any letter A–Z and place it on the 3×3 grid. Form a valid 3-letter word in any row, column, or diagonal to win!",
        preview: {
            type: "grid", size: 3,
            cells: [
                ["word-win", "C"], ["word-win", "A"], ["word-win", "T"],
                null, ["o", "O"], null,
                ["x", "B"], null, ["o", "G"]
            ]
        },
        createState() {
            return {
                board: Array.from({ length: 3 }, () => Array(3).fill(" ")),
                owners: Array.from({ length: 3 }, () => Array(3).fill(-1)),
                selectedLetter: null,
                pendingCell: null
            };
        },
        onStart(runner) {
            activeRunner = runner;
            if (!keyHandler) {
                keyHandler = (e) => {
                    if (!activeRunner || activeRunner.game?.id !== "xo_word") return;
                    const tag = document.activeElement?.tagName;
                    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
                    const s = activeRunner.state;
                    if (!s || s.isBusy || s.status !== "IN PROGRESS" || s.players[s.turnIndex].type === "BOT") return;
                    if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
                        const letter = e.key.toUpperCase();
                        if (s.pendingCell) {
                            const [pr, pc] = s.pendingCell;
                            activeRunner.placeMove(pr, pc, letter);
                        } else {
                            s.selectedLetter = letter;
                            activeRunner.render();
                        }
                    } else if (e.key === "Escape" || e.key === "Backspace") {
                        s.selectedLetter = null;
                        s.pendingCell = null;
                        activeRunner.render();
                    }
                };
                document.addEventListener("keydown", keyHandler);
            }
            runner.render();
            runner.scheduleBot();
        },
        onCleanup() {
            if (keyHandler) {
                document.removeEventListener("keydown", keyHandler);
                keyHandler = null;
            }
            activeRunner = null;
        },
        renderControls(controlsEl, runner) {
            activeRunner = runner;
            ensureControls(controlsEl);
            const s = runner.state;
            const disabled = s.status !== "IN PROGRESS" || s.players[s.turnIndex].type === "BOT";
            const pCls = s.turnIndex === 0 ? "p1" : "p2";
            const chip = controlsEl.querySelector("#word-chip");
            const prompt = controlsEl.querySelector("#word-prompt");

            chip.textContent = s.selectedLetter || "-";
            chip.className = `letter-chip${s.selectedLetter ? " " + pCls : ""}`;
            prompt.textContent = s.pendingCell
                ? "Cell selected — now click or type a letter (A–Z)."
                : s.selectedLetter
                    ? `Click any empty cell to place "${s.selectedLetter}".`
                    : "Pick or type a letter (A–Z), then click an empty cell.";

            controlsEl.querySelectorAll(".letter-key").forEach((btn) => {
                btn.disabled = disabled;
                const isActive = s.selectedLetter === btn.dataset.letter;
                btn.className = `letter-key${isActive ? " active " + pCls : ""}`;
            });
        },
        getCellView(r, c, s) {
            const val = s.board[r][c];
            if (val !== " ") {
                const owner = s.owners?.[r]?.[c] ?? 0;
                return { text: val, cls: [owner === 1 ? "word-p2" : "word-p1"], locked: true };
            }
            const isPending = s.pendingCell && s.pendingCell[0] === r && s.pendingCell[1] === c;
            return { text: "", cls: isPending ? ["pending-cell"] : [], locked: false };
        },
        async onCellClick(r, c, runner) {
            const s = runner.state;
            if (s.board[r][c] !== " ") {
                runner.flashInvalid(r, c);
                return;
            }
            if (s.selectedLetter) {
                await runner.placeMove(r, c, s.selectedLetter);
                return;
            }
            s.pendingCell = s.pendingCell && s.pendingCell[0] === r && s.pendingCell[1] === c ? null : [r, c];
            runner.render();
        },
        applyMove(r, c, runner, letter) {
            applyWordMove(r, c, letter, runner);
        },
        onBridgeEnd(res, runner, active) {
            if (runner.state.status === "DRAW") {
                runner.finish("DRAW", "DRAW", "It's a Draw!", "All 9 cells filled with no valid 3-letter word.");
            } else {
                const win = findWordWin(runner.state.board);
                runner.finish("WIN", "WORD MATCH", `${res.winner || active.name} Wins!`, win ? `Formed "${win.word}" in ${runner.state.nMoves} moves.` : `Completed in ${runner.state.nMoves} moves.`, win?.line || [], "win-cell");
            }
        },
        async onBotTurn(runner) {
            const move = pickBotMove(runner.state.board);
            if (move) await runner.placeMove(move[0], move[1], move[2]);
        }
    });
})();
