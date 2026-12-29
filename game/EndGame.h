#pragma once

#include "BoardGame_Framework.h"
#include "GuiGame.h"
#include "GUI.h"
#include "XO_Game.h"
#include "Obstacles_XO_Game.h"
#include "memory_game.h"
#include "Infinity_XO_Game.h"
#include "SUS_Game.h"
#include "connect4_Game.h"
#include "diamond.h"
#include "misere.h"
#include "XO55.h"
#include "XOWord.h"
#include "tic.h"
#include "Pyramid.h"
#include "WinningLines.h"
#include <vector>

enum class GameType {
    XO,
    OBSTACLES_XO,
    MEMORY_XO,
    INFINITY_XO,
    SUS,
    CONNECT4,
    DIAMOND_XO,
    MISERE_XO,
    XO55,
    XO_WORD,
    TIC_TAC,
    PYRAMID
};

inline std::vector<std::string> gameFilePaths = {
    "xo/frontend/index.html",
    "obstacles_xo/frontend/index.html",
    "memory_game/frontend/index.html",
    "Infinity_xo/frontend/index.html",
    "sus/frontend/index.html",
    "connect4/frontend/index.html",
    "Diamond/frontend/index.html",
    "Misere/frontend/index.html",
    "xo55/frontend/index.html",
    "xo_word/frontend/index.html",
    "Tic-Tac/frontend/index.html",
    "Pyramid/frontend/index.html"
};

template<typename T>
std::array<std::shared_ptr<bgf::Player<T>>, 2> create_default_players(T symbol1, T symbol2, OpponentType opponentType = OpponentType::HUMAN) {
    auto p1 = std::make_shared<bgf::Player<T>>("Player1", symbol1, bgf::PlayerType::HUMAN);

    std::shared_ptr<bgf::Player<T>> p2;
    if (opponentType == OpponentType::AI) {
        p2 = std::make_shared<bgf::RandomPlayer<T>>("AI", symbol2);
    }
    else {
        p2 = std::make_shared<bgf::Player<T>>("Player2", symbol2, bgf::PlayerType::HUMAN);
    }

    return {p1, p2};
}

class XOGame : public GuiGame<char> {
public:
    XOGame(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("XO", std::make_shared<XOBoard>(), create_default_players('X', 'O', opponentType), gui_pointer,
        [](const bgf::Board<char>& b, const bgf::Player<char>& p) { return WinningLines::n_in_a_row(3, b, p); }) {}
};

class ObstaclesXOGame : public GuiGame<char> {
public:
    ObstaclesXOGame(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("Obstacles XO", std::make_shared<ObstaclesXOBoard>(), create_default_players('X', 'O', opponentType), gui_pointer,
        [](const bgf::Board<char>& b, const bgf::Player<char>& p) { return WinningLines::n_in_a_row(4, b, p); }) {}
};

class MemoryGame : public GuiGame<char> {
public:
    MemoryGame(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("Memory Game", std::make_shared<MemoryBoard>(), create_default_players('X', 'O', opponentType), gui_pointer,
        [](const bgf::Board<char>& b, const bgf::Player<char>& p) { return WinningLines::n_in_a_row(3, b, p); }) {}
};

class InfinityXOGame : public GuiGame<char> {
public:
    InfinityXOGame(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("Infinity XO", std::make_shared<Infinity_XO_Board>(), create_default_players('X', 'O', opponentType), gui_pointer,
        [](const bgf::Board<char>& b, const bgf::Player<char>& p) { return WinningLines::n_in_a_row(3, b, p); }) {}
};

class SUSGame : public GuiGame<char> {
public:
    SUSGame(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("SUS", std::make_shared<SUS_Board>(), create_default_players('S', 'U', opponentType), gui_pointer,
        WinningLines::sus_lines) {}
};

class Connect4Game : public GuiGame<char> {
public:
    Connect4Game(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("Connect 4", std::make_shared<Connect4_Board>(), create_default_players('X', 'O', opponentType), gui_pointer,
        [](const bgf::Board<char>& b, const bgf::Player<char>& p) { return WinningLines::n_in_a_row(4, b, p); }) {}
};

class DiamondGame : public GuiGame<char> {
public:
    DiamondGame(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("Diamond XO", std::make_shared<DiamondBoard>(), create_default_players('X', 'O', opponentType), gui_pointer,
        WinningLines::diamond_lines) {}
};

class MisereGame : public GuiGame<char> {
public:
    MisereGame(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("Misere XO", std::make_shared<MisereBoard>(), create_default_players('X', 'O', opponentType), gui_pointer,
        [](const bgf::Board<char>& b, const bgf::Player<char>& p) { return WinningLines::n_in_a_row(3, b, p); }) {}
};

class XO55Game : public GuiGame<char> {
public:
    XO55Game(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("XO 5x5", std::make_shared<X55OBoard>(), create_default_players('X', 'O', opponentType), gui_pointer,
        [](const bgf::Board<char>& b, const bgf::Player<char>& p) { return WinningLines::n_in_a_row(3, b, p); }) {}
};

class XOWordGame : public GuiGame<char> {
public:
    XOWordGame(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("XO Words", std::make_shared<XOWordBoard>(), create_default_players('A', 'B', opponentType), gui_pointer,
        WinningLines::word_lines) {}
};

class TicGame : public GuiGame<char> {
public:
    TicGame(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("Tic Tac", std::make_shared<TicBoard>(), create_default_players('X', 'O', opponentType), gui_pointer,
        [](const bgf::Board<char>& b, const bgf::Player<char>& p) { return WinningLines::n_in_a_row(3, b, p); }) {}
};

class PyramidGame : public GuiGame<char> {
public:
    PyramidGame(std::shared_ptr<GUI> gui_pointer, OpponentType opponentType = OpponentType::HUMAN)
    : GuiGame<char>("Pyramid XO", std::make_shared<PyramidTicBoard>(), create_default_players('X', 'O', opponentType), gui_pointer,
        WinningLines::pyramid_lines) {}
};
