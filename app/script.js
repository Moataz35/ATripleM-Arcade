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
