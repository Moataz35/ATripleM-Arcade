#pragma once
 
#include "BoardGame_Framework.h"
#include <array>
#include <memory>
#include <optional>
#include <vector>
#include <deque>

class Connect4_Board : public bgf::Board<char>{
private:
    static constexpr char BLANK = ' ';
    static constexpr int ROWS = 6;
    static constexpr int COLS = 7;

    std::array<int , COLS> nextRow;

public:
    Connect4_Board();

    bool update_board(const bgf::Move<char> &move) override;
    bool four_in_a_row(char symbol) const;
    int count_direction(int row, int col, int dr, int dc, char symbol) const;
    bool is_win(const bgf::Player<char> &player) const override;
    bool is_draw(const bgf::Player<char> &player) const override;
    std::vector<bgf::Move<char>> get_valid_moves(char symbol) const override;
    
    int getNextRow(int col) const;

    
};

