#include "json.h"
#define NOMINMAX
#include "webview.h"
#include "BoardGame_Framework.h"
#include "XO_Game.h"
#include <string>
#include <iostream>
#include <optional>
#include <memory>

void play_XO();

int main() {
    play_XO();
    return 0;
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


void play_XO() {
    auto board = std::make_shared<XOBoard>();
    auto ui = std::make_shared<XOGUI>();
    auto players = ui->setup_players();

    bgf::GameEngine<char> game(board, players, ui);

    /*
        We need to:

        - connect JS::playerMove() to CPP::GameEngine::submit_move() We will receive [row: string, col: string] from JS 
            - Convert row and col to int values
            - Get current player symbol from the GameEngine method
            - Create a Move<char> object with these values
            - call submit_move() with these data

        - connect JS::getUpdatedBoard() to CPP::XOBoard::get_board_matrix()
    */

    ui->window.bind("cpp_print", [&](std::string args) {
        JsonArray arr = json::parse_array(args);
        std::cout << args[0] << std::endl;
        return "[1, 3, 5]";
    });

    ui->window.bind("cpp_playerMove", [&](std::string args) {
        // Expected args to be [row: string, col: string]
        JsonArray arr = json::parse_array(args);
        
        int row = std::stoi(arr[0].get<std::string>());
        int col = std::stoi(arr[1].get<std::string>());
        char symbol = game.get_current_player().get_symbol();
        bool status = game.submit_move(bgf::Move<char>(row, col, symbol));

        bgf::GameStatus gameStatus = game.get_status();
        std::string result = status ? stringify_status(gameStatus) : "Invalid Move";

        JsonValue tempValue(result);
        return json::stringify(tempValue);
    });

    ui->window.bind("cpp_getUpdatedBoard", [&](std::string args) {
        // Expected args to be []
        auto updatedBoard = game.get_board().get_board_matrix();
        JsonValue jsonGrid = updatedBoard;
        return json::stringify(jsonGrid);
    });

    ui->render();
}
