#include "connect4_Game.h"

#include <iostream>
#include <limits>

namespace {
constexpr int CONNECT_N = 4;
}


Connect4_Board::Connect4_Board()
    : bgf::Board<char>(ROWS, COLS, BLANK) {
    nextRow.fill(ROWS - 1);
}

int Connect4_Board::getNextRow(int col) const {
    if (col < 0 || col >= COLS) {
        return -1;
    }
    return nextRow[col];
}

bool Connect4_Board::update_board(const bgf::Move<char>& move) {
    const int col = move.get_y();
    if (col < 0 || col >= columns) {
        return false;
    }

    const int row = nextRow[col];
    if (row < 0) {
        return false;
    }

    const int requestedRow = move.get_x();
    if (requestedRow != -1 && requestedRow != row) {
        return false;
    }

    board[row][col] = move.get_symbol();
    ++n_moves;
    nextRow[col] = row - 1;
    return true;
}


int Connect4_Board::count_direction(int row, int col, int dr, int dc, char symbol) const {
    int count = 0;
    int r = row;
    int c = col;

    while (r < ROWS && c < COLS && c >= 0 && r >= 0 &&board[r][c] == symbol) {
        ++count;
        r += dr;
        c += dc;
    }

    return count;
}

bool Connect4_Board::four_in_a_row(char symbol) const {
    // Check horizontal, vertical, and both diagonals from every occupied cell.
    static constexpr int directions[4][2] = {
        {0, 1},  // Horizontal
        {1, 0},  // Vertical
        {1, 1},  // Diagonal down-right
        {1, -1}  // Diagonal down-left
    };

    for (int row = 0; row < rows; ++row) {
        for (int col = 0; col < columns; ++col) {
            if (board[row][col] != symbol) {
                continue;
            }

            for (const auto& dir : directions) {
                if (count_direction(row, col, dir[0], dir[1], symbol) >= CONNECT_N) {
                    return true;
                }
            }
        }
    }

    return false;
}

bool Connect4_Board::is_win(const bgf::Player<char>& player) const {
    return four_in_a_row(player.get_symbol());
}

bool Connect4_Board::is_draw(const bgf::Player<char>& player) const {
    return n_moves == rows * columns && !is_win(player);
}

std::vector<bgf::Move<char>> Connect4_Board::get_valid_moves(char symbol) const {
    std::vector<bgf::Move<char>> moves;
    moves.reserve(COLS);

    for (int col = 0; col < columns; ++col) {
        if (nextRow[col] >= 0) {
            moves.emplace_back(nextRow[col], col, symbol);
        }
    }
    return moves;
}
