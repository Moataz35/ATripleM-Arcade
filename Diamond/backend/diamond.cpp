#include "diamond.h"

DiamondBoard::DiamondBoard() : bgf::Board<char>(7, 7, BLANK)
{
    for (int r = 0; r < rows; r++)
    {
        for (int c = 0; c < columns; c++)
        {
            if (!in_diamond(r, c))
            {
                board[r][c] = '*';
            }
        }
    }
}

bool DiamondBoard::update_board(const bgf::Move<char> &move)
{
    int x = move.get_x();
    int y = move.get_y();
    char symbol = move.get_symbol();

    if (!in_bounds(x, y) || board[x][y] != BLANK || !in_diamond(x, y))
        return false;

    board[x][y] = symbol;

    ++n_moves;
    return true;
}

bool DiamondBoard::is_draw(const bgf::Player<char> &player) const
{
    return n_moves == 25 && !is_win(player);
}

/*
int DiamondBoard::check_main_diagonal(const bgf::Player<char> &player) const
{
    char symbol = player.get_symbol();
    int max_length = 0;

    for(int i = 0; i < rows; i++)
    {
        for(int j = 0; j < columns; j++)
        {
            int current_length = 0;
            int r=i, c=j;
            while(in_bounds(i, j) && in_diamond(i, j) && board[i][j] == symbol)
            {
                current_length++;
                r++;
                c++;
            }
            max_length = std::max(max_length, current_length);
        }
    }

    return max_length;
}

int DiamondBoard::check_anti_diagonal(const bgf::Player<char> &player) const
{
    char symbol = player.get_symbol();
    int max_length = 0;

    for(int i = 0; i < rows; i++)
    {
        for(int j = 0; j < columns; j++)
        {
            int current_length = 0;
            int r=i, c=j;
            while(in_bounds(i, j) && in_diamond(i, j) && board[i][j] == symbol)
            {
                current_length++;
                r++;
                c--;
            }
            max_length = std::max(max_length, current_length);
        }
    }

    return max_length;
}

int DiamondBoard::check_row(const bgf::Player<char> &player) const
{
    char symbol = player.get_symbol();
    int max_length = 0;
    for(int i = 0; i < rows; i++)
    {
        for(int j = 0; j < columns; j++)
        {
            int current_length = 0;
            int c = j;
            while(in_bounds(i, j) && in_diamond(i, j) && board[i][j] == symbol)
            {
                current_length++;
                c++;
            }
            max_length = std::max(current_length, max_length);
        }

    }

    return max_length;
}

int DiamondBoard::check_column(const bgf::Player<char> &player) const
{
    char symbol = player.get_symbol();
    int max_length = 0;
    for(int i = 0; i < rows; i++)
    {
        for(int j = 0; j < columns; j++)
        {
            int current_length = 0;
            int r = i;
            while(in_bounds(i, j) && in_diamond(i, j) && board[i][j] == symbol)
            {
                current_length++;
                r++;
            }
            max_length = std::max(current_length, max_length);
        }

    }

    return max_length;
}
*/

int DiamondBoard::count_line(int r, int c, int dr, int dc, char symbol) const
{
    if (!in_bounds(r, c) || !in_diamond(r, c) || board[r][c] != symbol)
        return 0;

    return 1 + count_line(r + dr, c + dc, dr, dc, symbol);
}

int DiamondBoard::get_max_in_direction(int dr, int dc, char symbol) const
{
    int max_length = 0;
    for (int r = 0; r < rows; r++)
    {
        for (int c = 0; c < columns; c++)
        {
            if (in_diamond(r, c) && board[r][c] == symbol)
            {
                max_length = std::max(max_length, count_line(r, c, dr, dc, symbol));
            }
        }
    }
    return max_length;
}

