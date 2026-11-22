export {};

interface BaseAstNode {
  type: string;
}

interface AstLeafNode extends BaseAstNode {
  value: string;
}

interface AstBranchNode extends BaseAstNode {
  children: AstNode[];
}

type AstNode = AstBranchNode | AstLeafNode;

interface AstError {
  message: string;
}

type AstResult = AstNode | AstError;

interface Rule {
  name: string;
  eval: () => AstResult;
}

enum TokenType {
  NOT = "NOT",
  LPAR = "LPAR",
  RPAR = "RPAR",
  COLON = "COLON",
  LITERAL = "LITERAL",
}

interface Token {
  type: TokenType;
  value: string;
}

const TOKENS: Token[] = [];

function isLeaf(node: AstNode): node is AstLeafNode {
  return "value" in node;
}

function hasError(result: AstResult): result is AstError {
  return "message" in result;
}

function ok(result: AstResult): result is AstNode {
  return !hasError(result);
}

function printTree(root: AstResult) {
  if (hasError(root)) {
    console.error(root.message);
  } else {
    console.log(nodeString(root));
  }
}

function nodeString(node: AstNode, depth = 0): string {
  const indent = "\t".repeat(depth);

  if (isLeaf(node)) {
    return `${indent}${node.type}(${node.value})`;
  }

  return [
    `${indent}${node.type}`,
    ...node.children.map((child) => nodeString(child, depth + 1)),
  ].join("\r\n");
}

function consumeToken(type: TokenType): AstLeafNode | AstError {
  const next = TOKENS[0];

  if (next?.type !== type) {
    return {
      message: `Unexpected ${next?.type ?? "end of input"}. Expected ${type}`,
    };
  }

  TOKENS.shift();
  return { type, value: next.value };
}

function token(type: TokenType): Rule {
  return {
    name: type,
    eval: () => consumeToken(type),
  };
}

const all_of = (rules: Rule[], name: string): Rule => {
  return {
    name,
    eval: () => {
      const children: AstNode[] = [];

      for (const rule of rules) {
        const res = rule.eval();

        if (hasError(res)) {
          return res;
        }

        children.push(res);
      }

      return { type: name, children };
    },
  };
};

const one_of = (rules: Rule[], name: string): Rule => {
  return {
    name,
    eval: () => {
      const before = TOKENS.length;

      for (const rule of rules) {
        const res = rule.eval();

        if (ok(res) || TOKENS.length < before) {
          return res;
        }
      }

      return { message: `Syntax error: No option matched for ${name}` };
    },
  };
};

function parse(rule: Rule, tokens: Token[]): AstResult {
  TOKENS.length = 0;
  TOKENS.push(...tokens);

  const res = rule.eval();

  if (ok(res) && TOKENS.length > 0) {
    return { message: `Unexpected ${TOKENS[0].type}. Expected end of input` };
  }

  return res;
}

const not: Rule = token(TokenType.NOT);

const expr: Rule = all_of([not], "expr");

const nested_expr: Rule = all_of([expr], "nested_expr");

const option_expr: Rule = one_of(
  [token(TokenType.NOT), token(TokenType.LPAR)],
  "option_expr",
);

const paren_expr: Rule = all_of(
  [token(TokenType.LPAR), token(TokenType.LITERAL), token(TokenType.RPAR)],
  "paren_expr",
);

const complex_expr: Rule = all_of(
  [
    token(TokenType.LPAR),
    one_of([token(TokenType.COLON), token(TokenType.NOT)], "colon_or_not"),
  ],
  "complex_expr",
);

const paren_or_literal: Rule = one_of(
  [paren_expr, token(TokenType.LITERAL)],
  "paren_or_literal",
);

const NOT: Token = { type: TokenType.NOT, value: "!" };
const LPAR: Token = { type: TokenType.LPAR, value: "(" };
const RPAR: Token = { type: TokenType.RPAR, value: ")" };
const COLON: Token = { type: TokenType.COLON, value: ":" };
const LITERAL: Token = { type: TokenType.LITERAL, value: "test" };

console.log("--------single token--------");
printTree(parse(not, [NOT]));

console.log("--------nested_expr--------");
printTree(parse(nested_expr, [NOT]));

console.log("--------option with NOT--------");
printTree(parse(option_expr, [NOT]));

console.log("--------option with LPAR--------");
printTree(parse(option_expr, [LPAR]));

console.log("--------failing option with COLON--------");
printTree(parse(option_expr, [COLON]));

console.log("--------successful paren_expr--------");
printTree(parse(paren_expr, [LPAR, LITERAL, RPAR]));

console.log("--------failing paren_expr--------");
printTree(parse(paren_expr, [LPAR, NOT]));

console.log("--------complex_expr with COLON--------");
printTree(parse(complex_expr, [LPAR, COLON]));

console.log("--------complex_expr with NOT--------");
printTree(parse(complex_expr, [LPAR, NOT]));

console.log("--------failing paren_expr at end of input--------");
printTree(parse(paren_expr, [LPAR]));

console.log("--------failing paren_expr with extra token--------");
printTree(parse(paren_expr, [LPAR, LITERAL, RPAR, NOT]));

console.log("--------failing option after consuming a token--------");
printTree(parse(paren_or_literal, [LPAR, LITERAL, LITERAL]));
