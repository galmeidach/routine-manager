import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

// Pacotes de framework/banco que as camadas internas não podem conhecer.
const outerWorld = [
  "@prisma/*",
  "**/generated/**",
  "next",
  "next/*",
  "react",
  "react/*",
  "react-dom",
  "react-dom/*",
];

// Regra de módulo: de fora de um módulo, só se importa o index dele.
const deepModuleImport = {
  group: ["@/modules/*/*", "@/modules/*/*/**"],
  message:
    "Importe um módulo apenas pelo index (ex.: @/modules/tasks). Dentro do próprio módulo, use caminhos relativos.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Todos os arquivos de src: sem importar o interior de outros módulos.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [deepModuleImport] }],
    },
  },

  // DOMAIN: não conhece framework, banco, UI nem casos de uso.
  {
    files: ["src/modules/*/domain/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            deepModuleImport,
            {
              group: [
                ...outerWorld,
                "**/infrastructure/**",
                "**/presentation/**",
                "**/application/**",
              ],
              message:
                "O domain não pode depender de framework, banco, UI ou casos de uso.",
            },
          ],
        },
      ],
    },
  },

  // APPLICATION: não conhece framework, banco nem UI.
  {
    files: ["src/modules/*/application/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            deepModuleImport,
            {
              group: [
                ...outerWorld,
                "**/infrastructure/**",
                "**/presentation/**",
              ],
              message:
                "A camada application depende só do domain e de interfaces, nunca de framework, banco ou UI.",
            },
          ],
        },
      ],
    },
  },

  // Deve vir por último entre as regras: desliga o que briga com o Prettier.
  prettier,

  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/infrastructure/database/generated/**",
  ]),
]);

export default eslintConfig;
