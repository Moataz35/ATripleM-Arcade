#pragma once
#include <string>
#include <sstream>
#include <iostream>
#include <functional>
#include <optional>
#include <limits>

class Console {
public:
    template<typename T>
    static std::optional<T> getUserInput(const std::string& prompt = "", std::function<bool(const T&)> validate = nullptr) {

        std::cout << prompt;
        
        std::string line;
        std::getline(std::cin >> std::ws, line);
        
        T value;
        char remain;
        std::stringstream ss(line);

        if ((ss >> value) && !(ss >> remain)) {
            if (validate != nullptr && !validate(value)) {
                return {};
            }
            return value;
        }

        return {};
    }

    template<typename T>
    static T recursiveGetUserInput(const std::string& prompt = "", std::function<bool(const T&)> validate = nullptr, const std::string& errorMessage = "") {
        std::optional<T> result = std::nullopt;

        result = getUserInput<T>(prompt, validate);
        while (!result) {
            if (errorMessage != "") {
                std::cout << errorMessage << std::endl;
            }
            result = getUserInput<T>(prompt, validate);
        }
        return result.value();
    }

    static void print() {
        std::cout << std::endl;
    }

    template<typename T, typename... Args>
    void print(T value, Args... args) {
        std::cout << value << ' ';
        print(args...);
    }


    template<typename T>
    static void print(const std::vector<T>& v, const std::string& separator=" ", const std::string& end="\n") {
        for (int i = 0; i < v.size(); i++) {
            std::cout << v[i];
            if (i != v.size() - 1) {
                std::cout << separator;
            }
        }
        std::cout << end;
    }
};
