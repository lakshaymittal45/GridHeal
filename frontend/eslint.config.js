import react from "eslint-plugin-react";
export default [
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { react },
    rules: {
      "react/jsx-uses-vars": "error",
      "no-unused-vars": "error",
      "no-undef": "error",
    },
    ...{
      languageOptions: {
        parserOptions: { ecmaFeatures: { jsx: true } },
        globals: Object.fromEntries(
          "document window location WebSocket setTimeout clearTimeout console requestAnimationFrame matchMedia"
            .split(" ")
            .map((x) => [x, "readonly"]),
        ),
      },
    },
  },
];
