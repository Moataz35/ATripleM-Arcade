#pragma once

#include "BoardGame_Framework.h"
#include "webview.h"
#include "json.h"
#include <memory>
#include <optional>
#include <array>
#include <string>
#include <stdexcept>
#include <format>
#include <functional>
#include <filesystem>
#include <thread>
namespace fs = std::filesystem;

inline fs::path rootDirectory = "";

inline std::string stringify_status(bgf::GameStatus status) {
    switch (status) {
        case bgf::GameStatus::WIN:
            return "WIN";
        case bgf::GameStatus::DRAW:
            return "DRAW";
        case bgf::GameStatus::LOSE:
            return "LOSE";
        default:
            return "IN PROGRESS";
    }
}

template<typename T>
std::array<std::shared_ptr<bgf::Player<T>>, 2> create_default_players() {
    auto p1 = std::make_shared<bgf::Player<char>>("Player1", 'X', bgf::PlayerType::HUMAN);
    auto p2 = std::make_shared<bgf::Player<char>>("Player2", 'O', bgf::PlayerType::HUMAN);
    return {p1, p2};
}


template<typename T>
class GUI : public bgf::UI<T> {
protected:
    webview::webview window;

public:
    /*
        @param htmlFileRelPath The HTML file path relative to the source file that contains the main function.
        @param debugMode If set to true it will enable the debug mode with DevTools by pressing F12
    */
    GUI(fs::path htmlFileRelPath, const std::string& windowTitle = "Application", bool debugMode = true) : window(debugMode, nullptr) {

        changeHtmlFile(htmlFileRelPath);

        window.set_size(600, 400, WEBVIEW_HINT_NONE);
        window.set_title(windowTitle);

        connect("cppChangeFile", [&](std::string req) -> std::string {
            JsonArray arr = json::parse_array(req);
            try {
                changeHtmlFile(arr[0].get<std::string>());
                return "{\"goodRequest\": true}";
            }
            catch (std::runtime_error& error) {
                return "{\"goodRequest\": false}";
            }
        });
    }

    virtual ~GUI() = default;

    virtual void display_message(const std::string& message) {
        // std::string jsFunction = std::format("displayMessage({})", message);
        // window.eval(jsFunction);
    }

    virtual void display_board_matrix(const std::vector<std::vector<T>>& matrix) const {

    }

    virtual std::array<std::shared_ptr<bgf::Player<T>>, 2> setup_players() {
        return {};
    }

    virtual std::optional<bgf::Move<T>> get_human_move(const bgf::Player<T>& player) {
        return {};
    }

    /*
        @param htmlFileRelPath The HTML file path relative to the source file that contains the main function.
        @throw `std::runtime_error` if the HTML file is not found
    */
    void changeHtmlFile(const fs::path& htmlFileRelPath) {
        fs::path tempPath = rootDirectory / htmlFileRelPath;
        std::string filePath = tempPath.generic_string();
        
        if (!fs::exists(filePath)) {
            std::string errorMessage = std::format("GUI: Couldn't find the HTML file at => {}", filePath);
            throw std::runtime_error(errorMessage.c_str());
        }

        std::string fileURL = "file:///" + filePath;
        window.navigate(fileURL);
    }

    /*
        @param jsFunctionName The function name to use in JavaScript to execute the code in `cppFunction`
        @param cppFunction The actual function that will be called when you call a function named `jsFunctionName` in your JavaScript code.
    */
    void connect(const std::string& jsFunctionName, std::function<std::string(std::string)> cppFunction) {
        window.bind(
            jsFunctionName,
            [this, cppFunction] (std::string id, std::string requestJson, void *) {

                std::thread([this, cppFunction, id = std::move(id), requestJson = std::move(requestJson)] {

                    std::string responseJson = cppFunction(requestJson);
                    window.resolve(id, 0, responseJson);

                }).detach();

            },
            nullptr
        );
    }

    void render() {
        window.run();
    }

};
