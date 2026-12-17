#pragma once

#include "BoardGame_Framework.h"
#include "Game.h"
#include "GUI.h"
#include "SUS_Game.h"
#include "json.hpp"
#include <type_traits>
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

        gui->connect("cppSetPlayerInfo", [this](std::string req) {
            return setPlayerInfo(req);
        });
    }

    ~GuiGame() {
        gui->disconnect("cppPlayerMove");
        gui->disconnect("cppSetPlayerInfo");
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

    std::vector<std::vector<std::string>> stringify_board(const std::vector<std::vector<T>>&  _board) {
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

    std::string setPlayerInfo(std::string requestJson) {
        bool goodRequest = true;
        try {
            json playersArray = json::parse(requestJson);
            
            if (playersArray.size() < 2) {
                throw std::runtime_error("Invalid Arguments");
            }

            json p1 = playersArray[0];
            json p2 = playersArray[1];

            auto player1 = create_player(p1);
            auto player2 = create_player(p2);

            bool updated = this->updatePlayers(player1, player2);
            
            if (!updated) {
                throw std::runtime_error("Invalid Players Info");
            }
        }
        catch (std::exception& error) {
            goodRequest = false;
        }
        
        return goodRequest ? "{\"goodRequest\": false}" : "{\"goodRequest\": true}";
    }

    std::shared_ptr<bgf::Player<T>> create_player(json& playerObject) {
        if (!playerObject.is_object()) {
            return nullptr;
        }

        std::string playerName;
        T playerSymbol = T();
        bgf::PlayerType playerType = bgf::PlayerType::HUMAN;
        try {
            playerName = playerObject.value("playerName", "");
            if (playerName.size() != 1) 
            {
                throw std::runtime_error("Invalid Name");
            }

            std::string type = playerObject.value("playerType", "");
            playerType = get_player_type(type);

            if (playerObject.contains("playerSymbol")) {
                std::string symbol = playerObject.value("playerSymbol", "");
                if (symbol.size() != 1) 
                {
                    throw std::runtime_error("Invalid Symbol");
                }

                char c = symbol[0];
                if (std::is_same_v<T, int> && !isdigit(c)) {
                    throw std::runtime_error("Invalid Symbol");
                }

                if (std::is_same_v<T, int>) {
                    playerSymbol = c - '0';
                }
                else {
                    playerSymbol = c;
                }
            }
        }
        catch (std::exception& error) {
            return nullptr;
        }

        return create_player(playerName, playerSymbol, playerType);
    }
    
    std::shared_ptr<bgf::Player<T>> create_player(const std::string& name, T symbol, bgf::PlayerType type) {

        switch (type) {
            case bgf::PlayerType::HUMAN:
                return std::make_shared<bgf::Player<T>>(name, symbol, type);
            
            default:
                return std::make_shared<bgf::RandomPlayer<T>>(name, symbol);
        }
    }

    bgf::PlayerType get_player_type(const std::string& type) {
        if (type == "HUMAN") {
            return bgf::PlayerType::HUMAN;
        }

        if (type == "RANDOM") {
            return bgf::PlayerType::RANDOM;
        }

        if (type == "AI") {
            return bgf::PlayerType::AI;
        }

        throw std::runtime_error("Unknown player type");
    }
};
