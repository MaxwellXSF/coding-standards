# 公司统一编码规范

**内部评审稿 v1.0**　[编码规范 · 51 条](docs/coding-standards.md)　[变更记录](CHANGELOG.md)

本仓库集中维护 TypeScript、JavaScript 和 Cocos Creator 3.8 的开发约定。新项目采用[17 项团队编码标准](docs/coding-standards.md#choices)。存量项目沿用已提交的工具配置和公共接口，迁移时单独评审，避免把全库格式化混入功能提交。

## 按任务查阅

| 正在做什么 | 推荐入口 |
| --- | --- |
| 新建项目或接手旧项目 | [17 项编码标准速查](docs/coding-standards.md#choices) · [附录 · 8 组写法对照](docs/coding-standards.md#comparisons) |
| 编写或审查业务代码 | [通用规则，第 01 至 45 条](docs/coding-standards.md#topic01) |
| 设置 ESLint 和 Prettier | [接入步骤和检查命令](#setup) |
| 修改 Cocos 组件、预制体或资源包 | [Cocos 项目规范](docs/cocos-standards.md) · [组件生命周期](docs/coding-standards.md#topic16) · [数据与资源安全](docs/coding-standards.md#topic17) |
| 排查请求乱序导致的界面错误 | [面板异步刷新示例](docs/coding-standards.md#worked) |
| 建分支、写提交说明 | [Git 提交规范与示例](docs/git-standards.md) |
| 提交或审查合并请求 | [PR 模板、检查清单和评审意见示例](docs/code-review.md) |
| 使用 AI 编写或审查代码 | [AI 编程规范](AGENTS.md) |

<a id="setup"></a>

## 在业务项目中接入检查工具

1. 将 [eslint.config.js](configs/eslint.config.js) 和 [.prettierrc](configs/.prettierrc) 复制到业务项目根目录。已有配置时按需合并。ESLint 模板使用 CommonJS，若 `package.json` 声明了 `"type": "module"`，请将副本命名为 `eslint.config.cjs`。详见 [ESLint 配置文件](https://eslint.org/docs/latest/use/configure/configuration-files)。
2. 在业务项目中安装开发依赖。下面是用 Node.js 24 验证过的一组版本。若项目已有兼容的 TypeScript，请从命令中去掉 `typescript@5.9.3`，保留项目锁定的版本。

   ```sh
   npm install --save-dev eslint@10.16.0 typescript-eslint@8.62.0 typescript@5.9.3 prettier@3.9.1
   ```

3. 先在一组自有脚本上试跑。下例使用 Cocos 的 `assets/scripts`，其他项目替换为实际源码目录。最后一条仅用于有 `tsconfig.json` 的 TS 项目。

   ```sh
   npx eslint assets/scripts
   npx prettier --check "assets/scripts/**/*.{js,mjs,cjs,ts,mts,cts}"
   npx tsc --noEmit -p tsconfig.json
   ```

Prettier 负责排版，确认范围后可将 `--check` 换成 `--write`。ESLint 模板的忽略列表只对 ESLint 生效。请避开第三方脚本、生成代码和 Creator 资源文件。

ESLint 默认检查 JS 和 TS 的花括号、变量声明、严格相等与数组回调等规则。配置旁有 `tsconfig.json` 时，模板还会对 TS 启用[基于类型的检查](https://typescript-eslint.io/getting-started/typed-linting/)，包括未处理的 Promise 和异步条件误用。若文件不属于 TS 项目，检查 `include`、`exclude` 和命令指定的目录。Creator 项目还需确认引擎生成的基础配置已就绪。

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
