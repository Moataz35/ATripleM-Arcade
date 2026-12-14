#include "Obstacles_XO_Game.h"
#include <optional>
#include <algorithm>
#include <format>

ObstaclesXOBoard::ObstaclesXOBoard(unsigned int _rows, unsigned int _columns, unsigned int _obstaclesPerRound, unsigned int _winBy) 
    : bgf::Board<char>(
        std::max(_rows, 3u),
        std::max(_columns, 3u),
        BLANK
    ),
    obstaclePlayer("Obstacle Player", OBSTACLE),
    obstaclePerRound(_obstaclesPerRound),
    winBy(_winBy) {
    obstaclePlayer.set_board_ptr(this);
}

bool ObstaclesXOBoard::update_board(const bgf::Move<char>& move) {
    int x = move.get_x();
    int y = move.get_y();
    char symbol = move.get_symbol();

    if (!in_bounds(x, y) || board[x][y] != BLANK) {
        return false;
    }

    board[x][y] = symbol;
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

    board[x][y] = OBSTACLE;    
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

//------------------------------------------------------------------------
// Obstacles XO Console UI
//------------------------------------------------------------------------

ObstaclesXOConsoleUI::ObstaclesXOConsoleUI(unsigned int _boardRows, unsigned int _boardColumns) : bgf::ConsoleUI<char>(4) {
    boardRows = std::max(_boardRows, 3u);
    boardColumns = std::max(_boardColumns, 3u);
}

std::array<std::shared_ptr<bgf::Player<char>>, 2> ObstaclesXOConsoleUI::setup_players() {
    auto player1 = create_player("Player X", 'X');
    auto player2 = create_player("Player O", 'O');

    return {player1, player2};
}

std::optional<bgf::Move<char>> ObstaclesXOConsoleUI::get_human_move(const bgf::Player<char>&player) {
    char symbol = player.get_symbol();
    std::string name = player.get_name();

    int x, y;
    std::cout << std::format("\n{} (\"{}\"), enter x (0 to {}) and y (0 to {}): ", name, symbol, boardRows - 1, boardColumns - 1);

    while (!(std::cin >> x >> y) || x < 0 || x > boardRows - 1 || y < 0 || y > boardColumns - 1) {
        std::cin.clear();
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
        std::cout << "Invalid input. Please enter two numbers x and y\n";
        std::cout << std::format("x (0 to {}) and y (0 to {}): ", boardRows - 1, boardColumns - 1);
    }

    return bgf::Move<char>(x, y, symbol);
}

std::shared_ptr<bgf::Player<char>> ObstaclesXOConsoleUI::create_player(const std::string& label, char symbol) {
    std::string name = prompt_player_name(label);
    bgf::PlayerType type = prompt_player_type(label);

    switch (type) {
    case bgf::PlayerType::RANDOM:
    case bgf::PlayerType::AI:
        return std::make_shared<bgf::RandomPlayer<char>>(name, symbol);
    
    case bgf::PlayerType::HUMAN:
    default:
        return std::make_shared<bgf::Player<char>>(name, symbol, bgf::PlayerType::HUMAN);
    }
}
