# 公司统一编码规范

**[阅读完整规范](docs/coding-standards.md)**　当前为内部评审稿 v1.0。

本仓库集中维护 TypeScript、JavaScript 和 Cocos Creator 3.8 的编码约定。业务项目在各自的 README 中链接到这里。

## 按任务查阅

| 正在做什么 | 推荐入口 |
| --- | --- |
| 新建项目或接手旧项目 | [团队默认值与原文差异](docs/coding-standards.md#choices) |
| 编写或审查业务代码 | [通用规则，第 01 至 45 条](docs/coding-standards.md#topic01) |
| 处理 Cocos 事件和计时器 | [组件生命周期，第 46 至 48 条](docs/coding-standards.md#topic16) |
| 修改预制体、异步界面或共享资源 | [数据与资源安全，第 49 至 51 条](docs/coding-standards.md#topic17) |
| 排查请求乱序导致的界面错误 | [面板异步刷新示例](docs/coding-standards.md#worked) |
| 准备提交合并请求 | [格式化建议和合并前检查](docs/coding-standards.md#merge) |

## 在业务项目中引用

打开上方的完整规范，复制文件的网页地址，替换下方示例中的地址，再把这行加入业务项目的 `README.md`。

```markdown
[公司统一编码规范](https://github.com/ORG/coding-standards/blob/main/docs/coding-standards.md)
```

希望始终查看最新内容时，复制默认分支上的文件地址。需要固定版本时，切换到已发布的标签再复制地址。访问私有规范仓库需要单独的读取权限。

## 参与评审

在代码评审中引用条款编号，并写明触发条件、实际影响和建议改法。例如，第 09 条的评审意见可以这样写。

> 当音量为 0 时，`||` 会把静音改成默认音量。请改用 `??`，并补充传入 0 仍保持静音的测试。

修改规范时，在本仓库新建分支，更新 [规范正文](docs/coding-standards.md)，通过 PR 或 MR 说明改动原因、受影响的项目和验证方式。新增条款请附反例与推荐写法。建议评审通过后再更新正文的版本状态并创建发布标签。
