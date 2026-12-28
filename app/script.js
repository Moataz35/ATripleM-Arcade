const gamesGrid = document.getElementById('gamesGrid');
const statusEl = document.getElementById('status');

// Matches the order of GameType in game/EndGame.h; the existing C++ bridge
// cppPlayGame(gameId) accepts the numeric enum value.
const GAME_IDS = {
    XO: 0,
    OBSTACLES_XO: 1,
    MEMORY_XO: 2,
    INFINITY_XO: 3,
    SUS: 4,
    CONNECT4: 5,
    DIAMOND_XO: 6,
    MISERE_XO: 7,
    XO55: 8,
    XO_WORD: 9,
    TIC_TAC: 10,
    PYRAMID: 11
};

gamesGrid.addEventListener('click', async (event) => {
    const card = event.target.closest('[data-game]');
    if (!card) {
        return;
    }

    const game = card.dataset.game;
    const gameId = GAME_IDS[game];

    statusEl.textContent = '';

    if (gameId === undefined) {
        statusEl.textContent = `Unknown game: ${game}`;
        return;
    }

    if (typeof cppPlayGame !== 'function') {
        statusEl.textContent = 'Game launcher is not available.';
        return;
    }

    try {
        const response = await cppPlayGame(gameId);

        if (!response || response.goodRequest === false) {
            const message = response && response.error
                ? response.error
                : 'Could not open the selected game.';
            statusEl.textContent = message;
            console.error('Could not change game:', message);
        }
        // On success the backend navigates to the selected game's HTML page.
    } catch (error) {
        statusEl.textContent = 'Failed to start the game.';
        console.error('Failed to start the game:', error);
    }
});

gamesGrid.innerHTML = ArcadeCore.list.map((g) => `
    <article class="game-card" data-game="${g.id}">
        <div class="card-top">
            <span class="grid-badge">${g.badge}</span>
            <span class="tag-mono${g.danger ? " danger" : ""}">${g.tag}</span>
        </div>
        <div class="card-preview" aria-hidden="true">${ArcadeCore.renderMiniPreview(g.preview)}</div>
        <div class="card-body">
            <h2>${g.title}</h2>
            <p>${g.description}</p>
        </div>
        <button class="launch-btn" type="button">Open Board</button>
    </article>
`).join("");

gameTabs.innerHTML = ArcadeCore.list.map((g) =>
    `<button class="tab-btn" data-game="${g.id}" type="button">${g.tabLabel}</button>`
).join("");

function showHub() {
    runner.cleanup();
    $("end-modal").classList.add("hidden");
    playView.classList.add("hidden");
    hubView.classList.remove("hidden");
    btnAllGames.classList.add("hidden");
    btnReset.classList.add("hidden");
    pageTitle.textContent = "Board Games";
}

function selectGame(id) {
    const def = ArcadeCore.byId.get(id);
    if (!def) return;
    hubView.classList.add("hidden");
    playView.classList.remove("hidden");
    btnAllGames.classList.remove("hidden");
    btnReset.classList.remove("hidden");
    gameTabs.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.game === id));
    runner.startMatch(def);
}

gamesGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".game-card");
    if (card) selectGame(card.dataset.game);
});
gameTabs.addEventListener("click", (e) => {
    const tab = e.target.closest(".tab-btn");
    if (tab) selectGame(tab.dataset.game);
});
$("setup-bar").addEventListener("submit", (e) => {
    e.preventDefault();
    runner.startMatch();
});
btnAllGames.addEventListener("click", showHub);
btnReset.addEventListener("click", () => runner.startMatch());
$("btn-play-again").addEventListener("click", () => runner.startMatch());
$("btn-modal-hub").addEventListener("click", showHub);
