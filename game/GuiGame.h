#pragma once

#include "BoardGame_Framework.h"
#include "Game.h"
#include "GUI.h"
#include "SUS_Game.h"
#include "json.hpp"
using json = nlohmann::json;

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

        json res;
        bool goodRequest = true;
        try {
            json arr = json::parse(requestJson);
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

            res["goodRequest"] = true;
            res["gameStatus"] = stringify_status(gameStatus);
            res["gameBoard"] = stringify_board(gameBoard);

            auto susBoard = std::dynamic_pointer_cast<SUS_Board>(this->board);
            if (susBoard) {
                res["scoreS"] = susBoard->get_score_s();
                res["scoreU"] = susBoard->get_score_u();
            }

            if (gameStatus == bgf::GameStatus::WIN) {
                res["winner"] = currentPlayer.get_name();
            }
            else if (gameStatus == bgf::GameStatus::LOSE) {
                res["winner"] = get_opponent(currentPlayer).get_name();
            }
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
        return res.dump(4);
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

    std::vector<std::vector<std::string>> stringify_board(std::vector<std::vector<T>> _board) {
        size_t rows = _board.size();
        size_t cols = _board[0].size();

        std::vector<std::vector<std::string>> newBoard(rows, std::vector<std::string>(cols, " "));

        for (int i = 0; i < rows; i++) {
            for (int j = 0; j < cols; j++) {
                newBoard[i][j] = std::string(1, _board[i][j]);
            }
        }

        return newBoard;
    }

};
