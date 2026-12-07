#pragma once

#include "BoardGame_Framework.h"

class IGame {
public:
    std::string name;
    virtual ~IGame() = default;
    virtual void play() = 0;
};

template<typename T>
class Game : public IGame {
private:
    std::shared_ptr<bgf::Board<T>> board;
    std::shared_ptr<bgf::UI<T>> ui;

public:
    Game(std::string gameName, std::shared_ptr<bgf::Board<T>> board_pointer,
        std::shared_ptr<bgf::UI<T>> ui_pointer) : board(board_pointer), ui(ui_pointer) {
        name = gameName;
    }

    virtual void play() {
        bgf::GameEngine<T> engine(board, ui->setup_players(), ui);
        engine.run();
    }
};
