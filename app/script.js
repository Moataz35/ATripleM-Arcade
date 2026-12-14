const $ = (id) => document.getElementById(id);
const pageTitle = $("page-title");
const hubView = $("hub-view");
const playView = $("play-view");
const gamesGrid = $("games-grid");
const gameTabs = $("game-tabs");
const btnAllGames = $("btn-all-games");
const btnReset = $("btn-reset");
const setupP1Badge = $("setup-p1-badge");
const setupP2Badge = $("setup-p2-badge");

const runner = ArcadeCore.createRunner({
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
}, {
    isHub: true,
    onStart(def) {
        pageTitle.textContent = def.title;
        setupP1Badge.textContent = def.p1Badge || "X";
        setupP2Badge.textContent = def.p2Badge || "O";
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
