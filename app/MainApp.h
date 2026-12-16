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

public:
    MainApp()
     : gui(std::make_shared<GUI>("app/index.html", "Board Games")),
       game(nullptr) 
    {
        gui->connectUIeditor("cppPlayGame", [&](std::string req) {
            return changeGame(req);
        });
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

            gui->changeHtmlFile(gameFilePaths[gameID]);

            GameType gameType = static_cast<GameType>(gameID);

            game = GameFactory::createGame(gameType , gui);
        }
        catch (std::runtime_error& error) {
            goodRequest = false;
        }

        if (!goodRequest) {
            return "{\"goodRequest\": false}";
        }
        return "{\"goodRequest\": true}";
    }
};
