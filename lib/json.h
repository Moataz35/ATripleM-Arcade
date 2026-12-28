// /*
//     © 2026 Moataz Mohamed

//     Welcome to my JSON Parser. You can use it to convert from/to JSON strings in C++ code.
//     Don't expect comprehensive documentation :)
    
//     Few things you should know:
//     - We only expect ASCII characters in the given JSON string (I am still learning how to handle UTF-8 strings in C++).
// */
// #pragma once

// #include <iostream>
// #include <string>
// #include <vector>
// #include <unordered_map>
// #include <unordered_set>
// #include <initializer_list>
// #include <exception>
// #include <sstream>

// //=======================================================================================
// //============================== New Types ==============================================
// //=======================================================================================

// enum class ValueType {
//     NOVALUE, INT, DOUBLE, BOOL, STRING, ARRAY, OBJECT
// };

// struct JsonNull {
//     friend std::ostream& operator<<(std::ostream& os, const JsonNull& val) {
//         os << "null";
//         return os;
//     }
// };

// #ifndef null
// #define null JsonNull()
// #endif

// struct JsonValue;

// using JsonArray = std::vector<JsonValue>;
// using JsonObject = std::unordered_map<std::string, JsonValue>;

// struct JsonValue {
// private:
//     ValueType type;
//     union PossibleValues {
//         int i;
//         double d;
//         bool b;
//         std::string *str;
//         std::vector<JsonValue> *array;
//         std::unordered_map<std::string, JsonValue> *object;
//     } values;
// public:
//     JsonValue() {
//         type = ValueType::NOVALUE;
//         values.i = 0;
//     }

//     JsonValue(const JsonValue& otherValue) {
//         type = ValueType::NOVALUE;
//         values.i = 0;
//         *this = otherValue;
//     }

//     JsonValue(JsonNull nullValue) {
//         type = ValueType::NOVALUE;
//         values.i = 0;
//     }

//     JsonValue(const int& x) {
//         type = ValueType::NOVALUE;
//         values.i = 0;
//         *this = x;
//     }

//     JsonValue(const double& d) {
//         type = ValueType::NOVALUE;
//         values.i = 0;
//         *this = d;
//     }

//     JsonValue(const bool& b) {
//         type = ValueType::NOVALUE;
//         values.i = 0;
//         *this = b;
//     }

//     JsonValue(const std::string& s) {
//         type = ValueType::NOVALUE;
//         values.i = 0;
//         *this = s;
//     }

//     JsonValue(const char* cString) {
//         type = ValueType::NOVALUE;
//         values.i = 0;
//         *this  = cString;
//     }

//     JsonValue(const std::vector<JsonValue>& vec) {
//         type = ValueType::NOVALUE;
//         values.i = 0;
//         *this = vec;
//     }

//     JsonValue(const std::unordered_map<std::string, JsonValue>& mp) {
//         type = ValueType::NOVALUE;
//         values.i = 0;
//         *this = mp;
//     }

//     JsonValue(std::initializer_list<JsonValue> list) {
//         type = ValueType::NOVALUE;
//         values.i = 0;
//         *this = list;
//     }

//     JsonValue& operator=(const JsonValue& otherValue) {
//         cleanMemory();
//         type = otherValue.type;
//         if (type == ValueType::NOVALUE) {
//             values.i = 0;
//         }
//         else if (type == ValueType::INT) {
//             values.i = otherValue.values.i;
//         }
//         else if (type == ValueType::DOUBLE) {
//             values.d = otherValue.values.d;
//         }
//         else if (type == ValueType::BOOL) {
//             values.b = otherValue.values.b;
//         }
//         else if (type == ValueType::STRING) {
//             values.str = new std::string(*otherValue.values.str);
//         }
//         else if (type == ValueType::ARRAY) {
//             values.array = new std::vector<JsonValue>(*otherValue.values.array);
//         }
//         else if (type == ValueType::OBJECT) {
//             values.object = new std::unordered_map<std::string, JsonValue>(*otherValue.values.object);
//         }
//         return *this;
//     }

