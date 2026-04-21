module.exports = {
  bail: true,
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json", "node"],
  roots: ['src'],
  testMatch: [
    '**/__tests__/**',
  ],
  transform: {
    '^.+\\.tsx?$': 'ts-jest',
  },
  verbose: true,
  collectCoverageFrom: [// Add this line to make sure it will only to through my controllers and no others
    'src/controllers/**/*.ts',
    '!src/controllers/__tests__/**'
  ],
};