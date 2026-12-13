const btn = document.getElementById("play");
const ticBtn = document.getElementById("play-tic");

btn.addEventListener("click", async () => {
    const response = await cppPlayGame(0);

    if (!response.goodRequest) {
        console.log("Could not change game");
    }
});

if (ticBtn) {
    ticBtn.addEventListener("click", async () => {
        const response = await cppPlayGame(3);

        if (!response.goodRequest) {
            console.log("Could not start 4x4 Moving Tic-Tac-Toe");
        }
    });
}