//     JsonValue& operator=(JsonNull nullValue) {
//         cleanMemory();
//         type = ValueType::NOVALUE;
//         return *this;
//     }

//     JsonValue& operator=(const int& x) {
//         cleanMemory();
//         values.i = x;
//         type = ValueType::INT;
//         return *this;
//     }

//     JsonValue& operator=(const double& d) {
//         cleanMemory();
//         values.d = d;
//         type = ValueType::DOUBLE;
//         return *this;
//     }

//     JsonValue& operator=(const bool& b) {
//         cleanMemory();
//         values.b = b;
//         type = ValueType::BOOL;
//         return *this;
//     }

//     JsonValue& operator=(const std::string& s) {
//         cleanMemory();
//         values.str = new std::string(s);
//         type = ValueType::STRING;
//         return *this;
//     }

//     JsonValue& operator=(const char* cString) {
//         cleanMemory();
//         values.str = new std::string(cString);
//         type = ValueType::STRING;
//         return *this;
//     }

//     JsonValue& operator=(const std::vector<JsonValue>& vec) {
//         cleanMemory();
//         values.array = new std::vector<JsonValue>(vec);
//         type = ValueType::ARRAY;
//         return *this;
//     }

//     JsonValue& operator=(const std::initializer_list<JsonValue>& list) {
//         cleanMemory();
//         values.array = new std::vector<JsonValue>(list);
//         type = ValueType::ARRAY;
//         return *this;
//     }

//     JsonValue& operator=(const std::unordered_map<std::string, JsonValue>& mp) {
//         cleanMemory();
//         values.object = new std::unordered_map<std::string, JsonValue>(mp);
//         type = ValueType::OBJECT;
//         return *this;
//     }

//     template<typename T>
//     JsonValue(const std::vector<T>& vec) {
//         *this = vec;
//     }

//     template<typename T>
//     JsonValue& operator=(const std::vector<T>& vec) {
//         cleanMemory();
//         values.array = new JsonArray(vec.size());

//         JsonArray& original = *(values.array);
//         for (int i = 0; i < original.size(); i++) {
//             original[i] = vec[i];
//         }

//         type = ValueType::ARRAY;
//         return *this;
//     }

//     JsonValue operator[](const std::string& key) {
//         if (type != ValueType::OBJECT) {
//             throw std::runtime_error("The current JsonValue is not an object");
//         }
//         const JsonObject& obj = *(values.object);
//         return obj.at(key);
//     }

//     JsonValue operator[](const int& index) {
//         if (type != ValueType::ARRAY) {
//             throw std::runtime_error("The current JsonValue is not an array");
//         }
//         const JsonArray arr = *(values.array);

//         if (index >= arr.size()) {
//             throw std::out_of_range("index is out of array range");
//         }
//         return arr.at(index);
//     }

//     friend std::ostream& operator<<(std::ostream& os, const JsonValue& val) {
//         switch (val.type) {

//         case ValueType::NOVALUE:
//             os << "null";
//             break;

//         case ValueType::INT:
//             os << val.values.i;
//             break;

//         case ValueType::DOUBLE:
//             os << val.values.d;
//             break;

//         case ValueType::BOOL:
//             os << std::boolalpha << val.values.b;
//             break;

//         case ValueType::STRING:
//             os << "\"" << *(val.values.str) << "\"";
//             break;

//         case ValueType::ARRAY: {
//             os << '[';
//             const std::vector<JsonValue>& array = *(val.values.array);
//             auto arraySize = array.size();
//             for (int i = 0; i < arraySize; i++) {
//                 os << array[i];
//                 if (i != arraySize - 1) {
//                     os << ", ";
//                 }
//             }
//             os << ']';
//             break;
//         }

