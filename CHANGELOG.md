# 变更记录

[返回首页](README.md) · [编码规范](docs/coding-standards.md)

记录会影响业务项目接入、代码写法和评审判断的变动。评审中的内容归入未发布部分，正式发布后记录版本、日期和迁移要求。

## 未发布 · v1.0 内部评审稿 · 2026-12-16

### 编码约定

- [TypeScript 与 JavaScript 统一编码规范](docs/coding-standards.md)包含 51 条规则，其中 28 条必须执行、23 条建议采用。第 46 至 51 条适用于 Cocos Creator 3.8。
- [17 项团队编码标准](docs/coding-standards.md#choices)采用四空格缩进、单引号、语句分号。新业务脚本与类采用 `PascalCase`，如 `RewardPanel.ts` 和 `RewardPanel`。Cocos 组件私有字段以单下划线开头。
- 明确[遍历方式](docs/coding-standards.md#topic06)、[函数写法](docs/coding-standards.md#rule19)、[访问器](docs/coding-standards.md#rule27)、单行分支与尾逗号的约定。优先使用 ES 模块，命名空间用 `PascalCase`。普通多行注释用 `/* ... */`，API 文档用 `/** ... */`。三份原文的 [8 组写法对照](docs/coding-standards.md#comparisons)集中在附录。

### 开发与评审

- 增加 [Git 提交规范](docs/git-standards.md)和[代码审查规范](docs/code-review.md)，提供提交示例、合并请求模板及评审意见分级。
- 增加 [Cocos 项目规范](docs/cocos-standards.md)，补充资源移动、旧预制体迁移、节点复用、分包加载与真机验证场景。
- 增加 [AI 编程规范](AGENTS.md)，说明工作区保护、代码修改、规范维护和验证要求。
- 2026-12-17 扩充 [AI 编程规范](AGENTS.md)，将实现原则、故障排查与测试驱动开发、异步安全、Cocos 资源管理和交付检查整合为十节，补充参考来源和版权声明。

### 工具接入

提供 [ESLint](configs/eslint.config.cjs) 和 [Prettier](configs/.prettierrc) 模板。新项目按 [README](README.md#setup) 试跑。已有项目保留现行配置，无需批量重命名脚本或重新格式化。

2026-12-17 更新了 [Prettier 模板](configs/.prettierrc)，将目标行宽从 100 调整为 120 个字符，并显式设置 `bracketSpacing: true`，保留对象花括号内侧的空格。编码规范中补充了 [9 个 Prettier 选项的说明](docs/coding-standards.md#prettier-options)。

2026-12-17 将 ESLint 通用模板从 `eslint.config.js` 改为 [eslint.config.cjs](configs/eslint.config.cjs)，补充中文注释和[项目接入选项](README.md#setup)。迁移时需补齐 `@eslint/js` 和 `globals`，核对 JS 运行环境与 TS 项目范围。未使用变量从警告调整为错误。Creator 项目需显式开启 `useCocos`，并按项目排除生成代码。
