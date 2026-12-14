#pragma once

#include <string>
#include <fstream>
#include <unordered_set>
#include <format>
#include <filesystem>
namespace fs = std::filesystem;

class WordRepo {
private:
    std::unordered_set<std::string> hashSet;
    fs::path filePath;
    bool inMemory;
    
    public:
    WordRepo(const fs::path& filePath, bool inMemory = false) : filePath(filePath), inMemory(inMemory) {
        
        if (filePath.extension() != ".txt") {
            throw std::runtime_error("WordRepo: Only text files are allowed");
        }
        
        std::ifstream file(filePath);

        if (!file.is_open()) {
            std::string errorMessage = std::format("WordRepo: Couldn't find the file at => {}", filePath.string());
            throw std::runtime_error(errorMessage.c_str());
        }

        if (inMemory) {
            std::string word;
            while (std::getline(file, word)) {
                hashSet.insert(lower(word));
            }
        }
        
        file.close();
    }

    bool find(const std::string& word) const {
        if (inMemory) {
            return find_in_memory(word);
        }
        return find_in_file(word);
    }

private:
    bool find_in_memory(const std::string& word) const {
        return hashSet.find(lower(word)) != hashSet.end();
    }

    bool find_in_file(const std::string& word) const {

        std::ifstream stream(filePath);

        if (!stream.is_open()) {
            std::string errorMessage = std::format("WordRepo: Couldn't find the file at => {}", filePath.string());
            throw std::runtime_error(errorMessage.c_str());
        }
        
        std::string fileWord;
        while (std::getline(stream, fileWord)) {
            if (lower(word) == lower(fileWord)) {
                stream.close();
                return true;
            }
        }

        stream.close();
        return false;
    }

    static std::string lower(const std::string& word) {
        std::string result;
        for (const char& c : word) {
            if (isalpha(c)) {
                result.push_back(tolower(c));
            }
            else {
                result.push_back(c);
            }
        }
        return result;
    }
};
