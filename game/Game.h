#pragma once

#include "BoardGame_Framework.h"
#include <exception>

class IGame {
public:
    virtual ~IGame() = default;
    virtual void play() = 0;
};

enum class OpponentType {
    HUMAN,
    AI
};

template<typename T>
class Game : public IGame {
protected:
    std::string name;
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

    std::string getName() {
        return name;
    }

    virtual void play() = 0;
  
    bool updatePlayers(std::shared_ptr<bgf::Player<T>> p1, std::shared_ptr<bgf::Player<T>> p2) {
        if (!p1 || !p2 || p1->get_name() == p2->get_name()) {
            return false;
        }

        players[0] = p1;
        players[1] = p2;        
        return true;
    }
    
};
