// #include "json.h"
#define NOMINMAX
// #include "webview.h"
#include "BoardGame_Framework.h"
#include "BoardGame_Extension.h"
#include "XO_Game.h"
#include "Obstacles_XO_Game.h"
#include "memory_game.h"
#include "misere.h"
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

    
    return 0;
}

fs::path getSourceDirectory() {
    auto sourcePath = std::source_location::current().file_name();
    auto parentPath = fs::path(sourcePath).parent_path();
    return parentPath;
}
