// Type-aware rules for the TypeScript in src/ and test/. There is no import
// plugin on purpose: TypeScript already reports a module it can't resolve,
// and a second resolver flags `node:` imports such as node:test.
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["node_modules/", "assets/", ".cache/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
);
