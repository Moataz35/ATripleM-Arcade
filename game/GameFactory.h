#pragma once

#include "EndGame.h"
#include "Game.h"
#include "GUI.h"

class GameFactory {
public:
    GameFactory() {}

    static std::shared_ptr<IGame> createGame(GameType gameType, std::shared_ptr<GUI> gui, OpponentType opponentType = OpponentType::HUMAN) {
        switch (gameType) {
            case GameType::XO:          return std::make_shared<XOGame>(gui, opponentType);
            case GameType::OBSTACLES_XO:return std::make_shared<ObstaclesXOGame>(gui, opponentType);
            case GameType::MEMORY_XO:   return std::make_shared<MemoryGame>(gui, opponentType);
            case GameType::INFINITY_XO: return std::make_shared<InfinityXOGame>(gui, opponentType);
            case GameType::SUS:         return std::make_shared<SUSGame>(gui, opponentType);
            case GameType::CONNECT4:    return std::make_shared<Connect4Game>(gui, opponentType);
            case GameType::DIAMOND_XO:  return std::make_shared<DiamondGame>(gui, opponentType);
            case GameType::MISERE_XO:   return std::make_shared<MisereGame>(gui, opponentType);
            case GameType::XO55:        return std::make_shared<XO55Game>(gui, opponentType);
            case GameType::XO_WORD:     return std::make_shared<XOWordGame>(gui, opponentType);
            case GameType::TIC_TAC:     return std::make_shared<TicGame>(gui, opponentType);
            case GameType::PYRAMID:     return std::make_shared<PyramidGame>(gui, opponentType);
            default: throw std::runtime_error("unknown game type");
        }
    }
};
