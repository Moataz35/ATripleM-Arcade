#pragma once

#include "BoardGame_Framework.h"
#include "webview.h"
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

fs::path rootDirectory;


template<typename T>
class GUI : public bgf::UI<T> {
protected:
    webview::webview window;

public:
    /*
        @param htmlFileRelPath The HTML file path relative to the source file that contains the main function.
        @param debugMode If set to true it will enable the debug mode with DevTools by pressing F12
    */
    GUI(fs::path htmlFileRelPath, bool debugMode = true) : window(debugMode, nullptr) {

        fs::path tempPath = rootDirectory / htmlFileRelPath;
        std::string filePath = tempPath.generic_string();
        
        if (!fs::exists(filePath)) {
            throw std::runtime_error("GUI: Couldn't find the HTML file.");
        }

        std::string fileURL = "file:///" + filePath;
        window.navigate(fileURL);

        window.set_size(600, 400, WEBVIEW_HINT_NONE);
        window.set_title("Window");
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
        @param jsFunctionName The function name to use in JavaScript to execute the code in `cppFunction`
        @param cppFunction The actual function that will be called when you call a function named `jsFunctionName` in your JavaScript code.
    */
    void connect(const std::string& jsFunctionName, std::function<std::string(std::string)> cppFunction) {
        window.bind(
            jsFunctionName,
            [&window] (std::string id, std::string requestJson, void *) {

                std::thread([&window, id = std::move(id)] {

                    std::string responseJson = cppFunction(requestJson);
                    window.resolve(id, 0, responseJson);

                }).detach();

            },
            nullptr
        );
    }

};
