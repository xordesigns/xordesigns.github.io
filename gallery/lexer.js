const tokenType = {
  // Single-char tokens
  LPAR: "LPAR",
  RPAR: "RPAR",
  COLON: "COLON",
  NOT: "NOT",
  QUOT: "QUOT",

  // Multi-char tokens
  WSPACE: "WSPACE",
  STRING: "STRING",
  NUMBER: "NUMBER",
};

// Keywords
const keywordMap = {
  t: "KEYWORD_TYPE",
  s: "KEYWORD_SUBTYPE",
  e: "KEYWORD_EFFECT",
  fe: "KEYWORD_FN_EFFECT",
  ie: "KEYWORD_ITR_EFFECT",
  slot: "KEYWORD_SLOT",
  id: "KEYWORD_ID",
  ft: "KEYWORD_FLAVOR",
  a: "KEYWORD_ARTIST",
  set: "KEYWORD_SET",
  or: "KEYWORD_OR",
  and: "KEYWORD_AND",
  is: "KEYWORD_IS",
};

let source = "";
let currentCharIndex = 0;

function token(type, value, length) {
  return {
    type,
    value,
    length: value ? value.length : length,
  };
}

function scan(text) {
  source = text;
  currentCharIndex = 0;

  let tokens = [];

  while (currentCharIndex < source.length) {
    tokens.push(scanToken());
  }

  console.log(tokens);
  return tokens;
}

function scanToken() {
  let char = source[currentCharIndex++];
  switch (char) {
    case "(":
      return token(tokenType.LPAR, char);
    case ")":
      return token(tokenType.RPAR, char);
    case ":":
      return token(tokenType.COLON, char);
    case "!":
    case "-":
      return token(tokenType.NOT, char);
    case '"':
    case "\'":
      return token(tokenType.QUOT, char);
    case " ":
      let startIndex = currentCharIndex - 1; // back 1 index because we advanced past it
      skipWhitespace();
      return token(tokenType.WSPACE, null, currentCharIndex - startIndex);
    default:
      if (isDigit(char)) {
        return scanNumber(char);
      } else if (isAlpha(char)) {
        return scanString(char);
      } else {
        throw new Error(`Unknown character ${char}`);
      }
  }
}

function skipWhitespace() {
  while (!isAtEnd() && source[currentCharIndex] === " ") {
    currentCharIndex++;
  }
}

function isAlpha(char) {
  return /^[a-z]+$/i.test(char);
}

function isDigit(char) {
  return char >= "0" && char <= "9";
}

function isAlphaNumeric(char) {
  return isAlpha(char) || isDigit(char);
}

function isAtEnd() {
  return currentCharIndex >= source.length;
}

function scanNumber(startChar) {
  let number = +startChar;
  while (!isAtEnd() && isDigit(source[currentCharIndex])) {
    number *= 10;
    number += +source[currentCharIndex];
    currentCharIndex++;
  }

  return token(tokenType.NUMBER, number.toString());
}

function scanString(startChar) {
  let res = startChar;
  while (!isAtEnd() && isAlphaNumeric(source[currentCharIndex])) {
    res += source[currentCharIndex];
    currentCharIndex++;
  }

  let resultType = tokenType.STRING;

  if (Object.keys(keywordMap).includes(res)) {
    resultType = keywordMap[res];
  }

  return token(resultType, res);
}

// const input = "()\" \'!1   -123as a12(test or)s set slot";
// console.log(input);
// scan(input);
