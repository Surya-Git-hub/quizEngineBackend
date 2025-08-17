module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    // Use the new global setup/teardown files
    globalSetup: './src/tests/globalSetup.ts',
    globalTeardown: './src/tests/globalTeardown.ts',
    // This file will now only handle logic BETWEEN tests (like clearing the DB)
    setupFilesAfterEnv: ['./src/tests/jest.setup.ts'], 
    clearMocks: true,
  };