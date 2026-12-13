#pragma once

#include "BoardGame_Framework.h"
#include "Game.h"
#include "GUI.h"

template<typename T>
class GuiGame : public Game<T> {
protected:
    std::shared_ptr<GUI> gui;

public:
    GuiGame(const std::string& gameName,
            std::shared_ptr<bgf::Board<T>> board_pointer,
            std::array<std::shared_ptr<bgf::Player<T>>, 2> _players,
            std::shared_ptr<GUI> gui_pointer
           )
           : Game<T>(gameName, board_pointer, _players, nullptr), gui(gui_pointer)
    {
        gui->connect("cppPlayerMove", [this](std::string req) -> std::string {
            return playerMove(req);
        });
    }

    ~GuiGame() {
        gui->disconnect("cppPlayerMove");
    }

    void play() override {

        gui->render();
    }

private:
    std::string playerMove(std::string requestJson) {

        JsonObject res;
        bool goodRequest = true;
        try {
            JsonArray arr = json::parse_array(requestJson);
            if (arr.size() < 2) {
                throw std::runtime_error("Invalid Arguments");
            }
            int row = arr[0].get<int>();
            int column = arr[1].get<int>();

            const bgf::Player<T>& currentPlayer = this->engine.get_current_player();
            T symbol = this->engine.get_current_player().get_symbol();
            bool moveStatus = this->engine.submit_move(bgf::Move<T>(row, column, symbol));

            if (!moveStatus) {
                throw std::runtime_error("Invalid Move");
            }

            auto gameStatus = this->engine.get_status();
            auto gameBoard = this->board->get_board_matrix();

            res = {
                {"goodRequest", true},
                {"gameStatus", stringify_status(gameStatus)},
                {"gameBoard", gameBoard}
            };

            if (gameStatus == bgf::GameStatus::WIN) {
                res.insert({"winner", currentPlayer.get_name()});
            }
            else if (gameStatus == bgf::GameStatus::LOSE) {
                res.insert({"winner", get_opponent(currentPlayer).get_name()});
            }
        }
        catch (InvalidJsonFormat& error) {
            goodRequest = false;
        }
        catch (std::runtime_error& error) {
            goodRequest = false;
        }

        if (!goodRequest) {
            return R"(
                {
                    "goodRequest": false
                }
            )";
        }
        return json::stringify(res);
    }

    const bgf::Player<T>& get_opponent(const bgf::Player<T>& current) {
        if (equal(*(this->players[0]), current)) {
            return *(this->players[1]);
        }
        return *(this->players[0]);
    }

    bool equal(const bgf::Player<T>& p1, const bgf::Player<T>& p2) {
        if (p1.get_name()   != p2.get_name())   return false;
        if (p1.get_symbol() != p2.get_symbol()) return false;
        if (p1.get_type()   != p2.get_type())   return false;
        return true;
    }

    std::string stringify_status(bgf::GameStatus status) {
    switch (status) {
        case bgf::GameStatus::WIN:
            return "WIN";
        case bgf::GameStatus::DRAW:
            return "DRAW";
        case bgf::GameStatus::LOSE:
            return "LOSE";
        default:
            return "IN PROGRESS";
    }
}

};
