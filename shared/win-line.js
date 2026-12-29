(function () {
    "use strict";

    const STYLE_ID = "win-line-styles";
    const OVERLAY_CLASS = "win-line-overlay";
    const stateMap = new WeakMap();
    const activeBoards = new Set();

    const CSS = `
        .win-line-host {
            position: relative;
        }

        .${OVERLAY_CLASS} {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            overflow: visible;
            z-index: 20;
        }

        .${OVERLAY_CLASS} line.win-line-stroke {
            stroke: #7ee0a3;
            stroke-linecap: round;
            filter: drop-shadow(0 0 8px rgba(126, 224, 163, 0.72));
        }

        .${OVERLAY_CLASS} line.win-line-stroke.is-lose {
            stroke: #ff7b7b;
            filter: drop-shadow(0 0 8px rgba(255, 123, 123, 0.75));
        }

        .${OVERLAY_CLASS} line.win-line-stroke.animate {
            transition: stroke-dashoffset 420ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .cell.win-line-cell {
            box-shadow: inset 0 0 0 2px rgba(126, 224, 163, 0.78), 0 0 14px rgba(126, 224, 163, 0.24);
        }

        .cell.lose-line-cell {
            box-shadow: inset 0 0 0 2px rgba(255, 123, 123, 0.8), 0 0 14px rgba(255, 123, 123, 0.26);
        }
    `;

    function ensureStyles() {
        if (document.getElementById(STYLE_ID)) {
            return;
        }
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = CSS;
        document.head.appendChild(style);
    }

    function normalizeLine(line) {
        if (!Array.isArray(line) || line.length < 2) {
            return null;
        }
        const coords = [];
        for (const item of line) {
            let r, c;
            if (Array.isArray(item) && item.length >= 2) {
                r = Number(item[0]);
                c = Number(item[1]);
            } else if (item && typeof item === "object") {
                r = Number(item.row ?? item.r);
                c = Number(item.col ?? item.c);
            }
            if (Number.isFinite(r) && Number.isFinite(c)) {
                coords.push([r, c]);
            }
        }
        return coords.length >= 2 ? coords : null;
    }

    function findCell(boardEl, row, col) {
        return (
            boardEl.querySelector(`div[data-row='${row}'] > div[data-col='${col}']`) ||
            boardEl.querySelector(`.cell[data-row='${row}'][data-col='${col}']`)
        );
    }

    function clear(boardEl) {
        if (!boardEl) {
            return;
        }
        const oldOverlay = boardEl.querySelector(`:scope > .${OVERLAY_CLASS}`);
        if (oldOverlay) {
            oldOverlay.remove();
        }
        boardEl.querySelectorAll(".win-line-cell, .lose-line-cell").forEach((cell) => {
            cell.classList.remove("win-line-cell", "lose-line-cell");
        });
        stateMap.delete(boardEl);
        activeBoards.delete(boardEl);
    }

    function render(boardEl, lines, options, animate) {
        if (!boardEl || !Array.isArray(lines) || lines.length === 0) {
            return;
        }

        ensureStyles();

        const normalized = lines.map(normalizeLine).filter(Boolean);
        if (normalized.length === 0) {
            return;
        }

        const lineType = (options && options.lineType === "lose") ? "lose" : "win";
        const cellClass = lineType === "lose" ? "lose-line-cell" : "win-line-cell";

        if (getComputedStyle(boardEl).position === "static") {
            boardEl.classList.add("win-line-host");
        }

        const prevOverlay = boardEl.querySelector(`:scope > .${OVERLAY_CLASS}`);
        if (prevOverlay) {
            prevOverlay.remove();
        }
        boardEl.querySelectorAll(".win-line-cell, .lose-line-cell").forEach((cell) => {
            cell.classList.remove("win-line-cell", "lose-line-cell");
        });

        const boardRect = boardEl.getBoundingClientRect();
        if (boardRect.width === 0 || boardRect.height === 0) {
            return;
        }

        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("class", OVERLAY_CLASS);
        svg.setAttribute("viewBox", `0 0 ${boardRect.width} ${boardRect.height}`);
        svg.setAttribute("aria-hidden", "true");

        let minCellDim = 48;
        normalized.forEach((coords) => {
            const firstCell = findCell(boardEl, coords[0][0], coords[0][1]);
            if (firstCell) {
                const r = firstCell.getBoundingClientRect();
                minCellDim = Math.min(minCellDim, r.width || minCellDim, r.height || minCellDim);
            }
        });
        const strokeWidth = Math.max(4, Math.min(10, Math.round(minCellDim * 0.13)));

        const pending = [];

        normalized.forEach((coords, index) => {
            coords.forEach(([r, c]) => {
                const cell = findCell(boardEl, r, c);
                if (cell) {
                    cell.classList.add(cellClass);
                }
            });

            const startCell = findCell(boardEl, coords[0][0], coords[0][1]);
            const endCell = findCell(
                boardEl,
                coords[coords.length - 1][0],
                coords[coords.length - 1][1]
            );
            if (!startCell || !endCell) {
                return;
            }

            const sRect = startCell.getBoundingClientRect();
            const eRect = endCell.getBoundingClientRect();

            let x1 = sRect.left - boardRect.left + sRect.width / 2;
            let y1 = sRect.top - boardRect.top + sRect.height / 2;
            let x2 = eRect.left - boardRect.left + eRect.width / 2;
            let y2 = eRect.top - boardRect.top + eRect.height / 2;

            const dx = x2 - x1;
            const dy = y2 - y1;
            const length = Math.hypot(dx, dy);
            if (length < 1) {
                return;
            }

            const cellSpan = Math.min(sRect.width, sRect.height);
            const overshoot = cellSpan * 0.28;
            const ux = dx / length;
            const uy = dy / length;

            x1 -= ux * overshoot;
            y1 -= uy * overshoot;
            x2 += ux * overshoot;
            y2 += uy * overshoot;

            const totalLen = length + overshoot * 2;
            const lineEl = document.createElementNS(svgNS, "line");
            lineEl.setAttribute("x1", x1.toFixed(2));
            lineEl.setAttribute("y1", y1.toFixed(2));
            lineEl.setAttribute("x2", x2.toFixed(2));
            lineEl.setAttribute("y2", y2.toFixed(2));
            lineEl.setAttribute("stroke-width", String(strokeWidth));
            lineEl.setAttribute("class", `win-line-stroke${lineType === "lose" ? " is-lose" : ""}`);

            if (animate) {
                lineEl.style.strokeDasharray = `${totalLen}`;
                lineEl.style.strokeDashoffset = `${totalLen}`;
                lineEl.style.transitionDelay = `${index * 110}ms`;
                pending.push(lineEl);
            }

            svg.appendChild(lineEl);
        });

        boardEl.appendChild(svg);

        if (animate && pending.length > 0) {
            void svg.getBoundingClientRect();
            window.requestAnimationFrame(() => {
                pending.forEach((lineEl) => {
                    lineEl.classList.add("animate");
                    lineEl.style.strokeDashoffset = "0";
                });
            });
        }

        stateMap.set(boardEl, { lines: normalized, options: { lineType } });
        activeBoards.add(boardEl);
    }

    function draw(boardEl, lines, options) {
        render(boardEl, lines, options, true);
    }

    window.addEventListener("resize", () => {
        activeBoards.forEach((boardEl) => {
            if (!document.body.contains(boardEl)) {
                activeBoards.delete(boardEl);
                return;
            }
            const state = stateMap.get(boardEl);
            if (state) {
                render(boardEl, state.lines, state.options, false);
            }
        });
    });

    window.WinLine = {
        draw,
        clear
    };
})();
