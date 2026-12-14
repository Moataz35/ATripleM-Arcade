#pragma once

#include "BoardGame_Framework.h"
#include "Game.h"

template<typename T>
class ConsoleGame : public Game<T> {
protected:
    std::shared_ptr<bgf::ConsoleUI<T>> ui;
public:
    ConsoleGame(const std::string& gameName,
                std::shared_ptr<bgf::Board<T>> board_pointer,
                std::array<std::shared_ptr<bgf::Player<T>>, 2> _players,
                std::shared_ptr<bgf::ConsoleUI<T>> ui_pointer
                )
                : Game<T>(gameName, board_pointer, _players, ui_pointer), ui(ui_pointer)
    {

    }

    void play() override {
        update_players(ui->setup_players());
        this->engine.run();
        
    }

    void update_players(std::array<std::shared_ptr<bgf::Player<T>>, 2> newPlayers) {
        for (int i = 0; i < this->players.size(); i++) {
            *(this->players[i]) = *(newPlayers[i]);
        }
    }
};
