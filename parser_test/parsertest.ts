export {}
/**
 * We start from the simplest possible tree: a single leaf node
 */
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

function isLeaf(node: AstNode): node is AstLeafNode {
  return "value" in node;
}

/**
 * We need a way to visualize the tree for debugging.
 * This prints AstNodes as 'type(value)' and adds 1 tab for each
 * indentation level
 */
function printTree(root: AstResult) {
  if (hasError(root)) {
    console.error(root.message);
  } else {
    console.log(nodeString(root, 0));
  }
}

function nodeString(node: AstNode, depth = 0): string {
  if (isLeaf(node)) {
    return `${"\t".repeat(depth)}${node.type}(${node.value})`;
  } else {
    return (
      `${"\t".repeat(depth)}${node.type}\r\n` +
      node.children
        .map((child) => nodeString(child, depth + 1))
        .reduce((a, b) => a + "\r\n" + b)
    );
  }
}

/**
 * Let's just have a single token leaf node for now,
 * choosing NOT as an arbitrary token type.
 * This means our tree will just be [{ type: 'token', value: '!' }]
 */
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

/**
 * We define a unified 'Rule' interface which will be useful for ergonomics later.
 * Each rule maps to either a grammar rule or a token.
 */
// type Rule = () => AstNode;

/**
 * Tokens can only ever be leaf nodes, so this helper
 * explicitly returns the AstLeafNode type.
 */
function consumeToken(type: TokenType): AstLeafNode | AstError {
  if (TOKENS[0] && TOKENS[0].type === type) {
    let tokenValue = TOKENS.shift()!.value;
    return { type: "tokenVal", value: tokenValue };
  } else {
    return {
      message: `Unexpected token type: ${TOKENS[0].type}. Expected ${type}`,
    };
  }
}

/**
 * We can make a helper method that returns a Rule from a given token type
 */
function token(type: TokenType): Rule {
  // dirty hack because otherwise these return anonymous functions
  // which looks like an error in the tree-print; a better solution
  // is to turn Rule into an object with a method and a name, but
  // this is enough for this use case
  return {
    name: "token",
    eval: () => consumeToken(type),
  };
}

/**
 * The rule for the NOT token simply needs to consume a NOT
 * token from the stack. We use the helper function,
 * letting this method stay as a Rule.
 */
const not: Rule = token(TokenType.NOT);

//===========================================
TOKENS.push({ type: TokenType.NOT, value: "!" });

const SIMPLEST_TREE = not.eval();

printTree(SIMPLEST_TREE);
//===========================================

/**
 * The next simplest tree we can make is a single branch node
 * with a single leaf node child. Let's do this with a simplified 'expr'
 * that only needs a single NOT child node. This is also a Rule.
 */
// const expr: Rule = () => {
//   return { type: "expr", children: [_not()] };
// };

/**
 * We have to handle the case of a Rule potentially failing. Because of this, the definition
 * of Rule itself needs to change, because it can't always successfully
 * return an AstNode now. Instead, we will define an AstResult type.
 * This type is either a normal AstNode when valid, or a simple error type
 * when there's a syntax error.
 */
interface AstError {
  message: string;
}

type AstResult = AstNode | AstError;

interface Rule {
  name: string;
  eval: () => AstResult;
}

function hasError(result: AstResult): result is AstError {
  return "message" in result;
}

function ok(result: AstResult): result is AstNode {
  return !hasError(result);
}

/**
 * Because we changed the definition of 'Rule', we need to update
 * consumeToken, not, and expr accordingly
 */
// const expr: Rule = () => {
//   let res = not();
//   if (hasError(res)) {
//     return res;
//   }
//   return { type: "expr", children: [res] };
// };

//===========================================
// TOKENS.push({ type: TokenType.NOT, value: "!" });
// const SIMPLEST_BRANCH_TREE = expr();
// printTree(SIMPLEST_BRANCH_TREE);
//===========================================

/**
 * From here, the next step is a tree with a couple of nested expressions.
 * This means we will need a way to concatenate children together.
 * We can't just pass a Rule in 'children' now, because Rules return an AstResult
 * instead of an AstNode, so we need a way to 'extract' the AstNode when valid,
 * or propagate the AstError when not. Let's do it manually for now;
 */
// const nested_expr: Rule = () => {
//   let res = expr();
//   if (hasError(res)) {
//     return res;
//   }

//   return { type: "nested_expr", children: [res] };
// };

/**
 * We can see the same pattern repeating in epxr and nested_expr
 * of having to evaluate the Rule first to be able to then use
 * the AstNode as a child if it succeeds. We can make a helper method
 * to make this extraction simpler. We want nested_expr to shrink down
 * to just 'return expect(_expr)'.
 */
const expect = (rule: Rule): AstResult => {
  let res = rule.eval();
  if (hasError(res)) {
    return res;
  }
  return { type: rule.name, children: [res] };
};

const nested_expr: Rule = {
  name: "nested_expr",
  eval: () => expect(expr),
};

/**
 * We can rewrite 'expr' to use 'expect' too, for clarity
 */
const expr: Rule = {
  name: "expr",
  eval: () => expect(token(TokenType.NOT)),
};

