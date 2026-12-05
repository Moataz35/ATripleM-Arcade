#pragma once
#include "BoardGame_Framework.h"

class MemoryBoard : public bgf::Board<char> {
    private:
        char BLANK = ' ';
        char HIDDEN = '#';

    public:
        MemoryBoard();
        bool update_board(const bgf::Move<char>& move);
        bool is_win(const bgf::Player<char>& playe) const;
        bool is_draw(const bgf::Player<char>& player) const;
        std::vector<bgf::Move<char>> get_valid_moves(char sympol) const;
        std::vector<std::vector<char>> get_display_matrix() const;


};