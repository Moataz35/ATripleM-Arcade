#pragma once

#include "json.hpp"
#include "GUI.h"
#include "Game.h"
#include "EndGame.h"
#include <memory>
#include "GameFactory.h"
using json = nlohmann::json;

class MainApp {
private:
    std::shared_ptr<GUI> gui;
    std::shared_ptr<IGame> game;
    GameType currentGameType;

public:
    MainApp()
     : gui(std::make_shared<GUI>("app/index.html", "Board Games")),
       game(nullptr) 
    {
        gui->connectUIeditor("cppPlayGame", [this](std::string req) {
            return changeGame(req);
        });

        gui->connect("cppRestartGame", [this](std::string req) {
            return restartGame(req);
        });
    }

    ~MainApp() {
        gui->disconnect("cppPlayGame");
        gui->disconnect("cppRestartGame");
    }

    void run() {
        gui->render();
    }

private:
    std::string changeGame(std::string requestJson) {
        bool goodRequest = true;
        try {
            json arr = json::parse(requestJson);
            int gameID = arr[0].get<int>();

            if (gameID >= gameFilePaths.size() || gameID < 0) {
                throw std::runtime_error("Invalid GameID. HTML file was not found");
            }

            GameType gameType = static_cast<GameType>(gameID);
            currentGameType = gameType;

            game.reset();
            game = GameFactory::createGame(gameType , gui);

            gui->changeHtmlFile(gameFilePaths[gameID]);
        }
        catch (std::runtime_error& error) {
            goodRequest = false;
        }

        if (!goodRequest) {
            return "{\"goodRequest\": false}";
        }
        return "{\"goodRequest\": true}";
    }

    std::string restartGame(std::string requestJson) {
        try {
            game.reset();
            game = GameFactory::createGame(currentGameType , gui);
        }
        catch (std::runtime_error& error) {
            return "{\"goodRequest\": false}";
        }
        return "{\"goodRequest\": true}";
    }
};
