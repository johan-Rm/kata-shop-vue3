import js from "@eslint/js";
import ts from "typescript-eslint";
import vue from "eslint-plugin-vue";
export default [
  {
    ignores: ["dist/**", ".tools/**", "reports/**"],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...vue.configs["flat/essential"],
  {
    files: ["**/*.vue"],
    languageOptions: { parserOptions: { parser: ts.parser } },
    // vue-tsc checks undefined names in TypeScript components.
    rules: { "no-undef": "off" },
  },
];
