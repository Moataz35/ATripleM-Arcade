#pragma once

#include "BoardGame_Framework.h"
#include "Game.h"
#include "GUI.h"
#include "json.hpp"
#include <cctype>
#include <functional>
#include <optional>
#include <string>
#include <utility>
#include <vector>
using json = nlohmann::json;

template<typename T>
class GuiGame : public Game<T> {
public:
    using Lines = std::vector<std::vector<std::pair<int, int>>>;
    using LineFinder = std::function<Lines(const bgf::Board<T>&, const bgf::Player<T>&)>;

protected:
    std::shared_ptr<GUI> gui;
    LineFinder lineFinder;

public:
    GuiGame(const std::string& gameName,
            std::shared_ptr<bgf::Board<T>> board_pointer,
            std::array<std::shared_ptr<bgf::Player<T>>, 2> _players,
            std::shared_ptr<GUI> gui_pointer,
            LineFinder finder = nullptr)
        : Game<T>(gameName, board_pointer, _players, nullptr),
          gui(gui_pointer),
          lineFinder(std::move(finder))
    {
        gui->connect("cppPlayerMove", [this](std::string req) -> std::string {
            return playerMove(req);
        });
    }

    ~GuiGame() {
        gui->disconnect("cppPlayerMove");
    }

    void play() override {
        gui->render();
    }

private:
    std::string playerMove(std::string requestJson) {
        json res;
        bool goodRequest = true;

        try {
            json arr = json::parse(requestJson);
            if (arr.size() < 2) {
                throw std::runtime_error("Invalid Arguments");
            }

            int row = 0;
            int column = 0;
            int fromRow = -1;
            int fromColumn = -1;
            bool originMove = false;
            std::optional<T> symbolOverride;

            if (arr.size() >= 4) {
                // Piece-moving games (Tic): [fromRow, fromCol, toRow, toCol]
                fromRow = arr[0].get<int>();
                fromColumn = arr[1].get<int>();
                row = arr[2].get<int>();
                column = arr[3].get<int>();
                originMove = true;
            }
            else {
                // Standard games: [row, col] or [row, col, "letter"]
                row = arr[0].get<int>();
                column = arr[1].get<int>();

                if (arr.size() >= 3 && arr[2].is_string()) {
                    const std::string text = arr[2].get<std::string>();
                    if (!text.empty()) {
                        symbolOverride = static_cast<T>(
                            std::toupper(static_cast<unsigned char>(text[0]))
                        );
                    }
                }
            }

            const bgf::Player<T>& currentPlayer = this->engine.get_current_player();
            if (currentPlayer.get_type() != bgf::PlayerType::HUMAN) {
                throw std::runtime_error("Not human's turn");
            }
            const T symbol = symbolOverride ? *symbolOverride : currentPlayer.get_symbol();

            bool moveStatus = false;
            if (originMove) {
                moveStatus = this->engine.submit_move(
                    bgf::Move<T>(row, column, symbol, fromRow, fromColumn)
                );
            }
            else {
                moveStatus = this->engine.submit_move(bgf::Move<T>(row, column, symbol));
            }

            if (!moveStatus) {
                throw std::runtime_error("Invalid Move");
            }

            while (this->engine.get_status() == bgf::GameStatus::IN_PROGRESS &&
                   this->engine.get_current_player().get_type() != bgf::PlayerType::HUMAN) {
                if (!this->engine.step_ai()) {
                    break;
                }
            }

            const auto gameStatus = this->engine.get_status();
            const auto gameBoard = (gameStatus == bgf::GameStatus::IN_PROGRESS)
                ? this->board->get_display_matrix()
                : this->board->get_board_matrix();

            res["goodRequest"] = true;
            res["gameStatus"] = stringify_status(gameStatus);
            res["gameBoard"] = stringify_board(gameBoard);

            if (gameStatus == bgf::GameStatus::IN_PROGRESS) {
                const bgf::Player<T>& nextPlayer = this->engine.get_current_player();
                res["currentPlayer"] = nextPlayer.get_name();
                res["currentSymbol"] = std::string(1, nextPlayer.get_symbol());
            }
            else if (gameStatus == bgf::GameStatus::WIN) {
                const bgf::Player<T>& winner = this->engine.get_current_player();
                res["winner"] = winner.get_name();
                if (lineFinder) {
                    res["winningLines"] = jsonify_lines(lineFinder(*this->board, winner));
                    res["lineType"] = "win";
                }
            }
            else if (gameStatus == bgf::GameStatus::LOSE) {
                const bgf::Player<T>& active = this->engine.get_current_player();
                const bgf::Player<T>& opponent = get_opponent(active);
                res["winner"] = opponent.get_name();

                if (lineFinder) {
                    auto lines = lineFinder(*this->board, opponent);
                    if (!lines.empty()) {
                        res["winningLines"] = jsonify_lines(lines);
                        res["lineType"] = "win";
                    }
                    else {
                        auto loseLines = lineFinder(*this->board, active);
                        if (!loseLines.empty()) {
                            res["winningLines"] = jsonify_lines(loseLines);
                            res["lineType"] = "lose";
                        }
                    }
                }
            }
        }
        catch (const std::exception&) {
            goodRequest = false;
        }

        if (!goodRequest) {
            return R"({"goodRequest": false})";
        }
        return res.dump(4);
    }

    const bgf::Player<T>& get_opponent(const bgf::Player<T>& current) const {
        if (equal(*(this->players[0]), current)) {
            return *(this->players[1]);
        }
        return *(this->players[0]);
    }

    bool equal(const bgf::Player<T>& p1, const bgf::Player<T>& p2) const {
        return p1.get_name() == p2.get_name()
            && p1.get_symbol() == p2.get_symbol()
            && p1.get_type() == p2.get_type();
    }

    std::string stringify_status(bgf::GameStatus status) const {
        switch (status) {
            case bgf::GameStatus::WIN:  return "WIN";
            case bgf::GameStatus::DRAW: return "DRAW";
            case bgf::GameStatus::LOSE: return "LOSE";
            default:                    return "IN PROGRESS";
        }
    }

    std::vector<std::vector<std::string>> stringify_board(
        const std::vector<std::vector<T>>& _board
    ) const {
        const size_t rows = _board.size();
        const size_t cols = rows == 0 ? 0 : _board[0].size();

        std::vector<std::vector<std::string>> newBoard(
            rows, std::vector<std::string>(cols, " ")
        );

        for (size_t i = 0; i < rows; ++i) {
            for (size_t j = 0; j < cols; ++j) {
                newBoard[i][j] = std::string(1, _board[i][j]);
            }
        }
        return newBoard;
    }

    json jsonify_lines(const std::vector<std::vector<std::pair<int, int>>>& lines) const {
        json arr = json::array();
        for (const auto& line : lines) {
            json lineJson = json::array();
            for (const auto& cell : line) {
                lineJson.push_back({ cell.first, cell.second });
            }
            arr.push_back(std::move(lineJson));
        }
        return arr;
    }
};
