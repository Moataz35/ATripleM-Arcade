// #include "json.h"
#define NOMINMAX
// #include "webview.h"
#include "BoardGame_Framework.h"
#include "XO_Game.h"
#include "Obstacles_XO_Game.h"
#include "memory_game.h"
#include "misere.h"
#include "diamond.h"
#include "Game.h"
#include "FixIO.h"
#include <string>
#include <iostream>
#include <optional>
#include <memory>
#include <vector>
#include <format>
#define share std::make_shared


int main() {
    std::vector<std::shared_ptr<IGame>> games = {
        share<Game<char>>("Obstacles XO", share<ObstaclesXOBoard>(), share<ObstaclesXOConsoleUI>()),
        share<Game<char>>("Memory XO", share<MemoryBoard>(), share<MemoryConsoleUI>()),
        share<Game<char>>("Misere Tic-Tac-Toe", share<MisereBoard>(), share<MisereConsoleUI>()),
        share<Game<char>>("Diamond Tic-Tac-Toe", share<DiamondBoard>(), share<DiamondConsoleUI>())
    };

    std::cout << "=================================================\n";
    std::cout << "================== Games List ===================\n";
    std::cout << "=================================================\n";
    for (int i = 0; i < games.size(); i++) {
        std::cout << std::format("{}. {}\n", i + 1, games[i]->name);
    }

    int choice = Console::recursiveGetUserInput<int>(
        std::format("Enter a number between {} and {}: ", 1, games.size()),
        [&](const int& x) { return x >= 1 && x <= games.size(); },
        "Invalid Input"
    );
    
    choice--;
    games[choice]->play();
    return 0;
}

// #include "lib/BoardGame_Framework.h"
// #include "Tic-Tac/backend/tic.h"
// #include <iostream>
// #include <limits>
// #include <memory>
// void play_tic4x4() {
//     auto ui = std::make_shared<TicConsoleUI>();
//     auto board = std::make_shared<TicBoard>();
//     auto players = ui->setup_players();

//     bgf::GameEngine<char> game(board, players, ui);
//     game.run();
// }
// int main() {
//     while (true) {
//         std::cout << "\n==============================\n"
//                     << "   FCAI Board Games Menu\n"
//                     << "==============================\n"
//                     << "1. 4x4 Tic-Tac-Toe\n"
//                     << "0. Exit\n"
//                     << "Choose a game: ";
//         int choice;
//         if (!(std::cin >> choice)) {
//             std::cin.clear();
//             std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
//             continue;
//         }
//         if (choice == 0) break;
//         switch (choice) {
//         case 1:
//             play_tic4x4();
//             break;
//         default:
//             std::cout << "Invalid choice. Try again.\n";
//             break;
//         }
//     }
//     return 0;
// }