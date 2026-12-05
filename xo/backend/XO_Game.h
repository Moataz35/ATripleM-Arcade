#pragma once
 
#include "BoardGame_Framework.h"
#include "webview.h"
#include <array>
#include <memory>
#include <optional>
#include <string>
#include <vector>
#include <source_location>
#include <filesystem>
#include <iostream>
namespace fs = std::filesystem;


class XOBoard : public bgf::Board<char> {
private:
    static constexpr char BLANK = ' ';
    
public:
    XOBoard();

    bool update_board(const bgf::Move<char>& move) override;
    bool undo_move(const bgf::Move<char>& move) override;
    bool is_win(const bgf::Player<char>& player) const override;
    bool is_draw(const bgf::Player<char>& player) const override;

    std::unique_ptr<bgf::Board<char>> clone() const override;
    std::vector<bgf::Move<char>> get_valid_moves(char symbol) const override;
};


class XOGUI : public bgf::UI<char> {


public:
    webview::webview window;

    XOGUI() : window(true, nullptr) {
        
        auto sourcePath = std::source_location::current().file_name();
        auto filePath = fs::path(sourcePath).parent_path().parent_path() / "frontend/index.html";
        auto pathString =  filePath.generic_string();
        auto localFilePath = "file:///" + pathString;
        
        if (!fs::exists(pathString)) {
            throw std::runtime_error("Couldn't find the GUI file");
        }
        
        window.set_title("XO");
        window.set_size(600, 400, WEBVIEW_HINT_NONE);
        window.navigate(localFilePath);
    }

    ~XOGUI() {
        window.terminate();
    }

    void render() {
        window.run();
    }

    void display_message(const std::string& message) override {

    }

    void display_board_matrix(const std::vector<std::vector<char>>& matrix) const override {

    }

    // array<shared_ptr<Player<char>> h;
    std::array<std::shared_ptr<bgf::Player<char>>, 2> setup_players() override {
        auto player1 = create_player('X');
        auto player2 = create_player('O');
        return std::array<std::shared_ptr<bgf::Player<char>>, 2>{player1, player2};
    }

    std::optional<bgf::Move<char>> get_human_move(const bgf::Player<char>& player) override {
        return {};
    }

    std::shared_ptr<bgf::Player<char>> create_player(char symbol) {
        std::string name = "";
        bgf::PlayerType type = bgf::PlayerType::HUMAN;

        switch (type) {
            case bgf::PlayerType::RANDOM:
                return std::make_shared<bgf::RandomPlayer<char>>(name, symbol);
            
            
            case bgf::PlayerType::HUMAN:
            default:
                return std::make_shared<bgf::Player<char>>(name, symbol, bgf::PlayerType::HUMAN);
        }
        
    }

};
