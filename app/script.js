const gamesGrid = document.getElementById('gamesGrid');
const statusEl = document.getElementById('status');

gamesGrid.addEventListener('click', async (event) => {
    const card = event.target.closest('.game-card');
    if (!card) return;

    const gameId = Number(card.dataset.gameId);
    statusEl.textContent = '';

    try {
        const response = await cppPlayGame(gameId);

        if (!response || !response.goodRequest) {
            const message = (response && response.error) ? response.error : 'Could not open the selected game.';
            statusEl.textContent = message;
            console.error('Could not change game:', message);
        }
        // On success the backend navigates to the game's HTML page.
    } catch (err) {
        statusEl.textContent = 'Failed to start the game.';
        console.error('Failed to start the game:', err);
    }
});