bool DiamondBoard::is_win(const bgf::Player<char> &player) const
{
    // int r = check_row(player);
    // int c = check_column(player);
    // int mD = check_main_diagonal(player);
    // int aD = check_anti_diagonal(player);

    /*
        1. Row & col
        2. row & Main diagonal
        3. row & anti Diagonal
        4. col & main Diagonal
        5. col & anti Diagonal
        6. Main Diagonal & anti Diagonal
        greater then or equal 4 or 3
    */

    // return ((r >= 4 && c  >= 3) || (c  >= 4 && r  >= 3)) ||
    //        ((r >= 4 && mD >= 3) || (mD >= 4 && r  >= 3)) ||
    //        ((r >= 4 && aD >= 3) || (aD >= 4 && r  >= 3)) ||
    //        ((c >= 4 && mD >= 3) || (mD >= 4 && c  >= 3)) ||
    //        ((c >= 4 && aD >= 3) || (aD >= 4 && c  >= 3)) ||
    //        ((mD >= 4 && aD >= 3) || (aD >= 4 && mD >= 3));
    char symbol = player.get_symbol();

    int r = get_max_in_direction(1, 0, symbol);
    int c = get_max_in_direction(0, 1, symbol);
    int mD = get_max_in_direction(1, 1, symbol);
    int aD = get_max_in_direction(1, -1, symbol);

    return ((r >= 4 && c >= 3) || (c >= 4 && r >= 3)) ||
           ((r >= 4 && mD >= 3) || (mD >= 4 && r >= 3)) ||
           ((r >= 4 && aD >= 3) || (aD >= 4 && r >= 3)) ||
           ((c >= 4 && mD >= 3) || (mD >= 4 && c >= 3)) ||
           ((c >= 4 && aD >= 3) || (aD >= 4 && c >= 3)) ||
           ((mD >= 4 && aD >= 3) || (aD >= 4 && mD >= 3));
}

DiamondConsoleUI::DiamondConsoleUI() : bgf::ConsoleUI<char>(7)
{
}

//=========================================================
void DiamondConsoleUI::display_board_matrix(const std::vector<std::vector<char>> &matrix) const
{
    if (matrix.empty() || matrix[0].empty())
        return;

    int rows = static_cast<int>(matrix.size());
    int cols = static_cast<int>(matrix[0].size());

    std::cout << "\n    ";
    for (int j = 0; j < cols; ++j)
        std::cout << std::setw(cell_width + 1) << j;
    std::cout << "\n\n";

    for (int i = 0; i < rows; ++i)
    {
        std::cout << std::setw(2) << i << "  ";

        for (int j = 0; j < cols; ++j)
        {
            if (DiamondBoard::in_diamond(i, j))
            {
                std::cout << "[" << std::setw(cell_width - 1) << matrix[i][j] << "]";
            }
            else
            {
                std::cout << std::string(cell_width + 1, ' ');
            }
        }
        std::cout << "\n";
    }
    std::cout << std::endl;
}
//------------------------------------------------------------------------
std::vector<bgf::Move<char>> DiamondBoard::get_valid_moves(char symbol) const
{
    std::vector<bgf::Move<char>> moves;
    moves.reserve(25 - n_moves);

    for (int r = 0; r < rows; r++)
    {
        for (int c = 0; c < columns; c++)
        {
            if (board[r][c] == BLANK && in_diamond(r, c))
            {
                moves.emplace_back(r, c, symbol);
            }
        }
    }
    return moves;
}

std::array<std::shared_ptr<bgf::Player<char>>, 2> DiamondConsoleUI::setup_players()
{
    auto create_player = [this](const std::string &label, char symbol) -> std::shared_ptr<bgf::Player<char>>
    {
        std::string name = prompt_player_name(label);
        bgf::PlayerType type = prompt_player_type(label);

        switch (type)
        {
        case bgf::PlayerType::AI:
            std::cout << "(Smart AI is not available yet, defaulting to Random Computer)\n";
            [[fallthrough]];
        case bgf::PlayerType::RANDOM:
            return std::make_shared<bgf::RandomPlayer<char>>(name, symbol);
        case bgf::PlayerType::HUMAN:
        default:
            return std::make_shared<bgf::Player<char>>(name, symbol, bgf::PlayerType::HUMAN);
        }
    };
    return {create_player("Player 1", 'X'),
            create_player("Player 2", 'O')};
}

std::optional<bgf::Move<char>> DiamondConsoleUI::get_human_move(const bgf::Player<char> &player)
{
    int x, y;
    std::cout << '\n'
              << player.get_name() << " (" << player.get_symbol() << ") enter x and y (0 to 2): ";

    while (!(std::cin >> x >> y) || !DiamondBoard::in_diamond(x, y) || x < 0 || x >= 7 || y < 0 || y >= 7)
    {
        std::cin.clear();
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
        std::cout << "Invalid input. Please enter two numbers between 0 and 2: ";
    }

    return bgf::Move<char>(x, y, player.get_symbol());
}