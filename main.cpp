#define NOMINMAX
#include "MainApp.h"
#include <source_location>
#include <filesystem>
namespace fs = std::filesystem;

fs::path getSourceDirectory();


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
