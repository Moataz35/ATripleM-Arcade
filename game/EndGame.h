#pragma once

#include "BoardGame_Framework.h"
#include "GuiGame.h"
#include "GUI.h"
#include "XO_Game.h"
#include "Obstacles_XO_Game.h"
#include "memory_game.h"
#include "Infinity_XO_Game.h"
#include "SUS_Game.h"
#include "connect4_Game.h"
#include "diamond.h"
#include "misere.h"
#include <vector>

enum class GameType {
    XO, OBSTACLES_XO, MEMORY_XO , INFINITY_XO , SUS , CONNECT4, DIAMOND_XO, MISERE_XO
};

inline std::vector<std::string> gameFilePaths = {
    "xo/frontend/index.html",
    "obstacles_xo/frontend/index.html",
    "memory_game/frontend/index.html",
    "Infinity_xo/frontend/index.html",
    "sus/frontend/index.html",
    "connect4/frontend/index.html",
    "Diamond/frontend/index.html"
    "Misere/frontend/index.html"
};

class XOGame : public GuiGame<char> {
public:
    XOGame(std::shared_ptr<GUI> gui_pointer) 
    : GuiGame<char>(
        "XO",
        std::make_shared<XOBoard>(),
        {
            std::make_shared<bgf::Player<char>>("Player1", 'X', bgf::PlayerType::HUMAN),
            std::make_shared<bgf::Player<char>>("Player2", 'O', bgf::PlayerType::HUMAN)
        },
        gui_pointer
      ){}
};

class ObstaclesXOGame : public GuiGame<char> {
public:
    ObstaclesXOGame(std::shared_ptr<GUI> gui_pointer) 
    : GuiGame<char>(
        "Obstacles XO",
        std::make_shared<ObstaclesXOBoard>(),
        {
            std::make_shared<bgf::Player<char>>("Player1", 'X', bgf::PlayerType::HUMAN),
            std::make_shared<bgf::Player<char>>("Player2", 'O', bgf::PlayerType::HUMAN)
        },
        gui_pointer
      ){}
};

class MemoryGame : public GuiGame<char> {
public:
    MemoryGame(std::shared_ptr<GUI> gui_pointer) 
    : GuiGame<char>(
        "Memory Game",
        std::make_shared<MemoryBoard>(),
        {
            std::make_shared<bgf::Player<char>>("Player1", 'X', bgf::PlayerType::HUMAN),
            std::make_shared<bgf::Player<char>>("Player2", 'O', bgf::PlayerType::HUMAN)
        },
        gui_pointer
      ){}
};

class InfinityXOGame : public GuiGame<char> {
public: 
    InfinityXOGame(std::shared_ptr<GUI> gui_pointer)
    : GuiGame<char>(
        "Infinity XO" , 
        std::make_shared<Infinity_XO_Board>() ,
        {
            std::make_shared<bgf::Player<char>>("Player1", 'X', bgf::PlayerType::HUMAN),
            std::make_shared<bgf::Player<char>>("Player2", 'O', bgf::PlayerType::HUMAN)
        },
        gui_pointer
    ){}
};

class SUSGame : public GuiGame<char> {
public: 
    SUSGame(std::shared_ptr<GUI> gui_pointer)
    : GuiGame<char>(
        "SUS" , 
        std::make_shared<SUS_Board>() ,
        {
            std::make_shared<bgf::Player<char>>("Player1", 'S', bgf::PlayerType::HUMAN),
            std::make_shared<bgf::Player<char>>("Player2", 'U', bgf::PlayerType::HUMAN)
        },
        gui_pointer
    ){}
};

class Connect4Game : public GuiGame<char>{
public:
    Connect4Game(std::shared_ptr<GUI> gui_pointer)
    : GuiGame<char>(
        "Connect 4" , 
        std::make_shared<Connect4_Board>() ,
        {
            std::make_shared<bgf::Player<char>>("Player1", 'X', bgf::PlayerType::HUMAN),
            std::make_shared<bgf::Player<char>>("Player2", 'O', bgf::PlayerType::HUMAN)
        },
        gui_pointer
    ){}
};

class DiamondGame : public GuiGame<char> {
public:
    DiamondGame(std::shared_ptr<GUI> gui_pointer)
    : GuiGame<char>(
        "Diamond XO" ,
        std::make_shared<DiamondBoard>(),
        {
            std::make_shared<bgf::Player<char>>("Player 1", 'X', bgf::PlayerType::HUMAN),
            std::make_shared<bgf::Player<char>>("Player 2", 'O', bgf::PlayerType::HUMAN)
        },
        gui_pointer
    ){}
};

class MisereGame : public GuiGame<char> {
public:
    MisereGame(std::shared_ptr<GUI> gui_pointer)
    : GuiGame<char>(
        "Misere XO" ,
        std::make_shared<MisereBoard>(),
        {
            std::make_shared<bgf::Player<char>>("Player 1", 'X', bgf::PlayerType::HUMAN),
            std::make_shared<bgf::Player<char>>("Player 2", 'O', bgf::PlayerType::HUMAN)
        },
        gui_pointer
    ){}
};