//         case ValueType::OBJECT: {
//             const std::unordered_map<std::string, JsonValue>& object = *(val.values.object);
//             long long objectSize = object.size();
//             os << '{';
//             if (objectSize != 0) {
//                 os << '\n';
//             }
//             for (auto &tempPair : object) {
//                 objectSize--;
//                 os << '\"' << tempPair.first << '\"' << ": " << tempPair.second;
//                 if (objectSize != 0) {
//                     os << ',';
//                 }
//                 os << '\n';
//             }
//             os << "}";
//             break;
//         }

//         default:
//             break;
//         }
//         return os;
//     }

//     //==============================================================
//     // Conversion to built-in data types
//     //==============================================================
//     template<typename T> T get() {
//         throw std::runtime_error("Unsupported Type");
//     }

// private:
//     void cleanMemory() {
//         if (type == ValueType::STRING && values.str != nullptr) {
//             delete values.str;
//             return;
//         }

//         if (type == ValueType::ARRAY && values.array != nullptr) {
//             delete values.array;
//             return;
//         }

//         if (type == ValueType::OBJECT && values.object != nullptr) {
//             delete values.object;
//         }
//     }
// };

// template<>
// JsonValue& JsonValue::operator=(const std::vector<char>& vec) {
//     cleanMemory();
//     values.array = new JsonArray(vec.size());

//     JsonArray& original = *(values.array);
//     for (int i = 0; i < original.size(); i++) {
//         original[i] = std::string(1, vec[i]);
//     }

//     type = ValueType::ARRAY;
//     return *this;
// }

// template<>
// JsonValue::JsonValue(const std::vector<char>& vec) {
//     *this = vec;
// }

// template<>
// int JsonValue::get<int>() {
//     if (type == ValueType::INT) {
//         return values.i;
//     }

//     throw std::runtime_error("The current JsonValue is not an integer");
// }

// template<>
// double JsonValue::get<double>() {
//     if (type == ValueType::DOUBLE) {
//         return values.d;
//     }

//     throw std::runtime_error("The current JsonValue is not a double");
// }

// template<>
// bool JsonValue::get<bool>() {
//     if (type == ValueType::BOOL) {
//         return values.b;
//     }

//     throw std::runtime_error("The current JsonValue is not a boolean");
// }

// template<>
// std::string JsonValue::get<std::string>() {
//     if (type == ValueType::STRING) {
//         return *(values.str);
//     }

//     throw std::runtime_error("The current JsonValue is not a string");
// }

// template<>
// JsonArray JsonValue::get<JsonArray>() {
//     if (type == ValueType::ARRAY) {
//         return *(values.array);
//     }

//     throw std::runtime_error("The current JsonValue is not an array");
// }

// template<>
// JsonObject JsonValue::get<JsonObject>() {
//     if (type == ValueType::OBJECT) {
//         return *(values.object);
//     }

//     throw std::runtime_error("The current JsonValue is not an object");
// }


// //=======================================================================================
// //============================== Exceptions =============================================
// //=======================================================================================

// class InvalidJsonFormat: public std::exception {
// private:
//     std::string message;
// public:
//     InvalidJsonFormat(const std::string errorMessage) : message(errorMessage) {}

//     const char* what() const noexcept {
//         return message.c_str();
//     }
// };

// //=======================================================================================
// //============================== Tokenization ===========================================
// //=======================================================================================

// enum class TokenTypes {
//     J_FALSE, J_TRUE, LEFT_CURLY_BRACKET, RIGHT_CURLY_BRACKET,
//     LEFT_SQUARE_BRACKET, RIGHT_SQUARE_BRACKET,
//     COLON, COMMA,
//     NOVALUE, NUMBER, STRING
// };

// std::unordered_set<TokenTypes> valueAllowedTypes = {TokenTypes::NOVALUE, TokenTypes::NUMBER, TokenTypes::STRING, TokenTypes::J_TRUE, TokenTypes::J_FALSE};

