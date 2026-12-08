#include "tic.h"
#include <cmath>
#include <iostream>
#include <limits>

// ==================== TicBoard ====================

TicBoard::TicBoard()
    : bgf::Board<char>(4, 4, BLANK) {
    board[0] = { 'O', 'X', 'O', 'X' };
    board[3] = { 'X', 'O', 'X', 'O' };
}

bool TicBoard::update_board(const bgf::Move<char>& move) {
    if (!move.has_origin()) return false;

    int fx = move.get_from_x().value();
    int fy = move.get_from_y().value();
    int x = move.get_x();
    int y = move.get_y();
    char sym = move.get_symbol();

    if (!in_bounds(fx, fy) || !in_bounds(x, y)) {
        return false;
    }
    if (board[fx][fy] != sym || board[x][y] != BLANK) {
        return false;
    }
    if (std::abs(x - fx) + std::abs(y - fy) != 1) {
        return false;
    }

    board[fx][fy] = BLANK;
    board[x][y] = sym;
    ++n_moves;
    return true;
}

bool TicBoard::undo_move(const bgf::Move<char>& move) {
    if (!move.has_origin()) return false;

    int fx = move.get_from_x().value();
    int fy = move.get_from_y().value();
    int x = move.get_x();
    int y = move.get_y();

    if (!in_bounds(fx, fy) || !in_bounds(x, y) || board[x][y] == BLANK) {
        return false;
    }

    board[fx][fy] = board[x][y];
    board[x][y] = BLANK;
    --n_moves;
    return true;
}

bool TicBoard::is_win(const bgf::Player<char>& player) const {
    char s = player.get_symbol();

    // الصفوف والأعمدة
    for (int i = 0; i < 4; ++i) {
        if ((board[i][0] == s && board[i][1] == s && board[i][2] == s) ||
            (board[i][1] == s && board[i][2] == s && board[i][3] == s) ||
            (board[0][i] == s && board[1][i] == s && board[2][i] == s) ||
            (board[1][i] == s && board[2][i] == s && board[3][i] == s)) {
            return true;
        }
    }

    // الأقطار
    for (int r = 0; r < 2; ++r) {
        for (int c = 0; c < 2; ++c) {
            if ((board[r][c] == s && board[r + 1][c + 1] == s && board[r + 2][c + 2] == s) ||
                (board[r][c + 2] == s && board[r + 1][c + 1] == s && board[r + 2][c] == s)) {
                return true;
            }
        }
    }

    return false;
}

bool TicBoard::is_draw(const bgf::Player<char>& player) const {
    return n_moves >= 100 && !is_win(player);
}

std::unique_ptr<bgf::Board<char>> TicBoard::clone() const {
    return std::make_unique<TicBoard>(*this);
}

std::vector<bgf::Move<char>> TicBoard::get_valid_moves(char symbol) const {
    std::vector<bgf::Move<char>> moves;
    int dx[4] = { -1, 1, 0, 0 };
    int dy[4] = { 0, 0, -1, 1 };

    for (int i = 0; i < rows; ++i) {
        for (int j = 0; j < columns; ++j) {
            if (board[i][j] == symbol) {
                for (int d = 0; d < 4; ++d) {
                    int nx = i + dx[d];
                    int ny = j + dy[d];
                    if (in_bounds(nx, ny) && board[nx][ny] == BLANK) {
                        moves.emplace_back(nx, ny, symbol, i, j);
                    }
                }
            }
        }
    }
    return moves;
}

// ==================== TicConsoleUI ====================

TicConsoleUI::TicConsoleUI()
    : bgf::ConsoleUI<char>(3) {
}

std::array<std::shared_ptr<bgf::Player<char>>, 2> TicConsoleUI::setup_players() {
    auto create_player = [this](const std::string& label, char symbol) -> std::shared_ptr<bgf::Player<char>> {
        std::string name = prompt_player_name(label);
        bgf::PlayerType type = prompt_player_type(label);

        switch (type) {
        case bgf::PlayerType::RANDOM:
            return std::make_shared<bgf::RandomPlayer<char>>(name, symbol);
        case bgf::PlayerType::HUMAN:
        default:
            return std::make_shared<bgf::Player<char>>(name, symbol, bgf::PlayerType::HUMAN);
        }
    };

    return {
        create_player("Player X", 'X'),
        create_player("Player O", 'O')
    };
}

std::optional<bgf::Move<char>> TicConsoleUI::get_human_move(const bgf::Player<char>& player) {
    int fx, fy, x, y;
    std::cout << "\n" << player.get_name() << " (" << player.get_symbol()
        << "), enter from (x y) and to (x y): ";

    while (!(std::cin >> fx >> fy >> x >> y) || fx < 0 || fx > 3 || fy < 0 || fy > 3 || x < 0 || x > 3 || y < 0 || y > 3) {
        std::cin.clear();
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
        std::cout << "Invalid input. Enter four numbers between 0 and 3: ";
    }

    return bgf::Move<char>(x, y, player.get_symbol(), fx, fy);
}