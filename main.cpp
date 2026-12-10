#include "json.h"
#define NOMINMAX
#include "webview.h"
#include "BoardGame_Framework.h"
#include "BoardGame_Extension.h"
#include "XO_Game.h"
#include "Obstacles_XO_Game.h"
#include "memory_game.h"
#include "Game.h"
#include "FixIO.h"
#include <string>
#include <iostream>
#include <optional>
#include <memory>
#include <vector>
#include <format>
#include <source_location>
#include <filesystem>
#define share std::make_shared
namespace fs = std::filesystem;

fs::path getSourceDirectory();

int main() {
    rootDirectory = getSourceDirectory();

    std::vector<std::shared_ptr<IGame>> games = {
        share<Game<char>>("Obstacles XO", share<ObstaclesXOBoard>(), share<ObstaclesXOConsoleUI>()),
        share<Game<char>>("Memory XO", share<MemoryBoard>(), share<MemoryConsoleUI>())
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

fs::path getSourceDirectory() {
    auto sourcePath = std::source_location::current().file_name();
    auto parentPath = fs::path(sourcePath).parent_path();
    return parentPath;
}