// struct Token {
//     TokenTypes type;
//     JsonValue value;
    
//     Token() {
//         type = TokenTypes::NOVALUE;
//     }
    
//     Token(TokenTypes type, JsonValue value) : type(type), value(value) {}
// };

// bool isAllowedValueToken(const Token& token) {
//     return valueAllowedTypes.find(token.type) != valueAllowedTypes.end();
// }

// // This class is responsible for converting the JSON string to our valid tokens that the parser will use to map it to our new data types
// class Tokenizer {
// private:
//     std::string text;
//     int currentPosition;
//     char currentChar;
//     std::vector<Token> tokens;

// public:
//     Tokenizer(const std::string& jsonString) {
//         text = jsonString;
//         currentPosition = 0;
//         currentChar = text.size() == 0 ? '?' : text[0];
//         extractTokens();
//     }
    
//     const std::vector<Token>& getTokens() {
//         return tokens;
//     }

//     const Token& at(int index) {
//         if (index >= tokens.size()) {
//             throw std::out_of_range("The index is out of the valid range of the tokens vector");
//         }

//         return tokens[index];
//     }

//     int numberOfTokens() const {
//         return static_cast<int>(tokens.size());
//     }

// private:
//     void extractTokens() {

//         while (currentPosition < text.size()) {
//             skipWhiteSpaces();

//             if (currentChar == '?') {
//                 return;
//             }

//             if (currentChar == '{') {
//                 Token newToken = Token(TokenTypes::LEFT_CURLY_BRACKET, "{");
//                 tokens.push_back(newToken);
//                 moveForward();
//             }
//             else if (currentChar == '}') {
//                 Token newToken = Token(TokenTypes::RIGHT_CURLY_BRACKET, "}");
//                 tokens.push_back(newToken);
//                 moveForward();
//             }
//             else if (currentChar == '[') {
//                 Token newToken = Token(TokenTypes::LEFT_SQUARE_BRACKET, "[");
//                 tokens.push_back(newToken);
//                 moveForward();
//             }
//             else if (currentChar == ']') {
//                 Token newToken = Token(TokenTypes::RIGHT_SQUARE_BRACKET, "]");
//                 tokens.push_back(newToken);
//                 moveForward();
//             }

//             else if (currentChar == ':') {
//                 Token newToken = Token(TokenTypes::COLON, ":");
//                 tokens.push_back(newToken);
//                 moveForward();
//             }
//             else if (currentChar == ',') {
//                 Token newToken = Token(TokenTypes::COMMA, ",");
//                 tokens.push_back(newToken);
//                 moveForward();
//             }
//             else if (currentChar == '"') {
//                 generateStringToken();
//             }
//             else if (isdigit(currentChar)) {
//                 generateNumberToken();
//             }
//             else if (currentChar == 'n') {
//                 generateNullToken();
//             }
//             else if (currentChar == 't') {
//                 generateTrueToken();
//             }
//             else if (currentChar == 'f') {
//                 generateFalseToken();
//             }
//             else {
//                 throw InvalidJsonFormat("Invalid JSON Format!");
//             }
//         }
//     }

//     void moveForward(int steps = 1) {
//         currentPosition += steps;
//         currentChar = currentPosition < text.size() ? text[currentPosition] : '?';
//     }

//     bool isWhiteSpace(const char& c) {
//         switch (c) {
//             case ' ':
//             case '\n':
//             case '\t':
//             case '\r':
//                 return true;
//             default:
//                 return false;
//         }
//     }

//     void skipWhiteSpaces() {
//         while (currentPosition < text.size() && isWhiteSpace(currentChar)) {
//             moveForward();
//         }
//     }

//     void generateStringToken() {
//         // Skip the left "
//         moveForward();
        
//         std::string word;
//         while (currentPosition < text.size() && currentChar != '\"') {
//             word += currentChar;
//             moveForward();
//         }

