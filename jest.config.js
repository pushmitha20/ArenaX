module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  // Redux libraries expose native ESM entry points; transform them with Expo.
  transformIgnorePatterns: [
    '/node_modules/(?!(react-native|@react-native|expo|@expo|@react-navigation|@reduxjs|react-redux|redux|immer|reselect|use-sync-external-store))',
    '/node_modules/@react-native/babel-preset/',
  ],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/types/**'],
};
