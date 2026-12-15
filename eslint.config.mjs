import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  /** A file past 300 lines of code is split by responsibility. */
  {
    rules: { "max-lines": ["error", { max: 300, skipBlankLines: true, skipComments: true }] },
  },
  /** Lesson text is content, one topic per file, and third-party code is kept as published. */
  {
    files: ["src/lib/learn/topics/**", "src/vendor/**"],
    rules: { "max-lines": "off" },
  },
  /** Replaces eslint-config-next's default ignores, so they are listed again below. */
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
