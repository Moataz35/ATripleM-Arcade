#pragma once

#include "json.h"
#include "GUI.h"
#include "Game.h"
#include "EndGame.h"
#include <memory>

class MainApp {
private:
    std::shared_ptr<GUI> gui;
    std::shared_ptr<IGame> game;

public:
    MainApp()
     : gui(std::make_shared<GUI>("frontend/index.html", "Board Games")),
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
            JsonArray arr = json::parse_array(requestJson);
            int gameID = arr[0].get<int>();

            if (gameID >= gameFilePaths.size() || gameID < 0) {
                throw std::runtime_error("Invalid GameID. HTML file was not found");
            }

            // change html file
            // gui->changeHtmlFile(gameFilePaths[gameID]);
            gui->changeHtmlFile("xo/frontend/index.html");

            // change game object
            GameType gameType = static_cast<GameType>(gameID);
            // game = CreateGame(gameType, gui);
            game.reset();
            game = std::make_shared<XOGame>(gui);
        }
        catch (std::runtime_error& error) {
            goodRequest = false;
        }
        catch (InvalidJsonFormat& error) {
            goodRequest = false;
        }

        if (!goodRequest) {
            return "{\"goodRequest\": false}";
        }
        return "{\"goodRequest\": true}";
    }
};
