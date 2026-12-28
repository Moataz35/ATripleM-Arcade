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
    GameType currentGameType = GameType::XO;
    OpponentType currentOpponentType = OpponentType::HUMAN;

public:
    MainApp()
     : gui(std::make_shared<GUI>("app/index.html", "Board Games")),
       game(nullptr) 
    {
        gui->connectUIeditor("cppPlayGame", [this](std::string req) {
            return changeGame(req);
        });

        gui->connectUIeditor("cppSelectOpponent", [this](std::string req) {
            return selectOpponent(req);
        });

        gui->connect("cppRestartGame", [this](std::string req) {
            return restartGame(req);
        });
    }

    ~MainApp() {
        gui->disconnect("cppPlayGame");
        gui->disconnect("cppSelectOpponent");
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
            currentOpponentType = OpponentType::HUMAN;

            game.reset();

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

    std::string selectOpponent(std::string requestJson) {
        bool goodRequest = true;
        try {
            json arr = json::parse(requestJson);
            if (arr.empty() || !arr[0].is_string()) {
                throw std::runtime_error("Missing opponent type");
            }

            const std::string raw = arr[0].get<std::string>();
            if (raw == "HUMAN" || raw == "Human" || raw == "human") {
                currentOpponentType = OpponentType::HUMAN;
            }
            else if (raw == "AI" || raw == "Ai" || raw == "ai") {
                currentOpponentType = OpponentType::AI;
            }
            else {
                throw std::runtime_error("Invalid opponent type");
            }

            game.reset();
            game = GameFactory::createGame(currentGameType, gui, currentOpponentType);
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
            game = GameFactory::createGame(currentGameType , gui, currentOpponentType);
        }
        catch (std::runtime_error& error) {
            return "{\"goodRequest\": false}";
        }
        return "{\"goodRequest\": true}";
    }
};
