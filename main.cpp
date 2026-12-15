#define NOMINMAX
#include "MainApp.h"
#include <source_location>
#include <filesystem>
namespace fs = std::filesystem;

fs::path getSourceDirectory();

// void play_xo() {
//     auto ui = std::make_shared<XOConsoleUI>();
//     auto board = std::make_shared<XOBoard>();
//     auto players = ui->setup_players();

//     bgf::GameEngine<char> game(board, players, ui);
//     game.run();
// }

// void play_Infiniy_xo(){
//     auto ui = std::make_shared<Infinity_XO_Board_UI>();
//     auto board = std::make_shared<Infinity_XO_Board>();
//     auto player = ui->setup_players();

//     bgf::GameEngine<char> game(board , player , ui);
//     game.run();
// }

int main() {
    rootDirectory = getSourceDirectory();
    
    MainApp app;
    app.run();
    
    return 0;
}

fs::path getSourceDirectory() {
    auto sourcePath = std::source_location::current().file_name();
    auto parentPath = fs::path(sourcePath).parent_path();
    return parentPath;
}