//         if (currentPosition >= text.size() || currentChar != '\"') {
//             throw InvalidJsonFormat("Expected an end for the string.");
//         }
        
//         // Skip the right "
//         moveForward();

//         Token newToken = Token(TokenTypes::STRING, word);
//         tokens.push_back(newToken);
//     }

//     void generateNumberToken() {
//         std::string numberString;
//         while (currentPosition < text.size() && (isdigit(currentChar) || currentChar == '.')) {
//             numberString += currentChar;
//             moveForward();
//         }

//         int nOfDots = 0;
//         for (const char& c : numberString) {
//             if (c == '.') {
//                 nOfDots++;
//             }
//         }

//         if (nOfDots > 1) {
//             throw InvalidJsonFormat("Invalid Number!");
//         }

//         if (nOfDots == 1) {
//             float num = 0;
//             try {
//                 num = stof(numberString);
//                 Token newToken = Token(TokenTypes::NUMBER, num);
//                 tokens.push_back(newToken);
//                 return;
//             }
//             catch (...) {
//                 throw InvalidJsonFormat("Couldn't Parse float value");
//             }
//         }

//         int num = 0;
//         try {
//             num = stoi(numberString);
//             Token newToken = Token(TokenTypes::NUMBER, num);
//             tokens.push_back(newToken);
//             return;
//         }
//         catch (...) {
//             throw InvalidJsonFormat("Couldn't Parse int value");
//         }
//     }

//     void generateNullToken() {
//         std::string temp = text.substr(currentPosition, 4);

//         if (temp != "null") {
//             throw InvalidJsonFormat("Unknown Word!");
//         }

//         Token newToken = Token(TokenTypes::NOVALUE, null);
//         tokens.push_back(newToken);
//         moveForward(4);
//     }

//     void generateTrueToken() {
//         std::string temp = text.substr(currentPosition, 4);

//         if (temp != "true") {
//             throw InvalidJsonFormat("Unknown Word!");
//         }

//         Token newToken = Token(TokenTypes::J_TRUE, true);
//         tokens.push_back(newToken);
//         moveForward(4);
//     }

//     void generateFalseToken() {
//         std::string temp = text.substr(currentPosition, 4);

//         if (temp != "false") {
//             throw InvalidJsonFormat("Unknown Word!");
//         }

//         Token newToken = Token(TokenTypes::J_FALSE, false);
//         tokens.push_back(newToken);
//         moveForward(4);
//     }
// };
// //=======================================================================================

// class JsonParser {
// private:
//     Tokenizer tokenizer;
//     int currentPosition;

// public:
//     JsonParser(const std::string& JsonString) : tokenizer(JsonString) {
//         currentPosition = 0;
//     }
    
//     JsonValue getValue() {
//         return parseValue(true);
//     }
    
// private:
//     const Token& currentToken() {
//         return tokenizer.at(currentPosition);
//     }

//     int numberOfTokens() {
//         return tokenizer.numberOfTokens();
//     }

//     void moveForward(int steps = 1) {
//         currentPosition += steps;
//     }

//     void skipExpectedComma() {

//         if (currentPosition >= numberOfTokens()) {
//             return;
//         }

//         TokenTypes currentTokenType = currentToken().type;

//         bool isClosingBracket = (currentTokenType == TokenTypes::RIGHT_CURLY_BRACKET || currentTokenType == TokenTypes::RIGHT_SQUARE_BRACKET);

//         if (isClosingBracket) {
//             return;
//         }

//         if (currentTokenType == TokenTypes::COMMA) {
//             if (isTrailingComma()) {
//                 throw InvalidJsonFormat("Trailing commas are not allowed");
//             }
//             moveForward();
//             return;
//         }
        
//         throw InvalidJsonFormat("Expected a comma");
//     }

//     bool isTrailingComma() {
//         if (currentPosition >= numberOfTokens() || currentToken().type != TokenTypes::COMMA) {
//             return false;
//         }

