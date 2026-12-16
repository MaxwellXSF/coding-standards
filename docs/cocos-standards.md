# Cocos Creator 3.8 项目规范

[返回首页](../README.md) · [组件生命周期](coding-standards.md#topic16) · [数据与资源安全](coding-standards.md#topic17) · [验证场景](#verify)

适用于 Creator 3.8 系列业务项目。先确认项目实际使用的编辑器补丁版本、构建目标和已有资源加载方式。下文补充[编码规范第 46 至 51 条](coding-standards.md#topic16)的项目操作和验证方法。

## 目录与脚本

| 位置 | 团队约定 |
| --- | --- |
| `assets/` | 资源和对应的 `.meta` 一起维护。新项目可按功能组织脚本和预制体，如 `assets/scripts/reward/RewardPanel.ts`、`assets/prefabs/reward/RewardPanel.prefab`。 |
| `settings/`、`package.json`、`tsconfig.json` | 保留团队共享设置，检查引擎版本和构建选项变化。个性化调整避免混入功能提交。 |
| `library/`、`temp/`、`local/`、`profiles/`、`build/` | 按项目忽略规则处理缓存、本机配置和构建产物。需要长期维护的修复应落在源文件、配置或构建脚本中。 |

脚本和主类同名，如 `RewardPanel.ts` 与 `RewardPanel`。组件私有字段以单下划线开头，如 `private _playerID: string | null = null;`。装饰器需要运行时类，传给 `@property(Label)` 的 `Label` 要用值导入。已有组件重命名前搜索脚本、场景、预制体和按名称查找的调用方。

项目配置继承了引擎生成的文件时，首次检出后用匹配版本打开工程，确认 `tsconfig.json` 的 `extends` 指向有效文件，再执行[类型和格式检查](../README.md#setup)。相关路径见官方[项目结构](https://docs.cocos.com/creator/3.8/manual/zh/getting-started/project-structure/index.html)和 [tsconfig 说明](https://docs.cocos.com/creator/3.8/manual/zh/scripting/tsconfig.html)。

<a id="assets"></a>

## 移动资源和迁移预制体

1. **移动前**记录原资源的 UUID、使用场景和动态加载路径。保留一份旧预制体用于迁移验证。
2. **移动时**优先使用编辑器的资源管理器。检查原资源与 `.meta` 同步移动，UUID 保持稳定。复制为独立新资源时使用新标识。详见[资源标识与冲突排查](https://docs.cocos.com/creator/3.8/manual/zh/asset/meta.html)。
3. **移动后**同步修改脚本导入和字符串加载路径，核对大小写。UUID 保持不变也无法自动修正代码中的路径字符串。
4. **改字段时**区分改名和改类型。将 `title` 改名为 `titleLabel` 可按[第 49 条](coding-standards.md#rule49)使用 `formerlySerializedAs`。若类型也变了，另行转换数据或重新绑定，检查场景实例上的覆盖值。
5. **保存前后**分别打开旧预制体和引用它的场景，检查脚本、属性和按钮事件。保存并重新打开后再运行一次，核对版本控制差异中没有无关资源。

## 组件从启用到回池

| 时机 | 需要完成的操作 |
| --- | --- |
| 初始化 | 绑定稳定的组件引用。对可能被替换的子节点，在替换时更新缓存，减少 [`update` 中的重复查找](coding-standards.md#rule48)。 |
| 启用 | 在 `onEnable` 注册只在显示时有效的监听，按需启动倒计时。保留回调引用，避免每次调用 `bind` 创建新函数。 |
| 切换数据 | 新请求取得新序号。成功和失败回写前都核对组件、节点、当前启用状态和请求序号，见[完整示例](coding-standards.md#worked)。 |
| 停用或回池 | [按原参数解绑](coding-standards.md#rule46)，[取消本次调度](coding-standards.md#rule47)，使旧请求失效。回池流程若未触发 `onDisable`，在回池入口执行相同清理。 |
| 再次使用或销毁 | 复用前重置旧数据、选中状态和临时动画。销毁时释放仍归当前对象持有的引用，避免对已清理的对象重复释放。 |

## 动态资源、Bundle 和小游戏

- **引用归属**　先确认资源由面板还是已有缓存持有。面板自行长期持有时按[第 51 条](coding-standards.md#rule51)配对调用 `addRef()` 和 `decRef()`。替换图片时先取得新引用并切换显示，再释放自己持有的旧引用。过期回调若已取得引用，也要归还。详见[资源释放](https://docs.cocos.com/creator/3.8/manual/zh/asset/release-manager.html)。
- **加载顺序**　[Asset Bundle](https://docs.cocos.com/creator/3.8/manual/zh/asset/bundle.html) 加载完成后，再用包内相对路径请求所需资源。分别处理包加载失败和资源加载失败，避免失败后界面一直处于加载状态。
- **分包检查**　检查启动场景对非首屏资源的直接引用。对照目标平台的构建结果，记录主包、分包大小和共享依赖位置。平台限制以目标版本为准。弱网下验证首次加载、失败重试和加载中退出。
- **性能对比**　在同一设备、相同构建选项和相同操作路径下，对比改动前后的帧耗时、峰值内存或首屏时间。记录采样次数和缓存状态。

<a id="verify"></a>

## 可复现的验证场景

按改动选取相关场景，在[合并请求](code-review.md#template)里标明编辑器版本、构建目标及实测结果。编辑器预览、平台开发工具和真机结果分别记录。

| 改动 | 操作 | 预期 |
| --- | --- | --- |
| 监听和计时器 | 开关面板三次，再点击一次领取，关闭后观察倒计时 | 只处理一次领取，关闭后倒计时停止 |
| 请求和对象池 | 先绑定 A，再将同一节点复用给 B。让 B 先返回，随后 A 成功或失败 | 仍显示 B，旧请求不会覆盖文字或弹出错误 |
| 共享图片 | 两个面板共用一张图，关闭其中一个，再次打开 | 另一个面板持续正常显示，重复开关后引用数不持续增长 |
| 字段或路径迁移 | 加载旧场景，实例化旧预制体，再触发动态加载 | 原有绑定、事件和动态资源均可用 |
| 小游戏分包 | 清缓存冷启动，首次进入功能时断网，再恢复并重试 | 有失败反馈，恢复后可进入且只创建一个界面 |
