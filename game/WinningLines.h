#pragma once

#include "BoardGame_Framework.h"
#include "GUI.h"
#include "WordRepo.h"
#include "diamond.h"
#include <array>
#include <functional>
#include <string>
#include <utility>
#include <vector>

namespace WinningLines {

using Lines = std::vector<std::vector<std::pair<int, int>>>;

inline Lines find_runs(
    const bgf::Board<char>& board,
    char symbol,
    int minLen,
    const std::function<bool(int, int)>& validCell = nullptr
) {
    const auto& grid = board.get_board_matrix();
    const int rows = board.get_rows();
    const int cols = board.get_columns();
    Lines lines;

    static constexpr int directions[4][2] = {
        {0, 1},
        {1, 0},
        {1, 1},
        {1, -1}
    };

    auto ok = [&](int r, int c) {
        return r >= 0 && r < rows && c >= 0 && c < cols && (!validCell || validCell(r, c));
    };

    for (const auto& dir : directions) {
        const int dr = dir[0];
        const int dc = dir[1];
        for (int r = 0; r < rows; ++r) {
            for (int c = 0; c < cols; ++c) {
                if (!ok(r, c) || grid[r][c] != symbol) {
                    continue;
                }
                if (ok(r - dr, c - dc) && grid[r - dr][c - dc] == symbol) {
                    continue;
                }
                std::vector<std::pair<int, int>> run;
                int cr = r;
                int cc = c;
                while (ok(cr, cc) && grid[cr][cc] == symbol) {
                    run.emplace_back(cr, cc);
                    cr += dr;
                    cc += dc;
                }
                if (static_cast<int>(run.size()) >= minLen) {
                    lines.push_back(std::move(run));
                }
            }
        }
    }
    return lines;
}

inline Lines n_in_a_row(int n, const bgf::Board<char>& board, const bgf::Player<char>& player) {
    return find_runs(board, player.get_symbol(), n);
}

inline Lines pyramid_lines(const bgf::Board<char>& board, const bgf::Player<char>& player) {
    static constexpr std::array<std::array<std::pair<int, int>, 3>, 7> kWinLines = { {
        {{{0, 2}, {1, 2}, {2, 2}}},
        {{{0, 2}, {1, 1}, {2, 0}}},
        {{{0, 2}, {1, 3}, {2, 4}}},
        {{{1, 1}, {1, 2}, {1, 3}}},
        {{{2, 0}, {2, 1}, {2, 2}}},
        {{{2, 1}, {2, 2}, {2, 3}}},
        {{{2, 2}, {2, 3}, {2, 4}}},
    } };

    const auto& grid = board.get_board_matrix();
    const char s = player.get_symbol();
    Lines lines;
    for (const auto& line : kWinLines) {
        if (grid[line[0].first][line[0].second] == s &&
            grid[line[1].first][line[1].second] == s &&
            grid[line[2].first][line[2].second] == s) {
            lines.push_back({ line[0], line[1], line[2] });
        }
    }
    return lines;
}

inline Lines diamond_lines(const bgf::Board<char>& board, const bgf::Player<char>& player) {
    const auto& grid = board.get_board_matrix();
    const int rows = board.get_rows();
    const int cols = board.get_columns();
    const char s = player.get_symbol();

    static constexpr int directions[4][2] = {
        {1, 0},
        {0, 1},
        {1, 1},
        {1, -1}
    };

    auto ok = [&](int r, int c) {
        return r >= 0 && r < rows && c >= 0 && c < cols && DiamondBoard::in_diamond(r, c);
    };

    std::vector<std::pair<int, int>> bestLines[4];
    for (int d = 0; d < 4; ++d) {
        const int dr = directions[d][0];
        const int dc = directions[d][1];
        for (int r = 0; r < rows; ++r) {
            for (int c = 0; c < cols; ++c) {
                if (!ok(r, c) || grid[r][c] != s) {
                    continue;
                }
                if (ok(r - dr, c - dc) && grid[r - dr][c - dc] == s) {
                    continue;
                }
                std::vector<std::pair<int, int>> run;
                int cr = r;
                int cc = c;
                while (ok(cr, cc) && grid[cr][cc] == s) {
                    run.emplace_back(cr, cc);
                    cr += dr;
                    cc += dc;
                }
                if (run.size() > bestLines[d].size()) {
                    bestLines[d] = std::move(run);
                }
            }
        }
    }

    for (int i = 0; i < 4; ++i) {
        if (bestLines[i].size() < 4) {
            continue;
        }
        for (int j = 0; j < 4; ++j) {
            if (i != j && bestLines[j].size() >= 3) {
                return { bestLines[i], bestLines[j] };
            }
        }
    }
    return {};
}

inline Lines sus_lines(const bgf::Board<char>& board, const bgf::Player<char>&) {
    const auto& grid = board.get_board_matrix();
    auto is_sus = [](char a, char b, char c) {
        return a == 'S' && b == 'U' && c == 'S';
    };

    Lines lines;
    for (int i = 0; i < 3; ++i) {
        if (is_sus(grid[i][0], grid[i][1], grid[i][2])) {
            lines.push_back({ {i, 0}, {i, 1}, {i, 2} });
        }
        if (is_sus(grid[0][i], grid[1][i], grid[2][i])) {
            lines.push_back({ {0, i}, {1, i}, {2, i} });
        }
    }
    if (is_sus(grid[0][0], grid[1][1], grid[2][2])) {
        lines.push_back({ {0, 0}, {1, 1}, {2, 2} });
    }
    if (is_sus(grid[0][2], grid[1][1], grid[2][0])) {
        lines.push_back({ {0, 2}, {1, 1}, {2, 0} });
    }
    return lines;
}

inline Lines word_lines(const bgf::Board<char>& board, const bgf::Player<char>&) {
    auto resolve = []() -> fs::path {
        if (fs::exists("dic.txt")) {
            return "dic.txt";
        }
        return rootDirectory / "dic.txt";
    };
    static const WordRepo repo(resolve(), true);

    const auto& grid = board.get_board_matrix();
    Lines lines;
    for (int i = 0; i < 3; ++i) {
        const std::string row{ grid[i][0], grid[i][1], grid[i][2] };
        if (repo.find(row)) {
            lines.push_back({ {i, 0}, {i, 1}, {i, 2} });
        }
        const std::string col{ grid[0][i], grid[1][i], grid[2][i] };
        if (repo.find(col)) {
            lines.push_back({ {0, i}, {1, i}, {2, i} });
        }
    }
    const std::string mainDiag{ grid[0][0], grid[1][1], grid[2][2] };
    if (repo.find(mainDiag)) {
        lines.push_back({ {0, 0}, {1, 1}, {2, 2} });
    }
    const std::string antiDiag{ grid[0][2], grid[1][1], grid[2][0] };
    if (repo.find(antiDiag)) {
        lines.push_back({ {0, 2}, {1, 1}, {2, 0} });
    }
    return lines;
}

} // namespace WinningLines
