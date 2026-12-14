#include "XO55.h"

X55OBoard::X55OBoard() : bgf::Board<char>(nRows, nCols, BLANK) {}

bool X55OBoard::update_board(const bgf::Move<char>& move) {
    if (one_left()) {
        return false;
    }

    int x = move.get_x();
    int y = move.get_y();
    char symbol = move.get_symbol();

    if (!in_bounds(x, y) || board[x][y] != BLANK) {
        return false;
    }

    board[x][y] = symbol;

    if (playerIndex.find(symbol) == playerIndex.end()) {
        playerIndex.insert({symbol, turn});
    }

    if (has_3_sequence(symbol)) {
        int currentIndex = playerIndex.at(symbol);
        seqCount[currentIndex] += 1;
    }

    turn = 1 - turn;
    return true;
}

bool X55OBoard::is_win(const bgf::Player<char>& player) const {
    char symbol = player.get_symbol();
    int currentIndex = playerIndex.at(symbol);
    if (one_left() && seqCount[currentIndex] > seqCount[1 - currentIndex]) {
        return true;
    }
    return false;
}

bool X55OBoard::is_lose(const bgf::Player<char>& player) const {
    char symbol = player.get_symbol();
    int currentIndex = playerIndex.at(symbol);
    if (one_left() && seqCount[currentIndex] < seqCount[1 - currentIndex]) {
        return true;
    }
    return false;
}

bool X55OBoard::is_draw(const bgf::Player<char>& player) const {
    char symbol = player.get_symbol();
    int currentIndex = playerIndex.at(symbol);
    if (one_left() && seqCount[currentIndex] == seqCount[1 - currentIndex]) {
        return true;
    }
    return false;
}

std::vector<bgf::Move<char>> X55OBoard::get_valid_moves(char symbol) const {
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

bool X55OBoard::has_3_sequence(const char& symbol) {
    return is_row_win(symbol) || is_column_win(symbol) || is_diagonal_win(symbol);
}

bool X55OBoard::one_left() const {
    int left = 0;
    for (int i = 0; i < rows; i++) {   
        for (int j = 0; j < columns; j++) {
            if (board[i][j] == BLANK) {
                left++;
            }
            if (left > 1) {
                return false;
            }
        }
    }
    return left == 1;
}

bool X55OBoard::is_row_win(const char& symbol) const {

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

bool X55OBoard::is_column_win(const char& symbol) const {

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

bool X55OBoard::is_diagonal_win(const char& symbol) const {

    const int nOfDirections = 4;
    int dx[nOfDirections] = {1, 1, -1, -1};
    int dy[nOfDirections] = {-1, 1, -1, 1};

    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < columns; j++) {

            for (int k = 0; k < nOfDirections; k++) {
                
                if (is_win_in_direction(symbol, i, j, dx[k], dy[k])) {
                    return true;
                }
            }
            
        }
    }
    return false;
}

bool X55OBoard::is_win_in_direction(const char& symbol, int cellRow, int cellCol, int dx, int dy) const {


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
