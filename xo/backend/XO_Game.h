#pragma once
 
#include "BoardGame_Framework.h"
#include "BoardGame_Extension.h"
#include <memory>
#include <vector>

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
