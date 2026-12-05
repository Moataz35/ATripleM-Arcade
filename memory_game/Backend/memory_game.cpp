#include "memory_game.h"

MemoryBoard::MemoryBoard() : bgf::Board<char>(3, 3, BLANK){

}

bool MemoryBoard::update_board(const bgf::Move<char>& move){
    int x = move.get_x();
    int y = move.get_y();
    char symbol = move.get_symbol();

    if(!in_bounds(x, y) || board[x][y] != BLANK){\
        return false;
    }

    board[x][y] = symbol;
    ++n_moves;
    return true;
}

bool MemoryBoard::is_win(const bgf::Player<char>& player) const{
    char s = player.get_symbol();
    
    //check row and column
    for(int i=0; i<3; i++){
        if(board[i][0] == board[i][1] == board[i][2] == s||
            board[0][i] == board[1][i] == board[2][i] == s){
                return true;
        }
    }
    //check diogonal
    return (board[0][0] == board[1][1] == board[2][2] ==s) || 
            (board[0][2] == board[1][1] == board[2][0] == s);

}

bool MemoryBoard::is_draw(const bgf::Player<char>& player) const{
    return n_moves == 9 && !is_win(player);
}

std::vector<bgf::Move<char>> MemoryBoard::get_valid_moves(char symbol) const{
    std::vector<bgf::Move<char>> moves;
    moves.reserve(9 - n_moves);

    for(int i=0; i<3; i++){
        for(int j = 0; j<3; j++){
            if(board[i][j] == BLANK){
                moves.emplace_back(i, j, symbol);
            }
        }
    }
    return moves;
}

std::vector<std::vector<char>> MemoryBoard::get_display_matrix() const{
    std::vector<std::vector<char>> hiddenBoard = board;
    for(int i=0; i<3; i++){
        for(int j=0; j<3; j++){
            if(hiddenBoard[i][j] != BLANK){
                hiddenBoard[i][j] = HIDDEN;
            }
        }
    }
    return hiddenBoard;
}