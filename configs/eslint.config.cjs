// 将 eslint.config.cjs 放在业务项目根目录。已存在 ESLint 配置时，合并所需规则，避免多份配置互相遮盖。
// ESLint 检查代码行为，缩进、引号、分号等排版交给 Prettier。新项目可用以下命令安装检查依赖。
// npm install -D eslint@10.16.0 @eslint/js@10.0.1 typescript-eslint@8.62.0 typescript@5.9.3 globals@16.5.0
const { existsSync } = require('node:fs');
const { join } = require('node:path');
const { defineConfig, globalIgnores } = require('eslint/config');
const js = require('@eslint/js');
const tseslint = require('typescript-eslint');
const globals = require('globals');

// 一、项目接入选项。将文件放在根目录后，按实际源码路径修改这一节。**/ 匹配任意层级的目录。

// Creator 项目改为 true，同时启用编辑器目录排除、脚本类型检查范围和私有字段命名约定。
// 默认包含 assets/scripts 和 assets/launch/scripts 等目录，避免漏掉独立的启动脚本。
const useCocos = false;
const cocosFiles = ['assets/**/*.{ts,mts,cts}'];

// 只列入 tsconfig.json 收录的源码。若 lib 是构建产物，将它从这里移除并加入 projectIgnores。
// 根目录没有 tsconfig.json 时，所有 TS 文件只执行基础规则。
const typedFiles = ['{src,lib}/**/*.{ts,mts,cts}', ...(useCocos ? cocosFiles : [])];
const syntaxOnlyFiles = [
    // 只跳过依赖类型信息的规则。例如 tsconfig 排除了测试文件时，可取消下一行的注释。
    // '**/*.test.ts',
];
const projectIgnores = [
    // 完全跳过检查。仅在确认代码由工具生成或由第三方维护后添加项目路径。
    // 'assets/scripts/auto/**',
];

// JS 默认只提供 Node 与浏览器共有的全局变量。各环境的路径尽量不重叠，不需要的环境可填 []。
// 浏览器代码可以使用 window、document 等。若代码放在 src 下，在此添加 'src/**/*.{js,mjs}'。
const browserFiles = ['web/**/*.{js,mjs}'];
// Node 的 ES 模块能使用 process，不能直接使用 CommonJS 的 require。
const nodeFiles = ['{tools,scripts}/**/*.{js,mjs}'];
// 使用 require、module.exports 或 __dirname 的旧版 .js 脚本也应在这里列出。
const commonJSFiles = ['**/*.cjs'];

// 二、团队约定。error 让检查失败，warn 默认只提示。使用 --max-warnings=0 时，警告也会阻止提交。

// 检查所有参数和 catch 变量。为保持回调签名而保留的参数可写成 _event，未使用的局部变量仍会报错。
const unused = [
    'error',
    { args: 'all', argsIgnorePattern: '^_', caughtErrors: 'all', caughtErrorsIgnorePattern: '^_' },
];
const names = [
    // 类、接口和类型别名用 RewardPanel 这样的 PascalCase，函数和类方法用 camelCase。
    { selector: 'typeLike', format: ['PascalCase'] },
    { selector: ['function', 'classMethod'], format: ['camelCase'] },
    // 允许保留协议字段 { player_id }。显式改名时仍检查本地别名，如 { player_id: playerID }。
    { selector: ['variable', 'parameter'], modifiers: ['destructured'], format: null },
    { selector: 'parameter', format: ['camelCase'], leadingUnderscore: 'allow' },
    // const 既能保存局部计算结果 retriesLeft，也能声明固定业务常量 MAX_RETRY_COUNT。
    { selector: 'variable', modifiers: ['const'], format: ['camelCase', 'UPPER_CASE'] },
    { selector: 'variable', format: ['camelCase'] },
];

// 三、基础检查。ESLint 按顺序合并匹配同一文件的配置，后面的同名规则覆盖前面的设置。
const scriptFiles = ['**/*.{js,mjs,cjs,ts,mts,cts}'];
// ESLint 要求 files 非空。过滤未启用的环境，避免传入空数组导致整份配置无法加载。
const jsEnvironments = [
    { files: browserFiles, languageOptions: { globals: globals.browser } },
    { files: nodeFiles, languageOptions: { globals: globals.nodeBuiltin } },
    { files: commonJSFiles, languageOptions: { sourceType: 'commonjs', globals: globals.node } },
].filter(({ files }) => files.length > 0);

