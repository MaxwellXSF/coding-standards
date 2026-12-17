# 公司统一编码规范

**内部评审稿 v1.0**　[编码规范 · 51 条](docs/coding-standards.md)　[变更记录](CHANGELOG.md)

本仓库集中维护 TypeScript、JavaScript 和 Cocos Creator 3.8 的开发约定。新项目采用[17 项团队编码标准](docs/coding-standards.md#choices)。存量项目沿用已提交的工具配置和公共接口，迁移时单独评审，避免把全库格式化混入功能提交。

## 按任务查阅

| 正在做什么 | 推荐入口 |
| --- | --- |
| 新建项目或接手旧项目 | [17 项编码标准速查](docs/coding-standards.md#choices) · [附录 · 8 组写法对照](docs/coding-standards.md#comparisons) |
| 编写或审查业务代码 | [通用规则，第 01 至 45 条](docs/coding-standards.md#topic01) |
| 设置 ESLint 和 Prettier | [接入步骤和检查命令](#setup) · [ESLint 规则注释](configs/eslint.config.cjs) · [Prettier 选项说明](docs/coding-standards.md#prettier-options) |
| 修改 Cocos 组件、预制体或资源包 | [Cocos 项目规范](docs/cocos-standards.md) · [组件生命周期](docs/coding-standards.md#topic16) · [数据与资源安全](docs/coding-standards.md#topic17) |
| 排查请求乱序导致的界面错误 | [面板异步刷新示例](docs/coding-standards.md#worked) |
| 建分支、写提交说明 | [Git 提交规范与示例](docs/git-standards.md) |
| 提交或审查合并请求 | [PR 模板、检查清单和评审意见示例](docs/code-review.md) |
| 使用 AI 编写或审查代码 | [AI 编程规范](AGENTS.md) |

<a id="setup"></a>

## 在业务项目中接入检查工具

### 1. 复制模板并安装依赖

将 [eslint.config.cjs](configs/eslint.config.cjs) 和 [.prettierrc](configs/.prettierrc) 复制到业务项目根目录。`.cjs` 可直接用于 CommonJS 项目和声明了 `"type": "module"` 的项目。目录里已有 `eslint.config.js` 或 `eslint.config.mjs` 时，按需合并到现有配置，多份[配置文件](https://eslint.org/docs/latest/use/configure/configuration-files)不会自动合并。

在业务项目根目录安装开发依赖。以下组合已用 Node.js 24 验证。存量项目可保留兼容版本，使用同一主版本的 `eslint` 和 `@eslint/js`。从旧模板迁移时注意补齐 `@eslint/js` 和 `globals` 两个直接依赖。

```sh
npm install --save-dev eslint@10.16.0 @eslint/js@10.0.1 typescript-eslint@8.62.0 typescript@5.9.3 globals@16.5.0 prettier@3.9.1
```

### 2. 调整 ESLint 模板顶部的选项

| 选项 | 默认行为与调整方法 |
| --- | --- |
| `useCocos`、`cocosFiles` | 默认关闭。Creator 项目把 `useCocos` 改为 `true`，覆盖 `assets/` 下的 TS 脚本，包括独立的启动目录。首次检出后确认[引擎生成的 TS 配置](docs/cocos-standards.md)已就绪。 |
| `typedFiles` | 配置旁有 `tsconfig.json` 时，对 `src/`、`lib/` 及已启用的 Cocos 脚本执行[依赖类型信息的检查](https://typescript-eslint.io/getting-started/typed-linting/)。其他脚本仍有基础检查。 |
| `syntaxOnlyFiles` | 跳过类型规则，保留基础检查。若 `tsconfig.json` 未收录测试文件，可填 `['**/*.test.ts']`。模板不会自动同步 TS 的 `exclude`。 |
| `projectIgnores` | 完全跳过 ESLint 检查。确认目录由工具生成后，可填 `['assets/scripts/auto/**']`。若 `lib/` 是构建产物，也应在此排除。 |
| `browserFiles`、`nodeFiles`、`commonJSFiles` | JS 浏览器脚本默认在 `web/`，Node 的 ES 模块在 `tools/` 和 `scripts/`，CommonJS 匹配 `*.cjs`。按运行环境调整路径，旧式 `.js` 脚本用到 `require` 时加入 `commonJSFiles`。 |

### 3. 先检查一组自有脚本

在业务项目根目录执行以下命令。普通项目以 `src/` 为例，Creator 项目可分别检查 `assets/scripts/` 和 `assets/launch/scripts/`。只在有 `tsconfig.json` 的 TS 项目中执行最后一条。

```sh
npx eslint src
npx prettier --check "src/**/*.{js,mjs,cjs,ts,mts,cts}"
npx tsc --noEmit -p tsconfig.json
```

若出现文件未被 TS 项目收录的解析错误，先核对 [TS 项目的覆盖范围](https://typescript-eslint.io/troubleshooting/typed-linting/)和 `typedFiles`。可以用 `npx eslint --print-config src/RewardPanel.ts` 查看实际生效的规则，将路径替换为自己的文件。

未使用的变量默认报错。已有提交钩子使用 `--max-warnings=0` 时，警告也会影响提交。迁移前先查看检查结果，再按项目情况分批启用规则。ESLint 的忽略列表只对 ESLint 生效。使用 Prettier 的 `--write` 前另行排除第三方脚本、生成代码和 Creator 资源文件。

共享数据、资源所有权和请求先后顺序仍需按[合并前清单](docs/coding-standards.md#merge)人工核对。

## 在业务项目中引用

将下面一行加入业务项目的 `README.md`，即可从仓库首页查阅各项规范。

```markdown
[公司统一编码规范](https://github.com/MaxwellXSF/coding-standards)
```

希望始终查看最新内容时，复制默认分支上的文件地址。需要固定版本时，切换到已发布的标签再复制地址。访问私有规范仓库需要单独的读取权限。

## 参与评审

在代码评审中引用条款编号，并写明触发条件、实际影响和建议改法。例如，第 09 条的评审意见可以这样写。

> 当音量为 0 时，`||` 会把静音改成默认音量。请改用 `??`，并补充传入 0 仍保持静音的测试。

修改规范时，在本仓库新建分支，更新相关文档和[变更记录](CHANGELOG.md)，通过 [PR 或 MR](docs/code-review.md#template) 说明改动原因、受影响的项目和验证方式。新增条款请附反例与推荐写法。建议评审通过后再更新版本状态并创建发布标签。
