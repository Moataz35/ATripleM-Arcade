#pragma once

#include "json.hpp"
#include "webview.h"
#include <memory>
#include <string>
#include <thread>
#include <format>
#include <functional>
#include <stdexcept>
#include <filesystem>
#ifdef _WIN32
#include <windows.h>
#endif
namespace fs = std::filesystem;
using json = nlohmann::json;

inline fs::path rootDirectory = "";

class GUI {
protected:
    webview::webview window;
#ifdef _WIN32
    HICON bigIcon = nullptr;
    HICON smallIcon = nullptr;
#endif

public:
    /*
        @param htmlFileRelPath The HTML file path relative to the source file that contains the main function.
        @param debugMode If set to true it will enable the debug mode with DevTools by pressing F12
    */
    GUI(fs::path htmlFileRelPath, const std::string& windowTitle = "Application", bool debugMode = true) : window(debugMode, nullptr) {

        applyWindowIcon();
        changeHtmlFile(htmlFileRelPath);

        window.set_size(600, 400, WEBVIEW_HINT_NONE);
        window.set_title(windowTitle);

        connectUIeditor("cppChangeFile", [&](std::string req) -> std::string {
            json arr = json::parse(req);
            try {
                changeHtmlFile(arr[0].get<std::string>());
                return "{\"goodRequest\": true}";
            }
            catch (std::runtime_error& error) {
                return "{\"goodRequest\": false}";
            }
        });
    }

    virtual ~GUI() {
        disconnect("cppChangeFile");
#ifdef _WIN32
        if (bigIcon) DestroyIcon(bigIcon);
        if (smallIcon) DestroyIcon(smallIcon);
#endif
    };

private:
    void applyWindowIcon() {
#ifdef _WIN32
        auto hwndRes = window.window();
        if (!hwndRes.ok() || !hwndRes.value()) {
            return;
        }
        HWND hwnd = static_cast<HWND>(hwndRes.value());
        HINSTANCE hInst = GetModuleHandleW(nullptr);

        bigIcon = static_cast<HICON>(LoadImageW(
            hInst, MAKEINTRESOURCEW(1), IMAGE_ICON,
            GetSystemMetrics(SM_CXICON), GetSystemMetrics(SM_CYICON), LR_DEFAULTCOLOR
        ));
        smallIcon = static_cast<HICON>(LoadImageW(
            hInst, MAKEINTRESOURCEW(1), IMAGE_ICON,
            GetSystemMetrics(SM_CXSMICON), GetSystemMetrics(SM_CYSMICON), LR_DEFAULTCOLOR
        ));

        if (!bigIcon || !smallIcon) {
            const std::wstring icoPath = (rootDirectory / "ATripleM_Arcade.ico").wstring();
            if (!bigIcon) {
                bigIcon = static_cast<HICON>(LoadImageW(
                    nullptr, icoPath.c_str(), IMAGE_ICON,
                    GetSystemMetrics(SM_CXICON), GetSystemMetrics(SM_CYICON), LR_LOADFROMFILE
                ));
            }
            if (!smallIcon) {
                smallIcon = static_cast<HICON>(LoadImageW(
                    nullptr, icoPath.c_str(), IMAGE_ICON,
                    GetSystemMetrics(SM_CXSMICON), GetSystemMetrics(SM_CYSMICON), LR_LOADFROMFILE
                ));
            }
        }

        if (bigIcon) {
            SendMessageW(hwnd, WM_SETICON, ICON_BIG, reinterpret_cast<LPARAM>(bigIcon));
        }
        if (smallIcon) {
            SendMessageW(hwnd, WM_SETICON, ICON_SMALL, reinterpret_cast<LPARAM>(smallIcon));
        }
#endif
    }

public:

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

    /*
        @breif Same as connect but this is for functions that manipulate the window object itself because any manipulation on the window should be done on the same thread
    */
    void connectUIeditor(const std::string& jsFunctionName, std::function<std::string(std::string)> cppFunction) {
        window.bind(jsFunctionName, cppFunction);
    }

    void disconnect(const std::string& jsFunctionName) {
        window.unbind(jsFunctionName);
    }

    void render() {
        window.run();
    }

};
