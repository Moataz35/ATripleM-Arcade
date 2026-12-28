(function () {
    "use strict";

    const STYLE_ID = "opponent-popup-styles";
    const BACKDROP_ID = "opponent-popup-backdrop";

    const POPUP_CSS = `
        #${BACKDROP_ID} {
            position: fixed;
            inset: 0;
            z-index: 2147483647;
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            padding: 20px;
            background: radial-gradient(circle at 50% 18%, rgba(23, 37, 66, 0.86), rgba(4, 8, 18, 0.92));
            -webkit-backdrop-filter: blur(6px);
            backdrop-filter: blur(6px);
            font-family: "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
            animation: opp-fade-in 0.18s ease-out both;
        }

        #${BACKDROP_ID}.opp-closing {
            animation: opp-fade-out 0.18s ease-in both;
        }

        #${BACKDROP_ID} .opp-modal {
            box-sizing: border-box;
            width: min(540px, 100%);
            padding: 28px;
            border: 1px solid rgba(148, 163, 184, 0.24);
            border-radius: 20px;
            background: linear-gradient(160deg, #182642 0%, #0f172a 100%);
            box-shadow: 0 24px 70px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.03) inset;
            color: #f8fafc;
            animation: opp-pop-in 0.22s ease-out both;
        }

        #${BACKDROP_ID} .opp-eyebrow {
            margin-bottom: 10px;
            color: #7dd3fc;
            font-size: 0.72rem;
            font-weight: 700;
            letter-spacing: 0.16em;
            text-transform: uppercase;
        }

        #${BACKDROP_ID} .opp-title {
            margin: 0;
            font-size: 1.6rem;
            font-weight: 800;
            line-height: 1.2;
            letter-spacing: -0.02em;
        }

        #${BACKDROP_ID} .opp-subtitle {
            margin: 8px 0 22px;
            color: #94a3b8;
            font-size: 0.92rem;
            line-height: 1.5;
        }

        #${BACKDROP_ID} .opp-options {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        #${BACKDROP_ID} .opp-option {
            display: flex;
            align-items: center;
            gap: 14px;
            box-sizing: border-box;
            width: 100%;
            padding: 15px 16px;
            border: 1px solid rgba(148, 163, 184, 0.22);
            border-radius: 14px;
            background: rgba(255, 255, 255, 0.04);
            color: inherit;
            font: inherit;
            text-align: left;
            cursor: pointer;
            transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
        }

        #${BACKDROP_ID} .opp-option:hover:not(:disabled),
        #${BACKDROP_ID} .opp-option:focus-visible {
            outline: none;
            transform: translateY(-1px);
            border-color: #38bdf8;
            background: rgba(56, 189, 248, 0.11);
            box-shadow: 0 8px 24px rgba(56, 189, 248, 0.12);
        }

        #${BACKDROP_ID} .opp-option.opp-ai:hover:not(:disabled),
        #${BACKDROP_ID} .opp-option.opp-ai:focus-visible {
            border-color: #a78bfa;
            background: rgba(167, 139, 250, 0.12);
            box-shadow: 0 8px 24px rgba(167, 139, 250, 0.14);
        }

        #${BACKDROP_ID} .opp-option:disabled {
            cursor: wait;
            opacity: 0.55;
        }

        #${BACKDROP_ID} .opp-option.opp-selected:disabled {
            opacity: 1;
            border-color: #38bdf8;
            background: rgba(56, 189, 248, 0.14);
        }

        #${BACKDROP_ID} .opp-option.opp-ai.opp-selected:disabled {
            border-color: #a78bfa;
            background: rgba(167, 139, 250, 0.14);
        }

        #${BACKDROP_ID} .opp-option-icon {
            display: grid;
            flex: 0 0 auto;
            place-items: center;
            width: 44px;
            height: 44px;
            border-radius: 12px;
            background: rgba(56, 189, 248, 0.16);
            color: #7dd3fc;
        }

        #${BACKDROP_ID} .opp-option.opp-ai .opp-option-icon {
            background: rgba(167, 139, 250, 0.18);
            color: #c4b5fd;
        }

        #${BACKDROP_ID} .opp-option-icon svg {
            width: 24px;
            height: 24px;
            fill: currentColor;
            display: block;
        }

        #${BACKDROP_ID} .opp-option-text {
            display: flex;
            flex: 1;
            flex-direction: column;
            gap: 3px;
            min-width: 0;
        }

        #${BACKDROP_ID} .opp-option-title {
            font-size: 1rem;
            font-weight: 700;
            line-height: 1.25;
        }

        #${BACKDROP_ID} .opp-option-desc {
            color: #94a3b8;
            font-size: 0.82rem;
            line-height: 1.35;
        }

        #${BACKDROP_ID} .opp-option-tag {
            flex: 0 0 auto;
            padding: 5px 8px;
            border-radius: 999px;
            background: rgba(148, 163, 184, 0.14);
            color: #cbd5e1;
            font-size: 0.68rem;
            font-weight: 700;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            white-space: nowrap;
        }

        #${BACKDROP_ID} .opp-status {
            min-height: 1.25em;
            margin: 14px 2px 0;
            color: #94a3b8;
            font-size: 0.82rem;
            line-height: 1.35;
        }

        #${BACKDROP_ID} .opp-status.opp-error {
            color: #fca5a5;
        }

        #${BACKDROP_ID} .opp-status.opp-loading {
            color: #7dd3fc;
        }

        @media (max-width: 430px) {
            #${BACKDROP_ID} .opp-modal {
                padding: 22px;
            }

            #${BACKDROP_ID} .opp-title {
                font-size: 1.35rem;
            }

            #${BACKDROP_ID} .opp-option {
                gap: 11px;
                padding: 13px;
            }

            #${BACKDROP_ID} .opp-option-tag {
                display: none;
            }
        }

        @keyframes opp-fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        @keyframes opp-fade-out {
            from { opacity: 1; }
            to { opacity: 0; }
        }

        @keyframes opp-pop-in {
            from { opacity: 0; transform: translateY(10px) scale(0.97); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
    `;

    function ensureStyles() {
        if (document.getElementById(STYLE_ID)) {
            return;
        }

        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = POPUP_CSS;
        document.head.appendChild(style);
    }

    function openOpponentPopup() {
        if (document.getElementById(BACKDROP_ID)) {
            return;
        }

        ensureStyles();

        const backdrop = document.createElement("div");
        backdrop.id = BACKDROP_ID;
        backdrop.innerHTML = `
            <section class="opp-modal" role="dialog" aria-modal="true" aria-labelledby="opponent-popup-title" aria-describedby="opponent-popup-subtitle">
                <div class="opp-eyebrow">Match Setup</div>
                <h2 class="opp-title" id="opponent-popup-title">Choose Your Opponent</h2>
                <p class="opp-subtitle" id="opponent-popup-subtitle">Who are you playing against in this match?</p>

                <div class="opp-options">
                    <button type="button" class="opp-option opp-human" data-opponent="HUMAN">
                        <span class="opp-option-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3Zm-8 0c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3Zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13Zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 2.02 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5Z"/>
                            </svg>
                        </span>
                        <span class="opp-option-text">
                            <span class="opp-option-title">Human Opponent</span>
                            <span class="opp-option-desc">Play locally against a friend</span>
                        </span>
                        <span class="opp-option-tag">2 Players</span>
                    </button>

                    <button type="button" class="opp-option opp-ai" data-opponent="AI">
                        <span class="opp-option-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M11 2h2v3h2.5A3.5 3.5 0 0 1 19 8.5V11h1a1 1 0 1 1 0 2h-1v2.5a3.5 3.5 0 0 1-3.5 3.5h-7A3.5 3.5 0 0 1 5 15.5V13H4a1 1 0 1 1 0-2h1V8.5A3.5 3.5 0 0 1 8.5 5H11V2Zm-2.5 5A1.5 1.5 0 0 0 7 8.5v7A1.5 1.5 0 0 0 8.5 17h7a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 15.5 7h-7Zm1 3.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Zm5 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM9.5 14.5h5a.75.75 0 0 1 0 1.5h-5a.75.75 0 0 1 0-1.5Z"/>
                            </svg>
                        </span>
                        <span class="opp-option-text">
                            <span class="opp-option-title">AI Opponent</span>
                            <span class="opp-option-desc">Play against the computer</span>
                        </span>
                        <span class="opp-option-tag">1 Player</span>
                    </button>
                </div>

                <p class="opp-status" role="status" aria-live="polite"></p>
            </section>
        `;

        document.body.appendChild(backdrop);

        const buttons = Array.from(backdrop.querySelectorAll(".opp-option"));
        const status = backdrop.querySelector(".opp-status");
        let sending = false;

        async function chooseOpponent(button) {
            if (sending) {
                return;
            }

            const opponentType = button.dataset.opponent;
            sending = true;
            buttons.forEach((item) => { item.disabled = true; });
            button.classList.add("opp-selected");
            status.textContent = "Starting match...";
            status.className = "opp-status opp-loading";

            try {
                if (typeof window.cppSelectOpponent !== "function") {
                    throw new Error("Game launcher is not available.");
                }

                const response = await window.cppSelectOpponent(opponentType);
                if (!response || response.goodRequest === false) {
                    throw new Error("Could not start the match. Please try again.");
                }

                backdrop.classList.add("opp-closing");
                window.setTimeout(() => backdrop.remove(), 180);
                document.dispatchEvent(new CustomEvent("opponent-selected", {
                    detail: { opponent: opponentType }
                }));
            } catch (error) {
                sending = false;
                buttons.forEach((item) => { item.disabled = false; });
                button.classList.remove("opp-selected");
                status.textContent = (error && error.message) ? error.message : "Could not start the match.";
                status.className = "opp-status opp-error";
            }
        }

        buttons.forEach((button) => {
            button.addEventListener("click", () => {
                chooseOpponent(button);
            });
        });

        window.requestAnimationFrame(() => {
            if (buttons[0]) {
                buttons[0].focus();
            }
        });
    }

    window.OpponentPopup = {
        open: openOpponentPopup
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", openOpponentPopup);
    } else {
        openOpponentPopup();
    }
})();
