#include "Obstacles_XO_Game.h"
#include <optional>
#include <algorithm>

ObstaclesXOBoard::ObstaclesXOBoard(unsigned int _rows, unsigned int _columns, unsigned int _obstaclesPerRound, unsigned int _winBy) 
    : bgf::Board<char>(
        std::max(_rows, 3u),
        std::max(_columns, 3u),
        BLANK
    ),
    obstaclePlayer("Obstacle Player", OBSTACLE),
    obstaclePerRound(_obstaclesPerRound),
    winBy(_winBy) {

}

bool ObstaclesXOBoard::update_board(const bgf::Move<char>& move) {
    int x = move.get_x();
    int y = move.get_y();
    char sym = move.get_symbol();

    if (!in_bounds(x, y) || board[x][y] != BLANK) {
        return false;
    }

    board[x][y] = sym;
    ++n_moves;

    if (n_moves % 2 == 0 && !is_full_board()) {

        for (int i = 0; i < obstaclePerRound; i++) {
            make_random_move();
        }
    }

    return true;
}

bool ObstaclesXOBoard::is_win(const bgf::Player<char>& player) const {
    char symbol = player.get_symbol();

    bool rowWin = is_row_win(player);
    bool columnWin = is_column_win(player);
    bool diagonalWin = is_diagonal_win(player);

    return rowWin || columnWin || diagonalWin;
}

bool ObstaclesXOBoard::is_draw(const bgf::Player<char>& player) const {
    return is_full_board() && !is_win(player);
}

std::vector<bgf::Move<char>> ObstaclesXOBoard::get_valid_moves(char symbol) const {
    std::vector<bgf::Move<char>> result;

    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < columns; j++) {
            if (board[i][j] == BLANK) {
                result.push_back(bgf::Move<char>(i, j, symbol));
            }
        }
    }

    return result;
}

bool ObstaclesXOBoard::is_full_board() const {
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < columns; j++) {
            if (board[i][j] == BLANK) {
                return false;
            }
        }
    }
    return true;
}

bool ObstaclesXOBoard::is_valid_move(const bgf::Move<char>& move) {

    int x = move.get_x();
    int y = move.get_y();
    char sym = move.get_symbol();

    if (!in_bounds(x, y) || board[x][y] != BLANK) {
        return false;
    }

    return true;
}

bool ObstaclesXOBoard::make_random_move() {
    auto randomMoveOp = obstaclePlayer.choose_move();

    if (!randomMoveOp) {
        return false;
    }

    bgf::Move<char> randomMove = randomMoveOp.value();
    int x = randomMove.get_x();
    int y = randomMove.get_y();
    char sym = randomMove.get_symbol();

    board[x][y] = sym;    
    return true;
}

bool ObstaclesXOBoard::is_row_win(const bgf::Player<char>& player) const {
    char symbol = player.get_symbol();

    for (int i = 0; i < rows; i++) {

        int left = 0, nOfSymbols = 0;
        for (int j = 0; j < columns; j++) {
            nOfSymbols += board[i][j] == symbol ? 1 : 0;
            
            // Before constructing the fixed size window of size winBy we are not sliding it
            if (j >= winBy) {
                nOfSymbols += board[i][left] == symbol ? -1 : 0;
                left++;
            }

            if (nOfSymbols == winBy) {
                return true;
            }
        }
    }
    return false;
}

bool ObstaclesXOBoard::is_column_win(const bgf::Player<char>& player) const {
    char symbol = player.get_symbol();

    for (int j = 0; j < columns; j++) {

        int up = 0, nOfSymbols = 0;
        for (int i = 0; i < rows; i++) {
            nOfSymbols += board[i][j] == symbol ? 1 : 0;
            
            // Before constructing the fixed size window of size winBy we are not sliding it
            if (i >= winBy) {
                nOfSymbols += board[up][j] == symbol ? -1 : 0;
                up++;
            }

            if (nOfSymbols == winBy) {
                return true;
            }
        }
    }
    return false;
}

bool ObstaclesXOBoard::is_diagonal_win(const bgf::Player<char>& player) const {
    char symbol = player.get_symbol();

    const int nOfDirections = 4;
    int dx[nOfDirections] = {1, 1, -1, -1};
    int dy[nOfDirections] = {-1, 1, -1, 1};

    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < columns; j++) {

            for (int k = 0; k < nOfDirections; k++) {
                
                if (is_win_in_direction(player, i, j, dx[k], dy[k])) {
                    return true;
                }
            }
            
        }
    }
    return false;
}

bool ObstaclesXOBoard::is_win_in_direction(const bgf::Player<char>& player, int cellRow, int cellCol, int dx, int dy) const {

    char symbol = player.get_symbol();

    int nOfSymbols = 0, cells = 0;
    for (
        int x = cellRow, y = cellCol;
        in_bounds(x, y) && cells < winBy;
        x += dx, y += dy, cells++
    ) {

        nOfSymbols += board[x][y] == symbol ? 1 : 0;
    }

    return nOfSymbols == winBy;
}
