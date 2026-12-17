import js from "@eslint/js";
import globals from "globals";

/**
 * Konfigurasi ESLint untuk kode browser (resources/js) dan test Node (tests).
 * Aturan dipilih seperlunya: fokus menangkap bug nyata (variabel tak terpakai,
 * import menggantung), bukan memaksa gaya. Gaya diurus Prettier.
 */
export default [
    {
        ignores: ["public/build/**", "node_modules/**", "vendor/**", "storage/**"]
    },
    js.configs.recommended,
    {
        files: ["resources/js/**/*.js"],
        languageOptions: {
            ecmaVersion: 2023,
            sourceType: "module",
            globals: {
                ...globals.browser,
                SpeechSynthesisUtterance: "readonly"
            }
        },
        rules: {
            "no-unused-vars": ["error", { argsIgnorePattern: "^_", caughtErrors: "none" }],
            "no-undef": "error",
            eqeqeq: ["error", "always"],
            "prefer-const": "error",
            "no-var": "error"
        }
    },
    {
        files: ["tests/**/*.js"],
        languageOptions: {
            ecmaVersion: 2023,
            sourceType: "module",
            globals: {
                ...globals.node
            }
        },
        rules: {
            "no-unused-vars": ["error", { argsIgnorePattern: "^_", caughtErrors: "none" }],
            eqeqeq: ["error", "always"],
            "prefer-const": "error"
        }
    }
];
