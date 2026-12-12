#pragma once

#include "BoardGame_Framework.h"
#include "BoardGame_Extension.h"
#include "XO_Game.h"
#include "Obstacles_XO_Game.h"
#include "memory_game.h"
#include "GuiGame.h"

class XOGame : public GuiGame<char> {
public:
    XOGame(std::shared_ptr<GUI<char>> ui_pointer) 
    : GuiGame<char>(
        "XO",
        std::make_shared<XOBoard>(),
        ui_pointer
      ){}
};

class ObstaclesXOGame : public GuiGame<char> {
public:
    ObstaclesXOGame(std::shared_ptr<GUI<char>> ui_pointer) 
    : GuiGame<char>(
        "Obstacles XO",
        std::make_shared<ObstaclesXOBoard>(),
        ui_pointer
      ){}
};

class MemoryGame : public GuiGame<char> {
public:
    MemoryGame(std::shared_ptr<GUI<char>> ui_pointer) 
    : GuiGame<char>(
        "Memory Game",
        std::make_shared<MemoryBoard>(),
        ui_pointer
      ){}
};
