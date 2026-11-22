enum TokenType {
  // Single-char tokens
  LPAR = "LPAR",
  RPAR = "RPAR",
  COLON = "COLON",
  NOT = "NOT",

  // Multi-char tokens
  STRING = "STRING",
  NUMBER = "NUMBER",
  QUOTED = "QUOTED",

  // Keywords
  KEYWORD_TYPE = "KEYWORD_TYPE",
  KEYWORD_SUBTYPE = "KEYWORD_SUBTYPE",
  KEYWORD_EFFECT = "KEYWORD_EFFECT",
  KEYWORD_FN_EFFECT = "KEYWORD_FN_EFFECT",
  KEYWORD_ITR_EFFECT = "KEYWORD_ITR_EFFECT",
  KEYWORD_SLOT = "KEYWORD_SLOT",
  KEYWORD_ID = "KEYWORD_ID",
  KEYWORD_FLAVOR = "KEYWORD_FLAVOR",
  KEYWORD_ARTIST = "KEYWORD_ARTIST",
  KEYWORD_SET = "KEYWORD_SET",
  KEYWORD_OR = "KEYWORD_OR",
  KEYWORD_AND = "KEYWORD_AND",
  KEYWORD_IS = "KEYWORD_IS",

  // Marker tokens
  END = "END",
}

interface Token {
  type: TokenType;
  value: string;
}

// Keywords
const keywordMap: Record<string, TokenType> = {
  t: TokenType.KEYWORD_TYPE,
  s: TokenType.KEYWORD_SUBTYPE,
  e: TokenType.KEYWORD_EFFECT,
  fe: TokenType.KEYWORD_FN_EFFECT,
  ie: TokenType.KEYWORD_ITR_EFFECT,
  slot: TokenType.KEYWORD_SLOT,
  id: TokenType.KEYWORD_ID,
  ft: TokenType.KEYWORD_FLAVOR,
  a: TokenType.KEYWORD_ARTIST,
  set: TokenType.KEYWORD_SET,
  or: TokenType.KEYWORD_OR,
  and: TokenType.KEYWORD_AND,
  is: TokenType.KEYWORD_IS,
};

let source = "";
let currentCharIndex = 0;

function token(type: TokenType, value: string): Token {
  return {
    type,
    value,
  };
}

function scan(text: string): Token[] {
  source = text;
  currentCharIndex = 0;

  let tokens: Token[] = [];

  while (currentCharIndex < source.length) {
    scanToken(tokens);
  }

  tokens.push(token(TokenType.END, "END"));

  console.log(tokens);
  return tokens;
}

function scanToken(tokens: Token[]) {
  let char = source[currentCharIndex++];
  switch (char) {
    case "(":
      tokens.push(token(TokenType.LPAR, char));
      break;
    case ")":
      tokens.push(token(TokenType.RPAR, char));
      break;
    case ":":
      tokens.push(token(TokenType.COLON, char));
      break;
    case "!":
    case "-":
      tokens.push(token(TokenType.NOT, char));
      break;
    case '"':
    case "\'":
      tokens.push(scanQuoted(char));
      break;
    case " ":
      break;
    default:
      if (isAlphaNumeric(char)) {
        tokens.push(scanLiteral(char));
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

function isAlpha(char: string): boolean {
  return /^[a-z]+$/i.test(char);
}

function isDigit(char: string): boolean {
  return char >= "0" && char <= "9";
}

function isAlphaNumeric(char: string): boolean {
  return isAlpha(char) || isDigit(char);
}

function isAtEnd() {
  return currentCharIndex >= source.length;
}

function scanLiteral(startChar: string): Token {
  let res = startChar;
  let isNumber = isDigit(startChar);

  while (!isAtEnd()) {
    let currentChar = source[currentCharIndex];
    let isCurrentLetter = isAlpha(currentChar);
    let isCurrentNumber = isDigit(currentChar);

    if (isCurrentLetter || isCurrentNumber) {
      res += currentChar;
      currentCharIndex++;
    } else {
      break;
    }

    if (isNumber && !isCurrentNumber) {
      isNumber = false;
    }
  }

  let resultType = isNumber ? TokenType.NUMBER : TokenType.STRING;

  if (Object.keys(keywordMap).includes(res)) {
    resultType = keywordMap[res];
  }

  return token(resultType, res);
}

function scanQuoted(startChar: string): Token {
  let res = startChar;

  while (!isAtEnd()) {
    let currentChar = source[currentCharIndex];
    res += currentChar;

    if (currentChar === "'" || currentChar === '\"') {
      currentCharIndex++;
      return token(TokenType.QUOTED, res);
    }

    currentCharIndex++;
  }

  throw new Error("Syntax error: No matching closing quotes found!");
}

const input = '()" !1"   -123as a12(test or)s set slot 147';
console.log(input);
scan(input);
