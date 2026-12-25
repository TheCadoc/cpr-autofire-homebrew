import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: [".claude/**", "docs/**"] },
  js.configs.recommended,
  {
    files: ["scripts/**/*.js"],
    languageOptions: {
      globals: {
        ...globals.browser,
        // Foundry v13 runtime globals; extend as the module needs more. jQuery and the deprecated
        // template and Dialog globals are left out so lint flags them: use the DOM and foundry.applications.*.
        foundry: "readonly",
        game: "readonly",
        canvas: "readonly",
        ui: "readonly",
        CONFIG: "readonly",
        CONST: "readonly",
        Hooks: "readonly",
        Actor: "readonly",
        Item: "readonly",
        ChatMessage: "readonly",
        Roll: "readonly",
        Handlebars: "readonly",
        libWrapper: "readonly",
        fromUuid: "readonly",
        fromUuidSync: "readonly",
      },
    },
  },
  {
    files: ["test/**/*.js", ".github/scripts/**/*.mjs", "tools/**/*.mjs"],
    languageOptions: { globals: globals.node },
  },
];
