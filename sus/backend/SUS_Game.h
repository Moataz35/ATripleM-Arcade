#pragma once
 
#include "BoardGame_Framework.h" // Your bgf header
#include <array>
#include <memory>
#include <optional>
#include <vector>
#include <deque>

class SUS_Board : public bgf::Board<char>{
private:
    static constexpr char BLANK = ' ';
    int scoreS = 0;
    int scoreU = 0;

public:
    SUS_Board();

    bool update_board(const bgf::Move<char> &move) override;
    // bool undo_move(const bgf::Move<char> &move) override;
    bool is_win(const bgf::Player<char> &player) const override;
    bool is_draw(const bgf::Player<char> &player) const override;
    bool is_lose(const bgf::Player<char> &player) const override;
    bool is_SUS(char a, char b, char c) const;
    int score_move(int x , int y) const;
    int get_score_s() const { return scoreS; }
    int get_score_u() const { return scoreU; }

    // std::unique_ptr<bgf::Board<char>> clone() const override;
    // std::vector<bgf::Move<char>> get_valid_moves(char symbol) const override;
};