//         int nextPosition = currentPosition + 1;
//         if (nextPosition >= numberOfTokens()) {
//             return true;
//         }

//         Token nextToken = tokenizer.at(nextPosition);
//         if (nextToken.type == TokenTypes::RIGHT_CURLY_BRACKET ||
//             nextToken.type == TokenTypes::RIGHT_SQUARE_BRACKET) {
//             return true;
//         }

//         return false;
//     }

//     JsonValue parseValue(bool isRootValue = false) {

//         JsonValue value;

//         TokenTypes currentTokenType = currentToken().type;

//         if (currentTokenType == TokenTypes::LEFT_CURLY_BRACKET) {
//             value = parseObject();
//             return value;
//         }

//         if (currentTokenType == TokenTypes::LEFT_SQUARE_BRACKET) {
//             value = parseArray();
//             return value;
//         }

//         if (tokenizer.numberOfTokens() > 1 && isRootValue) {
//             throw InvalidJsonFormat("Expected only one valid JSON value for the root");
//         }

//         if (isAllowedValueToken(currentToken())) {
//             value = currentToken().value;
//             moveForward();
//             return value;
//         }

//         throw InvalidJsonFormat("Invalid JSON value");
//     }

//     JsonArray parseArray() {
//         JsonArray newArray;

//         // skip the left square bracket
//         moveForward();

//         while (currentPosition < tokenizer.numberOfTokens() && currentToken().type != TokenTypes::RIGHT_SQUARE_BRACKET) {
//             JsonValue value = parseValue();
//             newArray.push_back(value);
//             skipExpectedComma();
//         }

//         if (currentPosition >= tokenizer.numberOfTokens() || currentToken().type != TokenTypes::RIGHT_SQUARE_BRACKET) {
//             throw InvalidJsonFormat("Expected a closing square bracket");
//         }

//         // skip the right square bracket
//         moveForward();

//         return newArray;
//     }

//     JsonObject parseObject() {
//         JsonObject newObject;

//         // skip left curly bracket
//         moveForward();

//         while (currentPosition < tokenizer.numberOfTokens() && currentToken().type != TokenTypes::RIGHT_CURLY_BRACKET) {
//             auto keyValue = parseKeyValue();
//             newObject.insert(keyValue);
//             skipExpectedComma();
//         }

//         if (currentPosition >= tokenizer.numberOfTokens() ||  currentToken().type != TokenTypes::RIGHT_CURLY_BRACKET) {
//             throw InvalidJsonFormat("Expected a closing curly bracket");
//         }

//         // skip right curly bracket
//         moveForward();

//         return newObject;
//     }

//     std::pair<std::string, JsonValue> parseKeyValue() {

//         if (currentToken().type != TokenTypes::STRING) {
//             throw InvalidJsonFormat("The object key must be a string.");
//         }

//         JsonValue tokenValue = currentToken().value;
//         std::string key = tokenValue.get<std::string>();
//         moveForward();

//         if (currentToken().type != TokenTypes::COLON) {
//             throw InvalidJsonFormat("Expected a colon");
//         }
//         moveForward();

//         JsonValue value = parseValue();

//         return make_pair(key, value);
//     }

    
// };

// class json {
// public:
//     static JsonValue parse(const std::string &jsonString) {
//         JsonParser parser(jsonString);
//         return parser.getValue();
//     }

//     static std::string stringify(const JsonValue& jsonValue) {
//         std::stringstream ss;
//         ss << jsonValue;
//         return ss.str();
//     }

//     static JsonArray parse_array(const std::string &jsonString) {
//         JsonParser parser(jsonString);
//         JsonValue value =  parser.getValue();
//         return value.get<JsonArray>();
//     }

//     static JsonObject parse_object(const std::string &jsonString) {
//         JsonParser parser(jsonString);
//         JsonValue value =  parser.getValue();
//         return value.get<JsonObject>();
//     }

// };
