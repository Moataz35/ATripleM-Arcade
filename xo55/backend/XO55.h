#pragma once

#include "BoardGame_Framework.h"
#include <string>
#include <array>
#include <vector>
#include <unordered_map>

class X55OBoard : public bgf::Board<char> {
private:
    static constexpr char BLANK = ' ';
    static constexpr char OBSTACLE = '#';
    static constexpr int nRows = 5;
    static constexpr int nCols = 5;
    static constexpr int winBy = 3;
    int turn = 0;
    std::unordered_map<char, int> playerIndex;
    std::array<int, 2> seqCount;
public:
    X55OBoard();
    bool update_board(const bgf::Move<char>& move) override;
    bool is_win(const bgf::Player<char>& player) const override;
    bool is_lose(const bgf::Player<char>& player) const;
    bool is_draw(const bgf::Player<char>& player) const override;
    std::vector<bgf::Move<char>> get_valid_moves(char symbol) const override;

private:
    bool has_3_sequence(const char& symbol);
    bool one_left() const;
    bool is_row_win(const char& symbol) const;
    bool is_column_win(const char& symbol) const;
    bool is_diagonal_win(const char& symbol) const;
    bool is_win_in_direction(const char& symbol, int cellRow, int cellCol, int dx, int dy) const;
};
