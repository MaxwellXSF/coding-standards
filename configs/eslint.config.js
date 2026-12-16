const { existsSync } = require('node:fs');
const { join } = require('node:path');
const tseslint = require('typescript-eslint');

// 将本文件放在业务项目根目录。没有 tsconfig.json 时仍可检查独立脚本。
const hasTsconfig = existsSync(join(__dirname, 'tsconfig.json'));

module.exports = [
    {
        ignores: [
            'library/',
            'temp/',
            'local/',
            'profiles/',
            'build/',
            'dist/',
            '**/*.min.js',
            '**/*.d.{ts,mts,cts}',
        ],
    },
    {
        files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
        rules: {
            curly: ['error', 'all'],
            'no-unreachable': 'error',
            'no-var': 'error',
            'prefer-const': 'error',
            'one-var': ['error', 'never'],
            eqeqeq: ['error', 'always'],
            'no-prototype-builtins': 'error',
            'array-callback-return': 'error',
            'no-empty': 'error',
        },
    },
    {
        files: ['**/*.{js,mjs,cjs}'],
        rules: {
            'no-unused-vars': 'warn',
            'no-throw-literal': 'error',
        },
    },
    {
        files: ['**/*.{ts,mts,cts}'],
        languageOptions: {
            parser: tseslint.parser,
            parserOptions: {
                projectService: hasTsconfig,
                tsconfigRootDir: __dirname,
            },
        },
        plugins: { '@typescript-eslint': tseslint.plugin },
        rules: {
            '@typescript-eslint/no-unused-vars': 'warn',
            '@typescript-eslint/no-explicit-any': 'warn',
            '@typescript-eslint/no-non-null-assertion': 'warn',
            ...(hasTsconfig && {
                '@typescript-eslint/only-throw-error': 'error',
                // 第 36 条要求显式处理失败，单写 void 也要报告。
                '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: false }],
                '@typescript-eslint/no-misused-promises': 'error',
            }),
        },
    },
];
