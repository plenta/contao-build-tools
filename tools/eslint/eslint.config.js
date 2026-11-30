import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import * as fs from 'node:fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const eslintDir = path.resolve(
    'vendor/plenta/contao-build-tools/tools/code-quality-tools/vendor/terminal42/code-quality-tools/tools/eslint'
);

const require = createRequire(path.join(eslintDir, 'package.json'));

const [
    eslintConfig,
    globalsModule,
    babelParserModule,
    jsModule,
    eslintrcModule,
] = await Promise.all([
    import(require.resolve('eslint/config')),
    import(require.resolve('globals')),
    import(require.resolve('@babel/eslint-parser')),
    import(require.resolve('@eslint/js')),
    import(require.resolve('@eslint/eslintrc')),
]);

const { defineConfig, globalIgnores } = eslintConfig;
const globals = globalsModule.default;
const babelParser = babelParserModule.default;
const js = jsModule.default;
const { FlatCompat } = eslintrcModule;

const compat = new FlatCompat({
    baseDirectory: eslintDir,
    resolvePluginsRelativeTo: eslintDir,
    recommendedConfig: js.configs.recommended,
    allConfig: js.configs.all,
});

const configs = [{
    extends: compat.extends('airbnb'),

    languageOptions: {
        globals: {
            ...globals.amd,
            ...globals.commonjs,
            ...globals.browser,
            ...globals.jquery,
        },

        parser: babelParser,
        // ecmaVersion: 5,
        // sourceType: "script",

        parserOptions: {
            requireConfigFile: false,
        },
    },

    rules: {
        'func-names': 0,
        'global-require': 0,
        'max-len': 0,
        'no-new': 0,
        'no-continue': 0,
        'operator-linebreak': ['error', 'after'],
        'wrap-iife': 0,
        indent: ['error', 4, {
            SwitchCase: 1,
        }],
        'import/no-extraneous-dependencies': 0,

        'no-param-reassign': ['error', {
            props: false,
        }],

        'no-use-before-define': ['error', {
            functions: false,
        }],

        'no-unused-vars': ['error', {
            caughtErrors: 'none',
        }],

        'import/prefer-default-export': 'off',
        'class-methods-use-this': 'off',
    },
}, globalIgnores(['layout/vendor/*'])];

if (fs.existsSync('.eslintrc.json')) {
    configs.push(...JSON.parse(fs.readFileSync('.eslintrc.json')));
}

export default defineConfig(configs);
