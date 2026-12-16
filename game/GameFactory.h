#pragma once

#include "EndGame.h"
#include "Game.h"
#include "GUI.h"


class GameFactory {
public:
    GameFactory(){};

    static std::shared_ptr<IGame> createGame(GameType gameType , std::shared_ptr<GUI> gui){
        switch (gameType){
            case GameType::XO: return std::make_shared<XOGame>(gui);
            case GameType::OBSTACLES_XO: return std::make_shared<ObstaclesXOGame>(gui);
            case GameType::MEMORY_XO: return std::make_shared<MemoryGame>(gui);
            case GameType::INFINITY_XO: return std::make_shared<InfinityXOGame>(gui);
            case GameType::SUS: return std::make_shared<SUSGame>(gui);
            case GameType::CONNECT4: return std::make_shared<Connect4Game>(gui);
            default: throw std::runtime_error("unknown game type");
        }
    }

};