//===========================================
TOKENS.push({ type: TokenType.NOT, value: "!" });
const SIMPLEST_NESTED_TREE = nested_expr.eval();
printTree(SIMPLEST_NESTED_TREE);
//===========================================

/**
 * The next step-up in complexity are is a rule that
 * has multiple options it can choose from. We can do a simple
 * case of this by having a rule that's either a NOT or a LPAR token.
 * We can also just use the token Rule factory method directly, to avoid
 * defining rules for individual token types.
 */

// const one_of = (rules: Rule[]): AstResult => {
//   for (let rule of rules) {
//     let res = expect(rule);
//     if (!hasError(res)) {
//       return res;
//     }
//   }
//   return {
//     message: `Syntax error: Couldn't match any possible options for one_of`,
//   };
// };

/**
 * Rewriting 'one_of' to be a rule combinator. It takes in
 * a list of Rules and returns the matching Rule,
 * or a new Rule that evaluates to an AstError;
 */
const one_of = (rules: Rule[], name: string): Rule => {
  return {
    name,
    eval: () => {
      for (let rule of rules) {
        let res = rule.eval();

        if (!hasError(res)) {
          return res;
        }
      }

      return {
        message: `Syntax error: Couldn't match any possible options for one_of`,
      };
    },
  };
};

const option_expr: Rule = one_of([token(TokenType.NOT), token(TokenType.LPAR)], 'option_expr');

//===========================================
console.log("--------option with NOT--------");
TOKENS.push({ type: TokenType.NOT, value: "!" });
printTree(option_expr.eval());

console.log("--------option with LPAR--------");
TOKENS.push({ type: TokenType.LPAR, value: "(" });
printTree(option_expr.eval());

console.log("--------failing option with COLON--------");
TOKENS.push({ type: TokenType.COLON, value: ":" });
printTree(option_expr.eval());
TOKENS.length = 0;
//===========================================

/**
 * We can now move on to expressions which are made of multiple sub-expressions.
 * These can be thought of as connected via logical ANDs,
 * so if one sub-expression fails, the whole parent expression should fail.
 * We make a helper method called 'all_of' similar to 'one_of'. The major difference
 * is that where 'one_of' returns a single node, this needs to return an AstNode
 * with a list of children in the successful case, one per sub-expression.
 */
// const all_of = (rules: Rule[], type: string): AstResult => {
//   const children: AstNode[] = [];

//   for (let rule of rules) {
//     let res = expect(rule);

//     if (hasError(res)) {
//       return res;
//     } else {
//       children.push(res);
//     }
//   }

//   return { type, children };
// };

/**
 * Also rewriting 'all_of' to be a Rule combinator. In the
 * happy path, it returns a rule that evaluates to the already-calculated
 * list of nodes from the constituent rules. In the error case, it just
 * returns an AstError.
 */
const all_of = (rules: Rule[], name: string): Rule => {
  return {
    name,
    eval: () => {
      const children: AstNode[] = [];

      for (let rule of rules) {
        let res = expect(rule);

        if (hasError(res)) {
          return res;
        } else {
          children.push(res);
        }
      }

      return {
        type: name,
        children,
      };
    },
  };
};

/**
 * We can put the all_of method to the test with a simple
 * expression expecting a LPAR, LITERAL and RPAR token in that order.
 */
const paren_expr: Rule = all_of(
  [token(TokenType.LPAR), token(TokenType.LITERAL), token(TokenType.RPAR)],
  "paren_expr",
);

//===========================================
console.log("--------successful paren_expr--------");
TOKENS.push({ type: TokenType.LPAR, value: "(" });
TOKENS.push({ type: TokenType.LITERAL, value: "test" });
TOKENS.push({ type: TokenType.RPAR, value: ")" });
printTree(paren_expr.eval());

console.log("--------failing paren_expr--------");
TOKENS.push({ type: TokenType.LPAR, value: "(" });
TOKENS.push({ type: TokenType.NOT, value: "!" });
printTree(paren_expr.eval());
TOKENS.length = 0;
//===========================================

/**
 * Finally, we can try nesting some of the constructs into a more
 * complex expression; However, these aren't neatly composable currently.
 * Both one_of and all_of helper methods return an AstResult, but they
 * expect a list of Rules. We can do the same thing we do with token(),
 * and make facade functions that return Rules, hiding the additional
 * parameters, but we'll inline it for now;
 */
const complex_expr: Rule = all_of(
  [
    token(TokenType.LPAR),
    one_of([token(TokenType.COLON), token(TokenType.NOT)], 'colon_or_not'),
  ],
  "complex_expr",
);

//===========================================
console.log("--------complex_expr with COLON--------");
TOKENS.push({ type: TokenType.LPAR, value: "(" });
TOKENS.push({ type: TokenType.COLON, value: ":" });
printTree(complex_expr.eval());

console.log("--------complex_expr with NOT--------");
TOKENS.push({ type: TokenType.LPAR, value: "(" });
TOKENS.push({ type: TokenType.NOT, value: "!" });
printTree(complex_expr.eval());
//===========================================
