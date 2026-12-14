const btn = document.getElementById("play");

btn.addEventListener("click", async () => {
    const response = await cppPlayGame(0);

    if (!response.goodRequest) {
        console.log("Could not change game");
    }
});
