#include "Pyramid.h"

#include <array>

namespace {
    constexpr char BLANK = ' ';
    constexpr char WALL = '#';
    constexpr int ROWS = 3;
    constexpr int COLUMNS = 5;
    constexpr int CELL_COUNT = 9;

    struct Cell {
        int row;
        int col;
    };

    using Line = std::array<Cell, 3>;

    constexpr std::array<Line, 7> WIN_LINES = { {
        {{{0, 2}, {1, 2}, {2, 2}}},
        {{{0, 2}, {1, 1}, {2, 0}}},
        {{{0, 2}, {1, 3}, {2, 4}}},
        {{{1, 1}, {1, 2}, {1, 3}}},
        {{{2, 0}, {2, 1}, {2, 2}}},
        {{{2, 1}, {2, 2}, {2, 3}}},
        {{{2, 2}, {2, 3}, {2, 4}}},
    } };

    constexpr std::array<std::array<char, COLUMNS>, ROWS> START_BOARD = { {
        {{WALL, WALL, BLANK, WALL, WALL}},
        {{WALL, BLANK, BLANK, BLANK, WALL}},
        {{BLANK, BLANK, BLANK, BLANK, BLANK}},
    } };
}

PyramidTicBoard::PyramidTicBoard() : bgf::Board<char>(ROWS, COLUMNS, WALL) {
    for (int row = 0; row < ROWS; ++row) {
        for (int col = 0; col < COLUMNS; ++col) {
            board[row][col] = START_BOARD[row][col];
        }
    }
}

bool PyramidTicBoard::update_board(const bgf::Move<char>& move) {
    const int x = move.get_x();
    const int y = move.get_y();

    if (!in_bounds(x, y) || board[x][y] != BLANK) {
        return false;
    }

    board[x][y] = move.get_symbol();
    ++n_moves;
    return true;
}

bool PyramidTicBoard::undo_move(const bgf::Move<char>& move) {
    const int x = move.get_x();
    const int y = move.get_y();

    if (!in_bounds(x, y) || board[x][y] == BLANK || board[x][y] == WALL) {
        return false;
    }

    board[x][y] = BLANK;
    --n_moves;
    return true;
}

bool PyramidTicBoard::is_win(const bgf::Player<char>& player) const {
    const char symbol = player.get_symbol();

    for (const Line& line : WIN_LINES) {
        if (board[line[0].row][line[0].col] == symbol &&
            board[line[1].row][line[1].col] == symbol &&
            board[line[2].row][line[2].col] == symbol) {
            return true;
        }
    }
    return false;
}

bool PyramidTicBoard::is_draw(const bgf::Player<char>& player) const {
    return n_moves == CELL_COUNT && !is_win(player);
}

std::unique_ptr<bgf::Board<char>> PyramidTicBoard::clone() const {
    return std::make_unique<PyramidTicBoard>(*this);
}

std::vector<bgf::Move<char>> PyramidTicBoard::get_valid_moves(char symbol) const {
    std::vector<bgf::Move<char>> moves;
    moves.reserve(CELL_COUNT - n_moves);

    for (int row = 0; row < ROWS; ++row) {
        for (int col = 0; col < COLUMNS; ++col) {
            if (board[row][col] == BLANK) {
                moves.emplace_back(row, col, symbol);
            }
        }
    }
    return moves;
}
