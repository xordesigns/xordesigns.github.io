/*
phrase -> expr (WSPACE expr)*
expr -> not_expr
      | paren_expr
      | keyword_expr
      | literal
not_expr -> NOT (paren_expr | keyword_expr)
paren_expr -> LPAR expr (WSPACE binop WSPACE expr)+ RPAR
binop := AND | OR
keyword_expr -> KEYWORD COLON (literal | quot_value)
literal -> STRING | NUMBER
quot_value -> QUOT literal (WSPACE literal)* QUOT
*/

// TODO parse from card file meta section
const types = ["function", "lambda", "objective"];
const subtypes = [
  "daemon",
  "worm",
  "rootkit",
  "cloud",
  "coroutine",
  "procedure",
];

const is_keywords = {
  basic: "KEYWORD_IS_BASIC",
  advanced: "KEYWORD_IS_ADVANCED",
  global: "KEYWORD_IS_GLOBAL",
  etr: "KEYWORD_IS_ETR",
  split: "KEYWORD_IS_SPLIT",
  complex: "KEYWORD_IS_COMPLEX",
};

let TOKENS;

function buildAst(text) {
  if (DEBUG) {
    debugger;
  }

  if (text.length === 0) {
    return;
  }

  try {
    TOKENS = scan(text.trim().toLowerCase());
  } catch (e) {
    console.error(e);
  }

  try {
    return phrase();
  } catch (e) {
    console.error(e.message);
  }
}

/*TODO instead of going in circles, think about this for a bit:
  1) input is a list of tokens and successful output is an AST
    - unsucessful output is the message of the first syntax error encountered while parsing
  2) one method per grammar rule; it returns the AST subtree of all its internal rules
    - so, rules either return a valid AST node or throw an exception?
      - no, exceptions are only ever thrown at the very topmost level; rules return a result object { node?: AstNode, error?: string }
  3) terminals are also AST nodes, should they have children that are just the raw token value?
    - every rule/production always ends with literals, so the tokens will be represented in the AST regardless
  4) any syntax error should halt further parsing
    - exceptions are an easy mechanism for this as they auto-propagate until caught, but are poor for control flow
      - don't use exceptions for control flow, make sure every rule just returns the result of rules inside it
    - good syntax error handling needs to be as local as possible to the rule, so that we can have user-friendly error messages per-rule
  5) to have 'rules engine' ergonomics, there must be a way to handle the choices and quantifiers in a declarative way
    - this is secondary and mostly a job for a refactor after the initial funcitonality is established
*/

// phrase -> expr (WSPACE expr)*
function phrase() {
  debugger;
  let children = [];

  children.push(expect(expr, "when parsing the first expression in the phrase"));

  while (peek(tokenType.WSPACE)) {
    children.push(expect(tokenNode(tokenType.WSPACE), "when parsing the next expr in the phrase"));
    children.push(expect(expr));
  }

  return {
    type: "phrase",
    children,
  };
}

// expr -> not_expr | paren_expr | keyword_expr | literal
function expr() {}

// rule: () -> { node?: AstNode, error?: string }
function expect(rule, message) {
  let result = rule();

  if (rule.error) {
    throw new Error(`Syntax error ${message?? '' }:\r\n\t${rule.error}`);
  }

  return result;
}

const tokenNode = (tokenType) => () => consumeToken(tokenType);

function consumeToken(tokenType) {
  // if (peek(tokenType)) {
  //   return { type: tokenType, children: TOKENS[0].value };
  // } else {
  //   throw new Error(
  //     `Expected token of type ${tokenType}, got ${TOKENS[0] ? TOKENS[0].type : "end of line"} instead.`,
  //   );
  // }
  if (peek(tokenType)) {
    return {
      node: astNode("token", [TOKENS[0].value]),
    };
  } else {
    return {
      error: `Expected token of type ${tokenType}, got ${TOKENS[0].type} instead`,
    };
  }
}

function peek(tokenType) {
  return TOKENS[0]?.type === tokenType;
}

function astNode(type, children) {
  return { type, children };
}

/*
EXAMPLE PHRASE AND RESULTING AST
// TODO WRITE TESTS

!(t:function or slot:2) e:"each"

phrase
  expr,
    not_expr
      NOT,
      paren_expr
        LPAR,
        expr,
          keyword_expr
            KEYWORD,
            COLON,
            literal
              STRING
        WSPACE,
        binop,
          OR
        WSPACE,
        expr,
          keyword_expr
            KEYWORD,
            COLON,
            literal
              NUMBER
        RPAR
  WSPACE,
  expr
    keyword_expr
      KEYWORD,
      COLON,
      quot_value
        QUOT,
        literal,
          STRING
        QUOT
*/

buildAst(" :!(t:function or slot:2) ");
