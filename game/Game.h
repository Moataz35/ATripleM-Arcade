#pragma once

#include "BoardGame_Framework.h"
#include "BoardGame_Extension.h"
#include "json.h"

class IGame {
protected:
    std::string name;
public:
    virtual ~IGame() = default;
    std::string getName() {
        return name;
    }
    virtual void play() = 0;
};

template<typename T>
class Game : public IGame {
protected:
    std::shared_ptr<bgf::Board<T>> board;
    std::array<std::shared_ptr<bgf::Player<T>>, 2> players;
    bgf::GameEngine<T> engine;

public:
    Game(const std::string& gameName,
         std::shared_ptr<bgf::Board<T>> board_pointer,
         std::shared_ptr<bgf::UI<T>> ui_pointer
        ) 
        : board(board_pointer),
          players(
            std::make_shared<bgf::Player<char>>("Player1", 'X', bgf::PlayerType::HUMAN),
            std::make_shared<bgf::Player<char>>("Player2", 'O', bgf::PlayerType::HUMAN)
          ),
          engine(board, players, ui_pointer)
    {
        name = gameName;
    }

    virtual void play() override{
        // Take the actual players info and update players
        engine.run();
    }
   
};
