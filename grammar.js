/**
 * @file Chrisc8b grammar for tree-sitter
 * @author molqzone <k3ruth@outlook.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

module.exports = grammar({
  name: 'chrisc8b',

  // Handle whitespace and comments
  extras: $ => [
    /[ \t\r\n]/,
    $.comment,
  ],

  precedences: $ => [
    [
      'bit_op',
      'shift',
      'add_sub',
      'mul_div',
      'unary',
    ],
  ],

  conflicts: $ => [
    [$.instruction],
  ],

  rules: {
    source_file: $ => repeat($._statement),

    _statement: $ => choice(
      $.label_definition,
      $.pseudo_op,
      $.instruction,
      $.comment
    ),

    // Label definition: must start at line beginning, must have colon
    label_definition: $ => token(seq(
      /[a-zA-Z_#$@][a-zA-Z0-9_#$@]*/,
      ':'
    )),

    // Instruction parsing: matches 66 instruction names
    instruction: $ => seq(
      alias($._instruction_name, $.keyword),
      optional($.operands)
    ),

    _instruction_name: $ => choice(
      // Control class
      'NOP', 'CLRWDT', 'SLEEP', 'SLEEPX', 'WAITB', 'WAITRD', 'WAITWR', 'WAITSPI',
      'RDCODE', 'RCODE', 'WRCODE', 'EXEC', 'PUSHAS', 'POPAS', 'PUSHA2', 'POPA2', 
      'RET', 'RETZ', 'RETIE',
      // Byte-oriented class
      'CLRA', 'CLR', 'MOV', 'MOVA', 'INC', 'DEC', 'INCSZ', 'DECSZ', 'SWAP', 
      'AND', 'IOR', 'XOR', 'ADD', 'SUB', 'RCL', 'RCR',
      // Constant class
      'RETL', 'RETLN', 'MOVIP', 'MOVIA', 'MOVA1F', 'MOVA2F', 'MOVA2P', 'MOVA1P',
      'MOVL', 'ANDL', 'IORL', 'XORL', 'ADDL', 'SUBL', 'CMPLN', 'CMPL',
      // Bit operation class
      'BC', 'BS', 'BTSC', 'BTSS', 'BCTC', 'BP1F', 'BP2F', 'BG1F', 'BG2F',
      // Transfer class
      'JMP', 'CALL', 'JNZ', 'JZ', 'JNC', 'JC', 'CMPZ',
      // Equivalent mnemonics
      'WDT', 'HALT', 'WAITWR', 'PUSH', 'POP', 'RETURN', 'RETOK', 'RETI', 'DB', 'RETER', 'GOTO'
    ),

    operands: $ => seq(
      $.expression,
      repeat(seq(choice(',', /[ \t]+/), $.expression))
    ),

    // Pseudo instructions
    pseudo_op: $ => choice(
      $.equ_directive,
      $.org_directive,
      $.include_directive,
      $.end_directive,
      $.dw_directive
    ),

    equ_directive: $ => seq(alias(/[a-zA-Z_#$@][a-zA-Z0-9_#$@]*/, $.symbol), /[ \t]*/, 'EQU', /[ \t]*/, $.expression),
    org_directive: $ => seq('ORG', /[ \t]*/, $.expression),
    include_directive: $ => seq('INCLUDE', /[ \t]*/, alias(/[^;\n\r]+/, $.string)),
    dw_directive: $ => seq('DW', /[ \t]*/, $.expression),
    end_directive: $ => 'END',

    // Expression parsing: core recursive with right associativity
    expression: $ => choice(
      $._literal,
      $.symbol,
      $.unary_expression,
      $.binary_expression,
      seq('(', $.expression, ')')
    ),

    unary_expression: $ => prec('unary', seq(
      choice('~', '-'),
      $.expression
    )),

    // Based on reverse engineering results: right associative (prec.right)
    binary_expression: $ => {
      const operators = [
        ['+', 'add_sub'], ['-', 'add_sub'],
        ['*', 'mul_div'], ['/', 'mul_div'], ['%', 'mul_div'],
        ['<<', 'shift'], ['>>', 'shift'],
        ['&', 'bit_op'], ['|', 'bit_op'], ['^', 'bit_op'],
      ];
      return choice(...operators.map(([op, p]) =>
        prec.right(p, seq($.expression, op, $.expression))
      ));
    },

    symbol: $ => /[a-zA-Z_#$@][a-zA-Z0-9_#$@]*/,

    _literal: $ => choice(
      $.number_hex,
      $.number_bin,
      $.number_dec,
      $.string
    ),

    // Number formats: fully compatible with reverse engineered formats
    number_hex: $ => choice(
      /0[xX][0-9a-fA-F]+/,
      /[hH]'[0-9a-fA-F]+'/
    ),
    number_bin: $ => choice(
      /0[bB][01]+/,
      /[bB]'[01]+'/
    ),
    number_dec: $ => choice(
      /[0-9]+/,
      /0[dD][0-9]+/,
      /[dD]'[0-9]+'/
    ),
    string: $ => /'[^']*'/,

    comment: $ => /;[^\n\r]*/,
  }
});
