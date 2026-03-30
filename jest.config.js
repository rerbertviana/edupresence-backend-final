module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  testMatch: ["**/test/unit/**/*.spec.ts"],
  clearMocks: true,
  moduleFileExtensions: ["ts", "js", "json"],
  setupFilesAfterEnv: ["<rootDir>/src/test/setup.ts"],
  collectCoverageFrom: [
    "src/modules/**/*.ts",
    "!src/modules/**/*.routes.ts",
    "!src/**/test/**",
    "!src/prisma/client.ts",
    "!src/routes/index.ts",
    "!src/server.ts",
  ],
};
