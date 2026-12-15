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


// std::array<std::shared_ptr<bgf::Player<char>>, 2> Infinity_XO_Board_UI::setup_players() {
//     auto create_player = [this](const std::string& label, char symbol) -> std::shared_ptr<bgf::Player<char>> {
//         std::string name = prompt_player_name(label);
//         bgf::PlayerType type = prompt_player_type(label);

//         switch (type) {
//         case bgf::PlayerType::RANDOM:
//             return std::make_shared<bgf::RandomPlayer<char>>(name, symbol);
//         case bgf::PlayerType::AI:
//             // return std::make_shared<XOMinimaxPlayer>(name, symbol);
//         case bgf::PlayerType::HUMAN:
//         default:
//             return std::make_shared<bgf::Player<char>>(name, symbol, bgf::PlayerType::HUMAN);
//         }
//         };

//     return {
//         create_player("Player X", 'X'),
//         create_player("Player O", 'O')
//     };
// }

// std::optional<bgf::Move<char>> Infinity_XO_Board_UI::get_human_move(const bgf::Player<char>& player) {
//     int x, y;
//     std::cout << "\n" << player.get_name() << " (" << player.get_symbol()
//         << "), enter x and y (0 to 2): ";

//     while (!(std::cin >> x >> y) || x < 0 || x > 2 || y < 0 || y > 2) {
//         std::cin.clear();
//         std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
//         std::cout << "Invalid input. Please enter two numbers between 0 and 2: ";
//     }

//     return bgf::Move<char>(x, y, player.get_symbol());
// }