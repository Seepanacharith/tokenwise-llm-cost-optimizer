import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["*.mjs", "tests/*.mjs"],
    languageOptions: { globals: globals.node },
  },
  { files: ["public/app.js","tests/browser.mjs"], languageOptions: { globals: globals.browser } },
];
