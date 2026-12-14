#pragma once

#include "BoardGame_Framework.h"
#include <array>
#include <memory>
#include <optional>
#include <string>
#include <vector>

class ObstaclesXOBoard : public bgf::Board<char> {
private:
    static constexpr char BLANK = ' ';
    static constexpr char OBSTACLE = '#';

    int obstaclePerRound;
    bgf::RandomPlayer<char> obstaclePlayer;

    int winBy;
public:
    /*
        _rows: at least 3
        _columns: at least 3
        _obstaclesPerRound: at least zero
        _winBy: at least 3
    */
    ObstaclesXOBoard(unsigned int _rows = 6, unsigned int _columns = 6, unsigned int _obstaclesPerRound = 2, unsigned int _winBy = 4);
    bool update_board(const bgf::Move<char>& move) override;
    bool is_win(const bgf::Player<char>& player) const override;
    bool is_draw(const bgf::Player<char>& player) const override;
    std::vector<bgf::Move<char>> get_valid_moves(char symbol) const override;
private:
    bool is_full_board() const;
    bool is_valid_move(const bgf::Move<char>& move);
    bool make_random_move();
    bool is_row_win(const bgf::Player<char>& player) const;
    bool is_column_win(const bgf::Player<char>& player) const;
    bool is_diagonal_win(const bgf::Player<char>& player) const;
    bool is_win_in_direction(const bgf::Player<char>& player, int cellRow, int cellCol, int dx, int dy) const;
};

class ObstaclesXOConsoleUI : public bgf::ConsoleUI<char> {
private:
    unsigned int boardRows;
    unsigned int boardColumns;
    
public:
    ObstaclesXOConsoleUI(unsigned int _boardRows = 6, unsigned int _boardColumns = 6);

    std::array<std::shared_ptr<bgf::Player<char>>, 2> setup_players() override;
    std::optional<bgf::Move<char>> get_human_move(const bgf::Player<char>& player) override;

private:
    std::shared_ptr<bgf::Player<char>> create_player(const std::string& label, char symbol);
};
