#include"SUS_Game.h"
#include<limits.h>
#include<iostream>

SUS_Board::SUS_Board():bgf::Board<char>(3 ,3 , BLANK){}

bool SUS_Board::update_board(const bgf::Move<char>& move) {
    int x = move.get_x();
    int y = move.get_y();
    char sym = move.get_symbol();

    if (!in_bounds(x, y) || board[x][y] != BLANK) {
        return false;
    }
    if(sym != 'S' && sym != 'U') return false;

    board[x][y] = sym;
    ++n_moves;

    int scoreGained = score_move(x , y);
    if(sym == 'S') scoreS += scoreGained;
    else scoreU += scoreGained;
    
    return true;
}

bool SUS_Board::is_SUS(char a , char b , char c) const{
    return a == 'S' && b == 'U' && c == 'S';
}

int SUS_Board::score_move(int x , int y) const{
    int points = 0;
    if(is_SUS(board[x][0] , board[x][1] , board[x][2])) points++;

    if(is_SUS(board[0][y] , board[1][y] , board[2][y])) points++;

    if(x == y && is_SUS(board[0][0] , board[1][1] , board[2][2])) points++;

    if(x + y == 2 && is_SUS(board[0][2] , board[1][1] , board[2][0])) points++;

    return points;
}

bool SUS_Board::is_win(const bgf::Player<char> &player) const{
    char activePlayerSym = player.get_symbol();
    if(n_moves == 9){
        int activePlayerPoints = (activePlayerSym == 'S') ? scoreS : scoreU;
        int oppPoints = (activePlayerSym == 'S') ? scoreU : scoreS;

        return activePlayerPoints > oppPoints;
    }
    else{
        return false;
    }
}

bool SUS_Board::is_draw(const bgf::Player<char> &player) const{
    if(n_moves == 9){
        return scoreS == scoreU;
    }
    else{
        return false;
    }
}

bool SUS_Board::is_lose(const bgf::Player<char> &player) const{
    if(n_moves != 9) return false;
    return (!is_win(player) && !is_draw(player));
}

std::vector<bgf::Move<char>> SUS_Board::get_valid_moves(char symbol) const {
    std::vector<bgf::Move<char>> moves;

    if (symbol != 'S' && symbol != 'U') {
        return moves;
    }

    moves.reserve(rows * columns - n_moves);

    for (int i = 0; i < rows; ++i) {
        for (int j = 0; j < columns; ++j) {
            if (board[i][j] == BLANK) {
                moves.emplace_back(i, j, symbol);
            }
        }
    }
    return moves;
}
