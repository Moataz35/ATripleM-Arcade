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

//------------------------------------------------------------------
template<typename T>
class ConsoleGame : public Game<T> {
protected:
    std::shared_ptr<bgf::ConsoleUI<T>> ui;
public:
    ConsoleGame(const std::string& gameName,
                std::shared_ptr<bgf::Board<T>> board_pointer,
                std::shared_ptr<bgf::ConsoleUI<T>> ui_pointer
               )
               : Game<T>(gameName, board_pointer, ui_pointer), ui(ui_pointer)
    {

    }

    void play() override {
        update_players(ui->setup_players());
        this->engine.run();
        
    }

    void update_players(std::array<std::shared_ptr<bgf::Player<T>>, 2> newPlayers) {
        for (int i = 0; i < this->players.size(); i++) {
            *(this->players[i]) = *(this->newPlayers[i]);
        }
    }
};
    
//------------------------------------------------------------------
template<typename T>
class GuiGame : public Game<T> {
protected:
    std::shared_ptr<GUI<T>> gui;
public:
    GuiGame(const std::string& gameName,
            std::shared_ptr<bgf::Board<T>> board_pointer,
            std::shared_ptr<GUI<T>> ui_pointer
           )
           : Game<T>(gameName, board_pointer, ui_pointer), gui(ui_pointer)
    {
        gui->connect("cppPlayerMove", [&](std::string req) -> std::string {
            return playerMove(req);
        });
    }

    void play() override {

        gui->render();
    }

    std::string playerMove(std::string requestJson) {

        JsonObject res;
        bool goodRequest = true;
        try {
            JsonArray arr = json::parse_array(requestJson);
            int row = arr[0].get<int>();
            int column = arr[1].get<int>();

            char symbol = this->engine.get_current_player().get_symbol();
            bool moveStatus = this->engine.submit_move(bgf::Move<char>(row, column, symbol));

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

            const bgf::Player<T>& currentPlayer = this->engine.get_current_player();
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

};
