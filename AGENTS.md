# AI 编程规范

本规范适用于团队的 TypeScript、JavaScript 和 Cocos Creator 3.8 项目。按任务、语言和目标平台选择相关章节。文中的相对链接以规范仓库为准，第九节仅适用于维护本仓库。

## 一、语言与基础约定

- 用简体中文沟通和编写说明，文件使用 UTF-8。代码标识符、命令、路径和错误原文保留原样。
- 开始前明确用户期望的行为、改动范围和验收方法。检查工作区状态、目标目录的约定、依赖版本、现有脚本和相关实现。
- 遵循[编码规范](docs/coding-standards.md)的条款等级。必须项在合并前修正，受协议、引擎或兼容性限制时说明原因和验证结果。建议项结合可读性和运行成本判断。
- 新项目采用[团队默认值](docs/coding-standards.md#choices)。存量项目保留已提交的配置和公共契约，将迁移与功能改动分开。

## 二、编程与实现原则

- 保持简单（KISS），只实现当前需求（YAGNI）。先检查现有配置和功能，再考虑项目组件、标准库或平台 API、已安装的依赖，最后再写新代码。
- 避免为少量逻辑增加依赖，或为假想需求预建扩展点。确需引入依赖时，说明选择依据及对构建、运行环境和性能的影响。
- 修改公共接口前，沿调用链检查导入导出、事件订阅、测试、配置和旧数据。同步更新受影响的调用方与测试，保留必要的校验、错误处理、安全和无障碍支持。

## 三、故障排查与测试驱动开发

1. **复现问题**　记录环境、最小输入、预期和实际结果。检查完整报错、堆栈和近期改动，沿数据流对照正常路径。偶发问题先收集证据，区分事实与推测。
2. **验证原因**　一次检验一个假设，选择能区分原因的最小实验。假设不成立时，清理本次无效尝试。多次失败后重新检查共享状态、耦合和原先的设计假设。
3. **防止复发**　缺陷和复杂逻辑优先采用测试驱动开发（TDD）。先写出[测试用例](docs/coding-standards.md#topic15)，确认失败原因与预期一致，再针对根因做最小修复。用同一输入验证通过后按需整理代码。
4. **控制测试条件**　固定时间、外部状态和异步任务的完成顺序。等待异步断言完成。无法自动化时，留下可重复执行的操作步骤和可观察的预期结果。

## 四、命名、职责与数据修改

- 同一概念使用一致的业务词汇。名称标明必要的单位，如 `delayMs` 和 `delaySeconds`。为有业务含义的数值命名，注释解释限制和取舍。
- 一个函数聚焦一个职责（SRP）。在输入边界尽早识别无效数据（Fail Fast），用提前返回减少嵌套。报错时保留操作上下文，无法处理的异常继续向上传递。
- 同一业务规则集中维护（DRY）。例如，领奖按钮的显示和点击处理共用同一份资格判断。两段代码只有在变化原因相同时才适合合并。
- 按需应用 SOLID，用小接口隔离易变依赖。替换实现时保留成功、缺失和失败的语义。遵循迪米特法则（LoD），优先与直接协作者交互。
- 明确副作用和数据归属。修改快照时[复制会被改动的每一层](docs/coding-standards.md#rule14)。接口约定原地修改时，说明由谁修改、会改哪些字段。

## 五、JavaScript 与 TypeScript

- 新业务脚本、类和类型用 `PascalCase`，以一个类为主的文件与类同名。变量与函数用 `camelCase`，固定业务常量建议用 `UPPER_SNAKE_CASE`。导入路径大小写与文件名一致。
- 优先用 `const`，需要重新赋值时用 `let`。使用 `===` 和 `!==`。需要保留 0、空串或 `false`，且只有 `null` 和 `undefined` 表示缺失时，用 `??` 设置默认值。
- 优先推断或声明准确类型。外部未知数据用 `unknown`，校验类型和业务范围后再收窄。清理未使用的变量，避免用 `any`、非空断言或关闭检查掩盖问题。
- 每个 Promise 都应由调用方等待、返回给上层或显式处理失败。单写 `void` 无法捕获异常。异步条件先等待结果，交给同步事件系统的回调要自行处理异步失败。
- 有顺序依赖时用 `for...of` 配合 `await`。任务相互独立且数量可控时再并发。验证重复提交、取消、拒绝和乱序返回，防止过期结果覆盖新状态。

## 六、Cocos Creator 项目

- 仅在 Creator 项目中应用 [Cocos 项目规范](docs/cocos-standards.md)。核对实际引擎版本和目标平台 API，复用游戏已有框架、组件和资源加载方式。
- 组件私有字段以单下划线开头，如 `_playerID`。私有静态只读业务常量按[第 25 条](docs/coding-standards.md#rule25)保留 `MAX_RETRY_COUNT` 这类写法。保持字段类型稳定。
- 用显式方法执行耗时计算和有副作用的操作。减少 `update` 中的重复查找、计算和临时分配，性能优化用相同设备和场景的前后数据验证。
- 按实际生命周期配对注册与解绑监听、启动与取消调度。回池时清理任务、监听和临时状态，让旧回调失效。异步回写前检查组件和节点有效性、界面启用状态及[请求序号](docs/coding-standards.md#worked)，包括失败回调。
- 复用已加载资源，只释放自己持有的引用。移动资源时同步移动 `.meta` 并保持 UUID。仅在任务需要时修改场景、预制体、`.meta` 和序列化字段。迁移后重新打开旧场景和旧预制体，验证原有绑定。
- 小游戏改动按目标平台核对 API 支持、主包和分包大小、加载顺序及内存限制。按[验证场景](docs/cocos-standards.md#verify)检查冷启动、弱网重试和加载中退出。

## 七、Git 与代码审查

- 按用户要求执行提交、推送或发布。遵循 [Git 提交规范](docs/git-standards.md)，一个提交解决一个问题。提交前用 `git diff --cached` 核对暂存内容，用 `git diff --cached --check` 检查空白错误，推送后核对远端分支和提交。
- 提交合并请求时，按[评审模板](docs/code-review.md#template)说明影响范围、兼容性、验证结果和未覆盖场景。
- 审查时先报告影响最大的发现，再按[评审规范](docs/code-review.md)区分阻塞、建议和待确认事项。写明文件位置、触发条件、实际影响和验证方法。个人偏好不阻塞合并。

## 八、安全与工作区保护

- 区分用户已有修改和本次改动。只编辑、暂存和提交任务相关内容。遇到同一文件中的其他修改，保留原有工作，按需分块暂存。
- 避免无关重构、批量格式化和改写生成代码或第三方源码。未经明确授权，不丢弃本地改动、不改写共享分支历史。
- 从日志、截图、示例、测试数据和交付说明中移除凭据、个人信息及完整生产请求。提交前排查签名文件、本机配置和构建产物。

## 九、规范仓库维护

- 保持现有条款编号和锚点可用。新增条款写清适用范围、执行等级、反例、推荐写法和自查方法，更新索引、规则计数和[变更记录](CHANGELOG.md)。
- 修改默认值时核对正文示例、[ESLint](configs/eslint.config.cjs)、[Prettier](configs/.prettierrc) 和 [README 接入步骤](README.md#setup)。保留参考来源和版本状态，区分评审稿与已发布版本。
- 修改配置模板后，用合规和违规样例验证，可在临时项目中按 README 接入。涉及类型信息时覆盖有无 `tsconfig.json` 的情况。验证 Creator 规则时核对 `useCocos` 和脚本匹配范围。格式化第二次执行应无差异。
- 文档改动检查相对链接、锚点、表格和代码围栏。发布前核对示例命令的执行目录、依赖和预期输出。

## 十、交付前自审与验证

- 逐项对照需求和最终差异，检查遗漏、边界输入、失败路径、并发顺序、兼容性和无关改动。使用方式或构建流程变化时同步更新文档。
- 根据风险运行项目已有的测试、类型检查、静态检查和构建。修复后重跑原复现步骤和相关回归用例。界面改动尽量实际操作，核对用户能够观察到的行为。
- 核对最新输出、退出码和失败项。交付时说明改动、验证结果、未验证项及剩余风险。缺少运行环境时给出自检步骤，分别记录静态检查、编辑器预览、平台工具与真机结果。

## 参考来源与版权声明

以下资料按固定提交引用。团队将相关建议译写、归纳并去重，结合现有项目补充了异步时序、资源管理、Git 协作和规范维护要求。

- [Ponytail 5.4.0](https://github.com/DietrichGebert/ponytail/blob/c01848810e995f356b91dfcf5d1d24fa8c5dda67/package.json#L1-L10) 的 [AGENTS.md](https://github.com/DietrichGebert/ponytail/blob/c01848810e995f356b91dfcf5d1d24fa8c5dda67/AGENTS.md#L3-L30) 和 [实现原则](https://github.com/DietrichGebert/ponytail/blob/c01848810e995f356b91dfcf5d1d24fa8c5dda67/skills/ponytail/SKILL.md#L13-L44) 用于第二节和第十节。
- Superpowers 7.1.0 的[系统化排查](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/systematic-debugging/SKILL.md#L48-L210)、[测试驱动开发](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/test-driven-development/SKILL.md#L47-L207)和[完成前验证](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/verification-before-completion/SKILL.md#L22-L48)用于第三节和第十节。
- [Clean Code TypeScript](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md) 和 [Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md) 用于第四节和第五节的命名、函数职责、数据修改和错误处理建议。
- [typescript-eslint 8.76.0 规则文档](https://github.com/typescript-eslint/typescript-eslint/tree/0ae54607866d6dce5a491a9b5ece09b2a90af3d1/packages/eslint-plugin/docs/rules) 用于第五节的类型检查和 Promise 处理建议。工具接入示例使用的版本见 [README](README.md#setup)。
- [Cocos Engine v3.8.9 编码风格](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L16-L246) 用于第六节的命名、字段和访问器约定。

第七节和第十节中的审查与自查建议参考 Google 的 [What to look for in a code review](https://github.com/google/eng-practices/blob/3bb3ec25b3b0199f4940b1aa75f0ac5c5753301c/review/reviewer/looking-for.md)，已译写为中文并按团队流程调整。原文采用 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 许可。

<details>
<summary>查看上述六个 MIT 项目的版权声明和许可全文</summary>

```text
MIT License

Copyright (c) 2026 DietrichGebert
Copyright (c) 2025 Jesse Vincent
Copyright (c) 2019 Labs42 <hello@labs42.io>
Copyright (c) 2012 Airbnb
Copyright (c) 2019 typescript-eslint and other contributors
Copyright (c) 2013-2016 Chukong Technologies Inc.
Copyright (c) 2017-2023 Xiamen Yaji Software Co., Ltd.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

</details>
