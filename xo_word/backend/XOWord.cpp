#include "XOWord.h"
#include <iostream>

XOWordBoard::XOWordBoard()
    : bgf::Board<char>(nRows, nCols, BLANK), repo("dic.txt") {
}

bool XOWordBoard::update_board(const bgf::Move<char>& move) {
    int x = move.get_x();
    int y = move.get_y();
    char symbol = move.get_symbol();

    if (!in_bounds(x, y) || board[x][y] != BLANK && !isalpha(symbol)) {
        return false;
    }

    board[x][y] = symbol;
    ++n_moves;
    return true;
}

bool XOWordBoard::is_win(const bgf::Player<char>& player) const {
    char s = player.get_symbol();

    for (int i = 0; i < 3; ++i) {
        std::string s1{board[i][0], board[i][1], board[i][2]};
        std::string s2{board[0][i], board[1][i], board[2][i]};
        if (repo.find(s1) || repo.find(s2)) {
            return true;
        }
    }

    std::string s1{board[0][0], board[1][1], board[2][2]};
    std::string s2{board[0][2], board[1][1], board[2][0]};
    return (repo.find(s1) || repo.find(s2));
}

bool XOWordBoard::is_draw(const bgf::Player<char>& player) const {
    int boardSize = nRows * nCols;
    return n_moves == boardSize && !is_win(player);
}

std::vector<bgf::Move<char>> XOWordBoard::get_valid_moves(char symbol) const {
    int boardSize = nRows * nCols;

    std::vector<bgf::Move<char>> moves;
    moves.reserve(boardSize - n_moves);

    for (int i = 0; i < rows; ++i) {
        for (int j = 0; j < columns; ++j) {
            if (board[i][j] == BLANK) {
                moves.emplace_back(i, j, symbol);
            }
        }
    }
    return moves;
}
