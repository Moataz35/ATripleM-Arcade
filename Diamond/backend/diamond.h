#pragma once
#include "BoardGame_Framework.h"
#include <cmath>

class DiamondBoard : public bgf::Board<char>{
private:
    static constexpr char BLANK = ' ';
    
public:
    DiamondBoard();

    bool update_board(const bgf::Move<char>& move) override;

    static bool in_diamond(int row, int col)  { return  (abs(row-3) + abs(col-3) <= 3); }

    bool is_draw(const bgf::Player<char>& player) const override;
/*
    int check_main_diagonal(const bgf::Player<char>& player) const;
    
    int check_anti_diagonal(const bgf::Player<char>& player) const;

    int check_row(const bgf::Player<char>& player) const;

    int check_column(const bgf::Player<char>& player) const;
*/
    int count_line(int r, int c, int dr, int dc, char symbol) const;

    int get_max_in_direction(int dr, int dc, char symbol) const;

    bool is_win(const bgf::Player<char>& player) const override;

    

    std::vector<bgf::Move<char>> get_valid_moves(char symbol) const override;

};

class DiamondConsoleUI : public bgf::ConsoleUI<char> {
public:
    DiamondConsoleUI();
    void display_board_matrix(const std::vector<std::vector<char>>& matrix) const override;
    std::array<std::shared_ptr<bgf::Player<char>>, 2> setup_players() override;
    std::optional<bgf::Move<char>> get_human_move(const bgf::Player<char>& player) override;

};