const config = defineConfig(
    // 全局排除对所有规则生效。压缩文件和声明文件默认跳过，问题优先在源文件中处理。
    globalIgnores([
        '**/dist/',
        '**/build/',
        '**/coverage/',
        '**/*.min.{js,mjs,cjs}',
        '**/*.d.{ts,mts,cts}',
        // Creator 的资源缓存、项目本地数据、编辑器偏好和临时文件。
        ...(useCocos ? ['library/', 'local/', 'profiles/', 'temp/'] : []),
        ...projectIgnores,
    ]),
    // 推荐规则已包含 no-empty 和 no-prototype-builtins，检查空代码块和直接调用 obj.hasOwnProperty 等写法。
    { files: scriptFiles, extends: [js.configs.recommended] },
    {
        // 先声明 JS 共用的全局变量，再按路径补充各环境的 API，保留对未定义变量的检查。
        files: ['**/*.{js,mjs,cjs}'],
        languageOptions: { globals: globals['shared-node-browser'] },
        rules: { 'no-unused-vars': unused },
    },
    ...jsEnvironments,
    {
        files: ['**/*.{ts,mts,cts}'],
        // TS 推荐配置已注册解析器和插件。tsconfigRootDir 固定项目根目录，避免受命令执行目录影响。
        extends: [tseslint.configs.recommended],
        languageOptions: { parserOptions: { tsconfigRootDir: __dirname } },
        rules: {
            // 只用能识别类型引用的 TS 规则检查未使用变量，避免重复报告。
            'no-unused-vars': 'off',
            '@typescript-eslint/no-unused-vars': unused,
            // 外部值类型未知时用 unknown，校验后收窄类型。
            '@typescript-eslint/no-explicit-any': 'warn',
            // 提醒检查 player!.name 一类非空断言，避免跳过必要的判空。
            '@typescript-eslint/no-non-null-assertion': 'warn',
            // 新代码优先用 ES 模块。兼容已有 namespace 时由维护者确认是否需要保留。
            '@typescript-eslint/no-namespace': 'warn',
            // 命名问题先提示。重命名前应核对对外接口、反射用法和序列化数据。
            '@typescript-eslint/naming-convention': ['warn', ...names],
        },
    },
    // .cts 明确使用 CommonJS，允许通过 require 加载模块。
    { files: ['**/*.cts'], rules: { '@typescript-eslint/no-require-imports': 'off' } },
    {
        // 放在推荐规则之后，以便 JS 和 TS 都执行这些约定。
        files: scriptFiles,
        rules: {
            // if、else 和循环体都要加花括号，只有一条语句也一样。
            curly: ['error', 'all'],
            // 只用 === 和 !==，与 null 比较时也要显式区分 undefined。
            eqeqeq: ['error', 'always'],
            // 使用块级作用域。无需重新赋值时优先声明为 const。
            'no-var': 'error',
            'prefer-const': 'error',
            // 每条声明只定义一个变量，方便单独修改或移动。
            'one-var': ['error', 'never'],
            // 检查 map、filter、reduce 等需要返回值的回调是否漏写 return。
            'array-callback-return': 'error',
            // 找出 return、throw、break 或 continue 之后无法执行的语句。
            'no-unreachable': 'error',
            // 在没有类型信息的文件中拦截 throw '失败' 等写法，改用 throw new Error('失败')。
            'no-throw-literal': 'error',
        },
    }
);

// 四、需要类型信息的 TS 规则。projectService 为每个文件查找所属的 TS 项目。
// 若出现文件未被项目收录的解析错误，先核对 tsconfig 的 include 和 exclude，再调整上面的匹配范围。
if (typedFiles.length > 0 && existsSync(join(__dirname, 'tsconfig.json'))) {
    config.push({
        files: typedFiles,
        // 此处仅跳过依赖类型的规则，保留上面的基础规则。
        ignores: syntaxOnlyFiles,
        languageOptions: { parserOptions: { projectService: true } },
        rules: {
            // 用类型规则替代语法规则，连变量中保存的字符串也能识别，避免重复报告。
            'no-throw-literal': 'off',
            '@typescript-eslint/only-throw-error': 'error',
            // 第 36 条要求等待、返回或处理 Promise 的失败。单写 void save() 仍会报错。
            '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: false }],
            // 检查把 Promise 当作布尔条件，或把异步函数传给要求返回 void 的回调等误用。
            '@typescript-eslint/no-misused-promises': 'error',
        },
    });
}

// 五、Cocos 私有字段。只在 cocosFiles 内追加命名约定，无需类型信息。
if (useCocos && cocosFiles.length > 0) {
    config.push({
        files: cocosFiles,
        rules: {
            '@typescript-eslint/naming-convention': [
                'warn',
                // 同一条规则的选项会整体替换，因此在此保留通用命名约定。
                ...names,
                // 允许私有静态只读常量沿用 MAX_RETRY_COUNT，其他私有字段仍要求 _ 前缀。
                {
                    selector: 'classProperty',
                    modifiers: ['private', 'static', 'readonly'],
                    filter: { regex: '^[A-Z][A-Z0-9_]*$', match: true },
                    format: ['UPPER_CASE'],
                },
                // 常规私有字段写作 _playerID。改动已绑定的字段前先确认场景和预制体的迁移方案。
                {
                    selector: 'classProperty',
                    modifiers: ['private'],
                    format: ['camelCase'],
                    leadingUnderscore: 'require',
                },
            ],
        },
    });
}

module.exports = config;
