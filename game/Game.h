#pragma once

#include "BoardGame_Framework.h"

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
         std::array<std::shared_ptr<bgf::Player<T>>, 2> _players,
         std::shared_ptr<bgf::UI<T>> ui_pointer
        ) 
        : board(board_pointer),
          players(_players),
          engine(board, _players, ui_pointer)
    {
        name = gameName;
    }

    virtual void play() = 0;
   
};
