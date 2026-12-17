#include "XOWord.h"
#include "GUI.h"
#include <cctype>

namespace {
fs::path resolve_word_file() {
    if (fs::exists("dic.txt")) {
        return "dic.txt";
    }
    return rootDirectory / "dic.txt";
}
}

XOWordBoard::XOWordBoard()
    : bgf::Board<char>(nRows, nCols, BLANK), repo(resolve_word_file()) {
}

bool XOWordBoard::update_board(const bgf::Move<char>& move) {
    const int x = move.get_x();
    const int y = move.get_y();
    const char symbol = move.get_symbol();

    if (!in_bounds(x, y) || board[x][y] != BLANK ||
        !std::isalpha(static_cast<unsigned char>(symbol))) {
        return false;
    }

    board[x][y] = static_cast<char>(
        std::toupper(static_cast<unsigned char>(symbol))
    );
    ++n_moves;
    return true;
}

bool XOWordBoard::is_win(const bgf::Player<char>&) const {
    for (int i = 0; i < nRows; ++i) {
        const std::string row{ board[i][0], board[i][1], board[i][2] };
        const std::string col{ board[0][i], board[1][i], board[2][i] };
        if (repo.find(row) || repo.find(col)) {
            return true;
        }
    }

    const std::string mainDiag{ board[0][0], board[1][1], board[2][2] };
    const std::string antiDiag{ board[0][2], board[1][1], board[2][0] };
    return repo.find(mainDiag) || repo.find(antiDiag);
}

bool XOWordBoard::is_draw(const bgf::Player<char>& player) const {
    const int boardSize = nRows * nCols;
    return n_moves == boardSize && !is_win(player);
}

std::vector<bgf::Move<char>> XOWordBoard::get_valid_moves(char symbol) const {
    std::vector<bgf::Move<char>> moves;
    moves.reserve(nRows * nCols - n_moves);

    for (int i = 0; i < rows; ++i) {
        for (int j = 0; j < columns; ++j) {
            if (board[i][j] == BLANK) {
                moves.emplace_back(i, j, symbol);
            }
        }
    }
    return moves;
}
