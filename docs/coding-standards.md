<a id="overview"></a>

# TypeScript 与 JavaScript 统一编码规范

**内部评审稿 v1.0**　2026-12-16　共 51 条规则，28 条必须执行，23 条建议采用。

适用于公司新增和修改的 TypeScript、JavaScript 业务代码。第 01 至 45 条为通用规则，其中类型语法仅用于 TS。第 46 至 51 条用于 Cocos Creator 3.8 项目。

新项目采用本稿默认值。存量项目沿用已提交的格式配置与公共契约，迁移单独提交。生成代码和第三方源码不做批量改写。

| 等级 | 执行方式 |
| --- | --- |
| 必须 | 合并前修正违规项。受协议、引擎或兼容性限制时，说明原因和验证结果。 |
| 建议 | 默认采用。根据可读性、运行成本或现有接口作判断，评审时说明实际影响。 |

## 按主题查找规则

| 条款 | 主题 | 常见问题 |
| --- | --- | --- |
| 01–03 | [命名与业务词汇](#topic01) | 文件、类型、单位、常量 |
| 04–06 | [排版与字符串](#topic02) | 缩进、分号、引号、换行 |
| 07–09 | [变量、比较与默认值](#topic03) | 作用域、严格相等、合法零值 |
| 10–12 | [TypeScript 类型与边界](#topic04) | 外部输入、状态建模、空值 |
| 13–15 | [对象、字典与共享数据](#topic05) | 属性、浅拷贝、动态键 |
| 16–18 | [数组与遍历](#topic06) | 映射、短路、空数组 |
| 19–21 | [函数与参数](#topic07) | 声明、选项对象、单一职责 |
| 22–24 | [分支与业务规则](#topic08) | 提前返回、复用、穷尽检查 |
| 25–27 | [类、字段与访问器](#topic09) | 可见性、初始化、读写成本 |
| 28–30 | [接口与依赖设计](#topic10) | 组合、接口隔离、替换契约 |
| 31–33 | [模块、导入与事件](#topic11) | 具名导出、类型依赖、事件载荷 |
| 34–36 | [错误与异步责任](#topic12) | 抛出错误、恢复策略、任务归属 |
| 37–39 | [异步顺序与并发](#topic13) | 条件判断、串行、并发 |
| 40–42 | [注释与公共文档](#topic14) | 设计理由、接口契约、待办事项 |
| 43–45 | [测试与回归](#topic15) | 边界、可重复性、异步失败 |
| 46–48 | [Cocos 组件生命周期](#topic16) | 事件解绑、计时器、每帧更新 |
| 49–51 | [Cocos 数据与资源安全](#topic17) | 旧预制体、过期请求、资源引用 |

[17 项团队编码标准](#choices)　[综合示例](#worked)　[项目接入与合并检查](#merge)　[附录 · 8 组写法对照](#comparisons)

正反例均为独立片段，省略上下文已有的类型、导入和业务函数。反例可能包含故意保留的错误。

<a id="choices"></a>

## 团队编码标准速查（17 项）

新项目采用下表的默认写法。点击项目名称可查看对应条款的执行等级、示例和例外情况。

| 项目 | 统一标准 |
| --- | --- |
| [缩进](#rule4) | 4 个空格 |
| [文件名](#rule1) | `PascalCase`，如 `RewardPanel.ts` |
| [类名](#rule1) | `PascalCase`，如 `RewardPanel` |
| [变量、函数](#rule1) | `camelCase`，如 `playerID`、`loadData` |
| [Cocos 私有字段](#rule25) | 单下划线前缀，如 `_playerID` |
| [业务常量](#rule3) | `UPPER_SNAKE_CASE`，如 `MAX_RETRY_COUNT` |
| [字符串](#rule6) | 普通字符串用单引号，插值用模板字符串 |
| [注释语言](#rule40) | 内部项目允许中文 |
| [模块导出](#rule31) | 优先具名导出 |
| [函数定义](#rule19) | 独立逻辑用函数声明，短回调用箭头函数 |
| [访问器](#rule27) | 直接值用字段，轻量且无副作用的派生值可用 `getter`，耗时或有副作用的操作用方法 |
| [遍历方式](#topic06) | 转换和查找用数组方法，逐项处理用 `for...of`，串行异步任务配合 `await`，需要索引时用普通 `for` |
| [函数排版](#rule19) | 函数名后不留空格，单参数箭头函数也加圆括号，如 `function load()`、`(x) => x.id` |
| [单行分支](#rule4) | 即使只有一条语句也必须加花括号 |
| [尾逗号](#rule6) | 多行对象和数组保留尾逗号，函数定义和调用的参数列表省略尾逗号 |
| [TypeScript 命名空间](#rule31) | 优先使用 ES 模块。需要 `namespace` 时用 `PascalCase`，如 `RewardSystem` |
| [多行注释](#rule40) | 普通多行注释用 `/* ... */`，API 文档用 `/** ... */` |

[查看附录中的参考版本与 8 组写法对照](#comparisons)

<a id="topic01"></a>

## 第 01 章　命名与业务词汇

**依据**　[Cocos 标识符](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L14-L61)　[Cocos 常量与文件](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L134-L191)　[Airbnb 命名](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L3338-L3576)　[Clean Code 变量](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L51-L166)

<a id="rule1"></a>

### 01　让文件名和标识符体现各自的用途〔必须〕

新建业务脚本的文件名（不含扩展名）、类名和类型名用 `PascalCase`。以一个类为主的文件与类同名，导入路径的大小写与文件名一致。变量和函数用 `camelCase`，缩写在开头写作 `id`，在后面写作 `playerID`。Cocos 私有字段和业务常量分别见[第 25 条](#rule25)和[第 03 条](#rule3)。

**反例**

```ts
// rewardPanel.ts
export class reward_panel {}
const playerId = row.player_id;
```

**推荐**

```ts
// RewardPanel.ts
export class RewardPanel {}
const playerID = row.player_id;
```

<a id="rule2"></a>

### 02　同一概念用同一个词，数值写清单位〔建议〕

同指玩家时，统一用 `player`，避免与 `user` 混用。布尔值用 `is`、`has` 或 `can` 开头。变量名标明秒或毫秒，便于在调用计时器前发现数量级错误。

**反例**

```ts
const ok = user.level >= minLevel;
const delay = seconds * 1000;
```

**推荐**

```ts
const canClaim = player.level >= minLevel;
const delayMs = delaySeconds * 1000;
```

<a id="rule3"></a>

### 03　把稳定的业务常量和本次计算结果分开〔建议〕

固定的业务常量用 `UPPER_SNAKE_CASE`。局部计算结果仍用 `camelCase`。给重试上限命名后，调整上限时就能直接找到定义。

**反例**

```ts
const LEFT = 3 - retryCount;
```

**推荐**

```ts
export const MAX_RETRY_COUNT = 3;
const retriesLeft = MAX_RETRY_COUNT - retryCount;
```

**自查**　搜索 `playerID` 能否找到同一概念的所有用法？协议字段保留原名，在边界做一次映射。

[返回索引](#overview)

<a id="topic02"></a>

## 第 02 章　排版与字符串

**依据**　[Cocos 排版](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L248-L435)　[Airbnb 字符串](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L578-L642)　[Airbnb 空格](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L2562-L3061)　[Airbnb 逗号与分号](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L3062-L3246)

<a id="rule4"></a>

### 04　用四个空格缩进，控制语句写完整花括号〔必须〕

每级缩进用 4 个空格。左花括号跟在同一行，控制语句的关键字与左括号之间留一个空格，运算符两侧留空格。即使分支只有一条语句也必须加花括号，避免后来追加的语句跑到条件外。

**反例**

```ts
if(count>0)
  show(count);
```

**推荐**

```ts
if (count > 0) {
    show(count);
}
```

<a id="rule5"></a>

### 05　语句末尾加分号，返回值与 return 同行起写〔必须〕

换行会让 `return` 提前结束，后面的表达式可能完全不执行。返回多行表达式时，把左括号放在 `return` 所在行。函数声明的右花括号后无需再加分号。

**反例**

```ts
function total() {
    return
        price * count;
}
```

**推荐**

```ts
function total() {
    return price * count;
}
```

<a id="rule6"></a>

### 06　普通字符串用单引号，插值用模板字符串〔建议〕

模板字符串能看清最终文案和变量的边界。多行对象与数组保留尾逗号，增删末项时少改一行。函数定义和调用的参数列表省略尾逗号，与 [Prettier 的 `es5` 选项](https://prettier.io/docs/options#trailing-commas)一致。去掉行尾空格，文件末尾保留一个换行。

**反例**

```ts
const row = { title: "第 " + stage + " 关", score: score };
```

**推荐**

```ts
const row = {
    title: `第 ${stage} 关`,
    score,
};
```

**自查**　连续格式化两次，第二次应无差异。建议每行以 120 个字符为目标，长网址可保留完整。

[返回索引](#overview)

<a id="topic03"></a>

## 第 03 章　变量、比较与默认值

**依据**　[Airbnb 变量](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L109-L163)　[Airbnb 比较](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L2022-L2079)　[Cocos 严格相等](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L246)　[Airbnb 空值合并](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L2206-L2233)　[Clean Code 默认参数](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L223-L245)

<a id="rule7"></a>

### 07　优先用 const，确需重新赋值才用 let〔必须〕

每个变量独立声明并靠近使用处。块级作用域能限制临时变量的可见范围。`const` 只约束绑定，仍可修改对象内容，涉及共享数据时按第 14 条处理。

**反例**

```ts
var price = item.price, total = price;
if (isVIP) total -= discount;
```

**推荐**

```ts
const price = item.price;
let total = price;

if (isVIP) {
    total -= discount;
}
```

<a id="rule8"></a>

### 08　用严格相等比较，显式区分零和缺失〔必须〕

统一用 `===` 和 `!==`。宽松比较会把空字符串当成数字 0，而 !`stock` 会把库存为 0 误判为缺失。本例用 `undefined` 表示尚未加载，0 表示售罄。

**反例**

```ts
const soldOut = stock == 0;
const missing = !stock;
```

**推荐**

```ts
const soldOut = stock === 0;
const missing = stock === undefined;
```

<a id="rule9"></a>

### 09　允许零值或空串时，用空值合并设置默认值〔必须〕

本例把 `null` 和 `undefined` 视为未配置。逻辑或还会替换 0、空串和 `false`，可能让静音失效。函数参数默认值仅在省略实参或传入 `undefined` 时生效。

**反例**

```ts
const volume = settings.volume || 0.8;
```

**推荐**

```ts
const volume = settings.volume ?? 0.8;
```

**自查**　给音量分别传入 0、`undefined` 和 `null`。若默认音量是 0.8，结果应依次为 0、0.8、0.8。

[返回索引](#overview)

<a id="topic04"></a>

## 第 04 章　TypeScript 类型与边界

**依据**　[Clean Code 类型与接口](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L1271-L1426)　[TypeScript 类型收窄](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)　[TypeScript 常用类型](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)

<a id="rule10"></a>

### 10　把未验证的数据当作 unknown〔必须〕

网络、存档和配置可能与声明不符。先校验运行时类型与业务范围，再交给内部函数。直接断言为 `number` 不会转换字符串，也无法拒绝负数。

**反例**

```ts
const count = payload as number;
```

**推荐**

```ts
function readCount(value: unknown): number {
    if (typeof value !== 'number') {
        throw new TypeError('数量必须是数字');
    }
    if (!Number.isSafeInteger(value) || value < 0) {
        throw new Error('数量必须是非负安全整数');
    }

    return value;
}
```

<a id="rule11"></a>

### 11　用联合类型表达互斥状态〔建议〕

用 `type` 描述联合，用 `interface` 描述稳定的对象契约。多个可选字段允许“已成功却无数据”之类的组合。按状态区分后，编译器能推断哪些字段可用。

**反例**

```ts
type Result = { ok: boolean; coins?: number; error?: Error };
```

**推荐**

```ts
type Result =
    | { ok: true; coins: number }
    | { ok: false; error: Error };
```

<a id="rule12"></a>

### 12　让空值分支反映业务约定〔必须〕

可选的昵称允许展示占位符。结算所需的玩家记录缺失时应停止结算并报告原因。非空断言会隐藏编译提示，运行时仍可能访问空对象。

**反例**

```ts
const name = player!.name;
```

**推荐**

```ts
const name = player?.name ?? '游客';
```

**自查**　把字符串 "2"、负数、小数和空对象送到数量解析入口。约定只接受非负安全整数时，它们都应失败。

[返回索引](#overview)

<a id="topic05"></a>

## 第 05 章　对象、字典与共享数据

**依据**　[Airbnb 对象](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L164-L343)　[Airbnb 解构](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L509-L577)　[Cocos 字典](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L233-L244)　[Clean Code 副作用](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L710-L785)

<a id="rule13"></a>

### 13　用对象字面量组织字段，按需解构〔建议〕

读取多个已知字段时用解构，同名字段可简写。固定属性用点号，动态键用方括号。选择语言时，写成字符串会一直读取名为 `locale` 的字段，切换语言也不会变。

**反例**

```ts
const row = { id: item.id, count: item.count };
const label = labels['locale'];
```

**推荐**

```ts
const { id, count } = item;
const row = { id, count };
const label = labels[locale];
```

<a id="rule14"></a>

### 14　修改快照时复制会被改动的每一层〔必须〕

对象展开只做浅拷贝。两个快照仍可能指向同一份设置，导致取消操作也改动了旧档案。明确约定原地修改的接口应在名称或文档中说明所有权。

**反例**

```ts
const draft = { ...profile };
draft.audio.volume = 0;
```

**推荐**

```ts
const draft = {
    ...profile,
    audio: { ...profile.audio, volume: 0 },
};
```

<a id="rule15"></a>

### 15　字典查询只认自身的键〔必须〕

普通对象会继承 `toString` 等属性。频繁增删的字符串字典可用无原型对象，使用前区分缺失值和 0。读取外部对象时，用下例的静态调用避开被覆盖的同名方法。

**反例**

```ts
const scores: Record<string, number> = {};
const exists = key in scores;
```

**推荐**

```ts
const scores: Record<string, number | undefined> =
    Object.create(null);
const exists = Object.prototype.hasOwnProperty.call(scores, key);
```

**自查**　对同一份档案生成新快照，断言旧快照的音量没变。再用键名 `toString` 检查字典里的实际成员。

[返回索引](#overview)

<a id="topic06"></a>

## 第 06 章　数组与遍历

**依据**　[Airbnb 数组](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L344-L508)　[Airbnb 遍历](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L1479-L1530)　[Clean Code 函数式处理](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L820-L874)　[Clean Code 迭代器](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L1079-L1161)　[MDN reduce](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce)

按需要的结果选择遍历方式。

| 目标 | 推荐写法 | 示例 |
| --- | --- | --- |
| 转换每一项 | `map` | `rewards.map((item) => item.id)` |
| 查找首个匹配项 | `find` | `rewards.find((item) => item.ready)` |
| 判断是否存在匹配项 | `some` | `rewards.some((item) => item.ready)` |
| 筛选全部匹配项 | `filter` | `rewards.filter((item) => item.ready)` |
| 按顺序逐项处理 | `for...of` | 依次刷新奖励列表中的每一行 |
| 逐项等待异步结果 | `for...of` 配合 `await` | [每一步完成后再执行下一步](#rule38) |
| 需要索引，或优化高频循环 | 普通 `for` | 按下标更新对象，在[目标设备上测量](#rule48)优化效果 |

<a id="rule16"></a>

### 16　映射时返回结果，执行动作时明确意图〔必须〕

`map` 的回调必须产生新元素。花括号里漏写 `return` 会得到整列 `undefined`。

**反例**

```ts
const ids = items.map((item) => {
    item.id;
});
```

**推荐**

```ts
const ids = items.map((item) => item.id);
```

如果只需逐行刷新界面，用 `for...of` 直接遍历，省去中间数组。

```ts
for (const item of items) {
    refreshRow(item.id);
}
```

需要用下标对应两组数据时，用普通 `for`。下例假设每个物品都有对应的展示行。

```ts
for (let i = 0; i < items.length; i++) {
    rows[i].show(items[i]);
}
```

<a id="rule17"></a>

### 17　只想知道是否存在时，用 some〔建议〕

只判断有没有可领的奖励时，`some` 命中即可停止。需要首个对象时用 `find`，并处理找不到的情况。确实需要全部结果时再用 `filter`。

**反例**

```ts
const hasReward = rewards.filter((r) => r.ready).length > 0;
```

**推荐**

```ts
const hasReward = rewards.some((reward) => reward.ready);
```

<a id="rule18"></a>

### 18　为可能为空的聚合定义结果〔必须〕

本例约定空背包总价值为 0。没有初始值的 `reduce` 在空数组上会抛错。如果业务不接受空列表，先报错更容易定位上游问题。

**反例**

```ts
const total = prices.reduce((sum, price) => sum + price);
```

**推荐**

```ts
const total = prices.reduce((sum, price) => sum + price, 0);
```

**自查**　用空数组、只含一个元素的数组和首项就命中的数组跑一遍，检查返回值及回调次数。

[返回索引](#overview)

<a id="topic07"></a>

## 第 07 章　函数与参数

**依据**　[Cocos 函数](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L436-L499)　[Airbnb 函数表达式](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L661-L686)　[Airbnb 箭头函数](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L943-L1068)　[Clean Code 职责](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L301-L495)　[Clean Code 标志参数](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L679-L709)

<a id="rule19"></a>

### 19　独立逻辑用函数声明，短回调用箭头函数〔建议〕

给可复用的计算取名，便于搜索和单测。函数声明和调用时，函数名与左括号之间不留空格。箭头函数即使只有一个参数也保留圆括号。箭头函数沿用外层 `this`，需要由调用者决定 `this` 的方法用普通方法语法。

**反例**

```ts
const f = function (n: number) {
    return Math.max(0, n);
};
```

**推荐**

```ts
function clampScore(score: number): number {
    return Math.max(0, score);
}

const scores = rows.map((row) => clampScore(row.score));
```

<a id="rule20"></a>

### 20　用命名选项消除调用点的猜测〔建议〕

多个同类型参数容易传反。相关配置可合并成对象，行为完全不同的模式可拆成两个函数。坐标等含义固定的参数可以保留原顺序。

**反例**

```ts
openReward(42, true, false);
```

**推荐**

```ts
openReward(42, { animate: true, playSound: false });
```

<a id="rule21"></a>

### 21　把计算与写入分开〔建议〕

查询价格可能被预览界面反复调用。如果计算还会扣款，查看价格就会改变余额。保留一个纯计算函数，把扣款放到确认流程，便于独立测试。

**反例**

```ts
function quote(price: number, count: number) {
    wallet.debit(price * count);
    return price * count;
}
```

**推荐**

```ts
function quote(price: number, count: number) {
    return price * count;
}

wallet.debit(quote(price, count));
```

**自查**　遮住函数实现，只看调用点。能否说清参数含义、返回值，以及这次调用会不会发请求或写入数据？

[返回索引](#overview)

<a id="topic08"></a>

## 第 08 章　分支与业务规则

**依据**　[Clean Code 去重](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L496-L605)　[Clean Code 条件](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L875-L926)　[Airbnb 分支](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L2234-L2349)　[TS Record](https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type)

<a id="rule22"></a>

### 22　先处理退出条件，再写正常流程〔建议〕

提前处理未登录或无权操作的情况，正常路径就能保持平直。如果不同原因需要不同提示，保留各自的返回分支。

**反例**

```ts
if (player) {
    if (canClaim(player)) {
        showReward();
    }
}
```

**推荐**

```ts
if (!player || !canClaim(player)) {
    return;
}

showReward();
```

<a id="rule23"></a>

### 23　同一业务判断只维护一份〔建议〕

反例中，刚好达标的玩家能看到可用按钮，点击后却领不到奖励。显示和点击共用 `canClaim` 可避免分歧。不同活动即使门槛相同，也可保留独立规则。

**反例**

```ts
button.enabled = !claimed && level >= minLevel;
const allowed = !claimed && level > minLevel;
```

**推荐**

```ts
function canClaim(player: Player) {
    return !player.claimed && player.level >= minLevel;
}

button.enabled = canClaim(player);
```

<a id="rule24"></a>

### 24　处理封闭联合类型时覆盖所有分支〔必须〕

用 `Record` 要求每个状态都有对应文案。增加“过期”状态后，漏写文案会导致类型检查失败。来自服务器的状态仍要先按第 10 条校验。

**反例**

```ts
return state === 'ready' ? '可领取' : '已领取';
```

**推荐**

```ts
type State = 'ready' | 'claimed';
const labels: Record<State, string> = {
    ready: '可领取',
    claimed: '已领取',
};
const text = labels[state];
```

**自查**　新增一个状态，类型检查应提示遗漏的分支。分别验证刚好达标、差一级和已领取三种情况。

[返回索引](#overview)

<a id="topic09"></a>

## 第 09 章　类、字段与访问器

**依据**　[Cocos 属性](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L62-L133)　[Cocos 私有字段](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L167-L180)　[Cocos 初始化](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L193-L232)　[Airbnb 访问器](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L3577-L3645)　[TS 类字段](https://www.typescriptlang.org/docs/handbook/2/classes.html)

<a id="rule25"></a>

### 25　把受约束的可变状态封装在类里〔必须〕

任意赋值会绕过数量校验。用 `private` 限制写入路径，按需提供只读视图。Cocos 组件的私有字段以一个下划线开头，如 `_playerID`。私有静态只读业务常量沿用[第 03 条](#rule3)的写法，如 `private static readonly MAX_RETRY_COUNT = 3;`。普通 TS 类默认省略前缀。下划线本身不限制访问。

**反例**

```ts
public count = 0;
```

**推荐**

```ts
private _count = 0;

public setCount(value: number) {
    this._count = readCount(value);
}
```

<a id="rule26"></a>

### 26　字段按实际类型初始化，谨慎使用 declare〔必须〕

尚未加载的标签用联合类型表达。`declare` 只描述类型，不会生成初值。只有确认基类或外部机制负责赋值时才用它，并核对目标编译配置。

**反例**

```ts
public declare title: Label;
```

**推荐**

```ts
public title: Label | null = null;
```

<a id="rule27"></a>

### 27　值直接读，昂贵操作显式调用〔建议〕

简单数据可直接公开，轻量且无副作用的派生值可以用 `getter`。遍历背包、触发写入或同步界面时使用具名方法，调用方才看得出成本。

**反例**

```ts
get total() {
    return sumPrices(this.items);
}
```

**推荐**

```ts
get itemCount(): number {
    return this.items.length;
}

calculateTotal() {
    return sumPrices(this.items);
}
```

**自查**　检查一次读取是否会写数据、发请求或遍历大量节点。切换编译目标时，检查继承字段的运行时值。

[返回索引](#overview)

<a id="topic10"></a>

## 第 10 章　接口与依赖设计

**依据**　[Clean Code 组合](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L1471-L1619)　[Clean Code 职责与扩展](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L1702-L1849)　[Clean Code 替换原则](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L1850-L1966)　[Clean Code 接口与依赖](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L1967-L2144)

<a id="rule28"></a>

### 28　为独立变化的行为使用组合〔建议〕

当积分算法按活动变化时，把算法作为参数传入。新增活动只需提供新算法，结算流程和界面保持不变。这是开闭原则的一种用法，也能避免子类组合不断增加。

**反例**

```ts
class WeekendDoubleScorePanel extends ScorePanel {}
```

**推荐**

```ts
type ScoreRule = (base: number) => number;

function settle(base: number, rule: ScoreRule) {
    return rule(base);
}

const points = settle(base, (score) => score * 2);
```

<a id="rule29"></a>

### 29　只向调用方提供它实际需要的能力〔建议〕

显示余额只需读取数字。传入小接口后，界面无需知道网络、登录或存储细节。测试可传入本地对象，这同时落实接口隔离和依赖倒置。

**反例**

```ts
const text = String(app.session.player.wallet.coins);
```

**推荐**

```ts
interface BalanceReader {
    readonly coins: number;
}

function balanceText(source: BalanceReader) {
    return String(source.coins);
}
```

<a id="rule30"></a>

### 30　替换实现时保留原来的失败语义〔必须〕

若查不到物品约定返回 `undefined`，内存版也要如此。擅自返回 0 会把“不存在”解释成“免费”，调用方即使通过类型检查也会做错决定。

**反例**

```ts
return prices.get(itemID) ?? 0;
```

**推荐**

```ts
return prices.get(itemID);
```

**自查**　把真实服务换成内存实现，用同一组输入验证成功、缺失和失败。已有简单函数能满足需求时，无需新增类。

[返回索引](#overview)

<a id="topic11"></a>

## 第 11 章　模块、导入与事件

**依据**　[Airbnb 模块](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L1307-L1445)　[Clean Code 导入顺序](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L2678-L2726)　[Airbnb 事件](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L3646-L3676)　[Creator 事件](https://docs.cocos.com/creator/3.8/manual/zh/engine/event/event-emit.html)

<a id="rule31"></a>

### 31　新业务代码优先使用 ES 模块和具名导出〔建议〕

新业务代码用 `import` 和 `export` 组织模块。在各处用同一个名称导入函数，搜索调用方和批量重命名都更可靠。框架要求默认导出或旧模块已有外部用户时，保留原契约。

**反例**

```ts
export default function calculateScore(base: number) {
    return base * 2;
}
```

**推荐**

```ts
export function calculateScore(base: number) {
    return base * 2;
}
```

新模块可以直接导出常量。维护 TypeScript 全局脚本等确实需要 `namespace` 的场景时，新建命名空间用 `PascalCase`。

```ts
namespace RewardSystem {
    export const DAILY_CLAIM_LIMIT = 3;
}
```

<a id="rule32"></a>

### 32　把类型导入和运行时依赖区分开〔建议〕

导入置顶，合并同源的值导入，移除未用项。仅在类型位置使用的符号用 `import type`。装饰器参数需要运行时的类，不能只导入类型。保留有副作用模块的加载顺序。

**反例**

```ts
import { Player } from './Types';
import { load } from './Store';
import { save } from './Store';
```

**推荐**

```ts
import { load, save } from './Store';
import type { Player } from './Types';
```

<a id="rule33"></a>

### 33　新事件使用具名字段传递数据〔建议〕

位置参数一旦增加或交换，旧监听器可能读错值。对象让发送端与接收端都能按字段取值。旧事件迁移时需同步监听器，或发布新事件名。

**反例**

```ts
events.emit('reward', itemID, count);
```

**推荐**

```ts
events.emit('reward', { itemID, count });
```

**自查**　修改导出名或事件参数前，搜索导入、订阅和反订阅位置。已对外发布的接口需要兼容路径或同步迁移。

[返回索引](#overview)

<a id="topic12"></a>

## 第 12 章　错误与异步责任

**依据**　[Clean Code 错误类型](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L2382-L2448)　[Clean Code 异常处理](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L2449-L2525)　[no-floating-promises](https://typescript-eslint.io/rules/no-floating-promises/)

<a id="rule34"></a>

### 34　抛出带操作上下文的 Error 对象〔必须〕

只抛字符串会丢失标准错误对象的类型和堆栈信息。给出失败操作与必要的业务标识，方便定位。日志中省略令牌、个人资料和完整请求体。

**反例**

```ts
throw '失败';
```

**推荐**

```ts
throw new Error(`找不到奖励配置 ${rewardID}`);
```

<a id="rule35"></a>

### 35　只恢复能处理的异常，其余继续传递〔必须〕

本例允许首次启动时没有存档，损坏或读取失败则必须报告。捕获一切并创建空档案，可能在下次保存时覆盖原始数据。需要继续抛出时保留原错误。

**反例**

```ts
try {
    return await loadSave();
} catch {
    return emptySave();
}
```

**推荐**

```ts
try {
    return await loadSave();
} catch (error) {
    if (error instanceof MissingSaveError) {
        return emptySave();
    }

    throw error;
}
```

<a id="rule36"></a>

### 36　每个 Promise 都要有人处理结果〔必须〕

关键操作要等待完成或将 `Promise` 返回给调用者。后台任务应显式处理失败。`void` 只能丢弃返回值，无法捕获异常。下例由不会再抛错的 `reportError` 处理失败。

**反例**

```ts
void syncStats();
```

**推荐**

```ts
syncStats().catch(reportError);
```

**自查**　让保存请求失败一次。成功提示不应出现，调用方应能获得原始错误，或进入明确的重试流程。

[返回索引](#overview)

<a id="topic13"></a>

## 第 13 章　异步顺序与并发

**依据**　[Clean Code 异步](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L2263-L2381)　[no-misused-promises](https://typescript-eslint.io/rules/no-misused-promises/)　[MDN forEach](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach)　[MDN Promise.all](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)

<a id="rule37"></a>

### 37　等待异步判断，再决定是否执行〔必须〕

返回 `Promise<boolean>` 的函数即使最终得到 `false`，立即返回的对象仍为真值。忘记等待可能导致无权限的按钮也能进入提交流程。

**反例**

```ts
if (canSubmit()) {
    await submit();
}
```

**推荐**

```ts
if (await canSubmit()) {
    await submit();
}
```

<a id="rule38"></a>

### 38　有顺序依赖的任务逐项等待〔必须〕

`forEach` 不等待异步回调。下一步依赖上一步写入时，使用 `for...of` 配合 `await`。此写法在首个失败处停止，并把错误交给外层调用者。

**反例**

```ts
steps.forEach(async (step) => {
    await applyStep(step);
});
finish();
```

**推荐**

```ts
for (const step of steps) {
    await applyStep(step);
}

finish();
```

<a id="rule39"></a>

### 39　相互独立且数量可控的任务再并发〔建议〕

两份数据互不依赖且缺一不可时可并发。`Promise.all` 有一项失败就会拒绝，已启动的其他任务仍可能完成。大量任务需限制并发，不能据此假定操作会回滚。

**反例**

```ts
const bag = await loadBag();
const shop = await loadShop();
```

**推荐**

```ts
const [bag, shop] = await Promise.all([loadBag(), loadShop()]);
```

**自查**　用两个可控制完成顺序的任务测试。串行时第二项必须等第一项结束，并发时还要验证单项失败的表现。

[返回索引](#overview)

<a id="topic14"></a>

## 第 14 章　注释与公共文档

**依据**　[Clean Code 注释](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L2761-L2841)　[Clean Code 待办](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L2904-L2931)　[Airbnb 注释格式](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L2421-L2561)　[Cocos 注释语言](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L577-L607)

<a id="rule40"></a>

### 40　注释解释限制和取舍〔建议〕

内部项目允许使用中文注释，标识符保留英文。向 Cocos 引擎贡献代码时遵循上游的注释语言要求。

单行注释放在目标代码上方，`//` 后留一个空格。普通多行注释用 `/* ... */`，[API 文档](#rule41)用 `/** ... */`。交代上游为什么会重复推送，可以防止维护者误删去重逻辑。

**反例**

```ts
// 去重
const ids = [...new Set(rawIDs)];
```

**推荐**

```ts
/*
 * 断线重连时，服务端会重发最后一批奖励。
 * 同一批次中，每个奖励 ID 只应展示一次。
 */
const ids = [...new Set(rawIDs)];
```

<a id="rule41"></a>

### 41　公开接口写清单位、返回值和失败条件〔建议〕

调用方只看函数签名，可能分不清秒和毫秒，也不知道结束后会返回什么。用文档注释写出类型表达不出的约定，接口改动时同步更新。

**反例**

```ts
// 获取时间
export function remaining(end: number, now: number) {
    return Math.max(0, end - now);
}
```

**推荐**

```ts
/**
 * 计算倒计时剩余时间。
 * @param endMs 截止时间戳，单位为毫秒。
 * @param nowMs 当前时间戳，单位为毫秒。
 * @returns 剩余毫秒数，倒计时结束后返回 0。
 */
export function remainingMs(endMs: number, nowMs: number) {
    return Math.max(0, endMs - nowMs);
}
```

<a id="rule42"></a>

### 42　让待办有明确的删除条件〔建议〕

`TODO` 记录计划，`FIXME` 标注已知缺陷。给出可追踪事项或触发条件。旧实现和逐日修改记录交给版本控制，避免后续维护者误用。

**反例**

```ts
// TODO 以后处理
// readLegacySave();
```

**推荐**

```ts
// TODO 在最低存档版本升至 3 后移除旧字段映射。
const coins = save.coins ?? save.gold;
```

**自查**　假设删掉注释。如果会丢失业务理由、接口约定或清理条件，就保留并核实。仅重复代码的注释可以删除。

[返回索引](#overview)

<a id="topic15"></a>

## 第 15 章　测试与回归

**依据**　[Clean Code 测试](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L2145-L2262)　[Airbnb 回归测试](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L3821-L3842)　[Jest 异步断言](https://jestjs.io/docs/asynchronous)

<a id="rule43"></a>

### 43　用具体输入和可观察结果描述缺陷〔必须〕

一次测试聚焦一个行为。只检查返回值存在，无法发现音量从 0 变成 0.8。把触发条件和期望值写进测试名，失败列表就能指出哪个场景被破坏。

**反例**

```ts
test('音量', () => {
    expect(readVolume(0)).toBeDefined();
});
```

**推荐**

```ts
test('音量为 0 时仍保持静音', () => {
    expect(readVolume(0)).toBe(0);
});
```

<a id="rule44"></a>

### 44　让时间和外部状态可控〔建议〕

直接读取时钟可能让用例在毫秒边界随机失败。传入固定的截止时间和当前时间，单独运行、打乱顺序或重复运行都能得到同样结果。

**反例**

```ts
const end = Date.now() + 1;
expect(remainingMs(end, Date.now())).toBe(1);
```

**推荐**

```ts
expect(remainingMs(1001, 1000)).toBe(1);
expect(remainingMs(1001, 1001)).toBe(0);
```

<a id="rule45"></a>

### 45　让测试等待异步断言完成〔必须〕

下面假设 `loadBrokenSave` 返回拒绝的 `Promise`。未等待断言时，测试可能先结束。等待后，意外成功或错误消息不符都能被发现。示例使用 Jest 风格。

**反例**

```ts
test('损坏存档应失败', () => {
    expect(loadBrokenSave()).rejects.toThrow('存档损坏');
});
```

**推荐**

```ts
test('损坏存档应失败', async () => {
    await expect(loadBrokenSave()).rejects.toThrow('存档损坏');
});
```

**自查**　修复缺陷时先让用例在旧行为上失败，再用同一输入验证修复。不能自动化时，写下环境、操作、期望和实测值。

[返回索引](#overview)

<a id="topic16"></a>

## 第 16 章　Cocos 组件生命周期

项目目录、资源迁移和真机验证见 [Cocos 项目规范](cocos-standards.md)。

**依据**　[生命周期](https://docs.cocos.com/creator/3.8/manual/zh/scripting/life-cycle-callbacks.html)　[事件监听](https://docs.cocos.com/creator/3.8/manual/zh/engine/event/event-emit.html)　[计时器](https://docs.cocos.com/creator/3.8/manual/zh/scripting/scheduler.html)　[Clean Code 性能取舍](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L1022-L1045)

<a id="rule46"></a>

### 46　按监听器的有效期配对注册与解绑〔必须〕

监听仅在面板启用时有效，就在停用时解绑。事件名、回调和目标对象保持一致。重复创建匿名函数无法匹配旧监听，按事件名批量清除又会误删其他组件的监听。

**反例**

```ts
bus.on('claim', () => this.claim());
bus.off('claim', () => this.claim());
```

**推荐**

```ts
onEnable() {
    bus.on('claim', this.claim, this);
}

onDisable() {
    bus.off('claim', this.claim, this);
}
```

<a id="rule47"></a>

### 47　计时器使用可取消的回调引用〔必须〕

面板关闭时要取消本次倒计时，避免重开后继续执行旧任务。调度与取消用同一个方法引用。下例两行分别放入 `onEnable` 和 `onDisable`。

**反例**

```ts
this.schedule(() => this.tick(), 1);
this.unschedule(() => this.tick());
```

**推荐**

```ts
this.schedule(this.tick, 1);
this.unschedule(this.tick);
```

<a id="rule48"></a>

### 48　把稳定的查找移出 update〔建议〕

节点结构固定时，可在编辑器绑定组件，在初始化和分数变化时更新显示。若节点会被替换，要同步刷新引用。先在目标设备测量帧耗时和分配量，再决定是否继续优化。

**反例**

```ts
update() {
    this.getComponent(Label)!.string = String(this.score);
}
```

**推荐**

```ts
@property(Label)
scoreLabel: Label | null = null;

showScore(score: number) {
    if (this.scoreLabel) {
        this.scoreLabel.string = String(score);
    }
}
```

**自查**　将面板开关三次，点一次按钮应只处理一次。面板停用后不再倒计时，重新启用后只保留一个计时器。

[返回索引](#overview)

<a id="topic17"></a>

## 第 17 章　Cocos 数据与资源安全

**依据**　[序列化参数](https://docs.cocos.com/creator/3.8/manual/zh/scripting/reference/attributes.html)　[资源标识](https://docs.cocos.com/creator/3.8/manual/zh/asset/meta.html)　[isValid 源码](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/cocos/core/data/object.ts#L590-L617)　[组件状态](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/cocos/scene-graph/component.ts#L130-L147)　[资源释放](https://docs.cocos.com/creator/3.8/manual/zh/asset/release-manager.html)　[addRef](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/cocos/asset/assets/asset.ts#L286-L315)

<a id="rule49"></a>

### 49　重命名序列化字段时兼容旧数据〔必须〕

旧预制体按字段名保存引用。将 `title` 改为 `titleLabel` 时，可用 `formerlySerializedAs` 标记旧名。保留脚本的 `.meta` 和 UUID，重开场景检查引用后再保存。

**反例**

```ts
@property(Label)
titleLabel: Label | null = null;
```

**推荐**

```ts
@property({ type: Label, formerlySerializedAs: 'title' })
titleLabel: Label | null = null;
```

<a id="rule50"></a>

### 50　异步回写同时核对生命周期与请求序号〔必须〕

对象有效不代表仍在显示同一条数据。每次请求和停用时都递增序号，回调只接受当前序号。严格检查还会排除本帧已请求销毁的对象。完整调用见后面的综合示例。

**反例**

```ts
this.show(await loadName(id));
```

**推荐**

```ts
this._version += 1;
const ticket = this._version;
const name = await loadName(id);
const alive = isValid(this, true) && isValid(this.node, true);
if (alive && this.enabledInHierarchy && ticket === this._version) {
    this.show(name);
}
```

<a id="rule51"></a>

### 51　只释放自己持有的动态资源引用〔必须〕

长期持有动态获取的资源时，由持有者配对增加和减少引用。下例假设每次仅持有一张图且已解除显示绑定。替换、回池或销毁时清理一次，不要强制释放共享资源。

**反例**

```ts
assetManager.releaseAsset(frame);
```

**推荐**

```ts
// 首次持有时
frame.addRef();
this._frame = frame;

// 停止使用时
this._frame?.decRef();
this._frame = null;
```

**自查**　用旧预制体检查绑定。让旧请求晚于新请求返回，再让两个面板共用一张图，确认关闭其一不影响另一处。

[返回索引](#overview)

<a id="worked"></a>

## 综合示例　避免旧请求覆盖当前面板

从玩家 A 切换到玩家 B 后，只有 B 的昵称可以显示。面板重新启用后也须丢弃旧结果。下面将同一节点上的 `Label` 绑定到 `titleLabel`。

```ts
import { _decorator, Component, isValid, Label } from 'cc';
import { loadName, reportError } from './Profiles';

const { ccclass, property } = _decorator;

@ccclass('ProfilePanel')
export class ProfilePanel extends Component {
    @property(Label)
    titleLabel: Label | null = null;

    private _version = 0;

    onDisable() {
        this._version += 1;
    }

    async showPlayer(id: string): Promise<void> {
        this._version += 1;
        const ticket = this._version;
        let text: string;
        try {
            text = await loadName(id);
        } catch (error) {
            reportError(error);
            text = '加载失败，请重试';
        }

        if (!isValid(this, true) || !isValid(this.node, true)) {
            return;
        }
        if (!this.enabledInHierarchy || ticket !== this._version) {
            return;
        }

        const label = this.titleLabel;
        if (label && isValid(label, true)) {
            label.string = text;
        }
    }
}
```

在面板启用后等待 `showPlayer` 完成。`loadName` 返回 `Promise<string>`，`reportError` 只记日志且不抛错。回池若不触发停用，需要主动递增序号。

**验证**　先发 A 再发 B。让 B 成功后 A 才成功或失败，界面都应保留 B。加载中关闭再打开面板，旧请求也不能写入。

[返回索引](#overview)

<a id="merge"></a>

## 项目接入与合并前检查

新项目可直接使用 [Prettier 配置](../configs/.prettierrc) 和 [ESLint 配置](../configs/eslint.config.cjs)，按[接入步骤](../README.md#setup)先在一小组文件试跑。既有项目按现有脚本执行。

<a id="prettier-options"></a>

### 新项目的 `.prettierrc` 示例

```json
{
    "tabWidth": 4,
    "useTabs": false,
    "singleQuote": true,
    "semi": true,
    "trailingComma": "es5",
    "bracketSpacing": true,
    "arrowParens": "always",
    "printWidth": 120,
    "endOfLine": "lf"
}
```

下表按配置文件中的顺序说明各项设置。复制上面的 JSON 即可使用。

| 选项 | 当前值 | 格式化效果 |
| --- | --- | --- |
| `tabWidth` | `4` | 每级缩进占 4 列。 |
| `useTabs` | `false` | 用空格缩进，配合上一项，每级使用 4 个空格。 |
| `singleQuote` | `true` | JS 和 TS 字符串优先用单引号，如 `'奖励'`。双引号能减少转义时仍可使用双引号。 |
| `semi` | `true` | 在语句末尾加分号，如 `const count = 3;`。 |
| `trailingComma` | `"es5"` | 多行对象和数组的末项保留逗号，函数定义和调用的参数列表省略尾逗号。 |
| `bracketSpacing` | `true` | 在对象花括号内侧留空格，如 `{ id, count }`。 |
| `arrowParens` | `"always"` | 箭头函数即使只有一个参数也保留圆括号，如 `(item) => item.id`。 |
| `printWidth` | `120` | 以每行 120 个字符为排版目标，长字符串等内容可能超出。 |
| `endOfLine` | `"lf"` | 将换行符统一为 LF（`\n`），减少跨平台提交时的换行差异。 |

### 检查工具分工

| 项目 | 应用方式 |
| --- | --- |
| 格式化 | Prettier 按[上述选项](#prettier-options)处理排版。连续格式化同一文件两次，第二次应无差异。 |
| 基础检查 | ESLint 检查变量声明、严格相等、花括号和数组回调等。规则作用及适用范围见[模板里的中文注释](../configs/eslint.config.cjs)。 |
| 类型与异步 | TS 项目用 `tsc` 检查类型。配置旁有 `tsconfig.json` 时，ESLint 对 `typedFiles` 中未列入 `syntaxOnlyFiles` 的源码检查错误类型、未处理的 Promise 和异步回调误用。仍需人工核对失败处理。 |

**配置参考**　[Prettier 配置项](https://prettier.io/docs/options)　[ESLint 严格相等](https://eslint.org/docs/latest/rules/eqeqeq)　[no-floating-promises](https://typescript-eslint.io/rules/no-floating-promises/)　[no-misused-promises](https://typescript-eslint.io/rules/no-misused-promises/)

### 提交合并请求前

按 [Git 提交规范](git-standards.md) 整理提交，并在[合并请求模板](code-review.md#template)中记录以下检查的结果。

- [ ] **命名与兼容**　新名字是否与业务词汇一致？改动导出、事件或序列化字段后，是否核对了所有调用方和旧数据？
- [ ] **数据与边界**　是否区分零值与缺失？空列表、非法输入和共享对象是否有可验证的结果？
- [ ] **失败与并发**　谁处理拒绝结果？重复点击、请求乱序或页面关闭后，旧任务能否错误地写回？
- [ ] **Cocos 专项**　是否检查事件解绑、计时器取消、资源释放和旧场景绑定？涉及性能时是否记录目标设备数据？
- [ ] **回归证据**　是否复现过原问题并复测？注明已执行的检查及结果，区分编辑器预览、平台工具与真机。

**评审示例**　“第 09 条。音量为 0 时，`||` 会把它改成 0.8。请用 `??` 并补一个静音用例，确认缺省音量仍为 0.8。”

[返回索引](#overview)

<a id="comparisons"></a>

## 附录　三份原文的写法对照

以下 8 组示例用领取奖励的场景对照三份资料，保留各自的排版风格。来源旁标有“示例”时，表示原文展示过这种写法，未将其列为统一要求。项目开发和评审以[17 项团队编码标准](#choices)及对应条款为准。

### 参考版本

| 上游原文 | 固定提交 | 主要用途 |
| --- | --- | --- |
| [Clean Code TypeScript](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md) | `05a25e8f` | 函数职责、可维护性、测试与异常处理 |
| [Cocos Engine v3.8.9](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md) | `14bdffb9` | 命名、字段、访问器与排版 |
| [Airbnb JavaScript](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md) | `8ed19247` | JS 语法、数据操作与模块组织 |

正文按主题链接到固定提交的相关行。类型细节、工具选项和 Creator 业务用法另引官方资料。

### 1. 函数定义　每份奖励发 10 枚金币

**[Cocos Engine 示例](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L436-L447)**　独立的计算用函数声明。

```ts
function rewardCoins (count: number): number {
    return count * 10;
}
```

**[Airbnb JavaScript](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L664-L684)**　把具名函数表达式赋给变量。调用时用变量名 `rewardCoins`。

```js
const rewardCoins = function calculateRewardCoins(count) {
  return count * 10;
};
```

**[Clean Code TypeScript 示例](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L415-L424)**　示例使用函数声明，强调函数名要说清楚计算内容。

```ts
function rewardCoins(count: number): number {
  return count * 10;
}
```

三种写法调用 `rewardCoins(3)` 都得到 `30`。

### 2. 访问器　判断今天还能否领奖

假设只需比较已领取次数和上限。下表省略类中已有的字段。

| 来源 | 类内写法 | 调用处 |
| --- | --- | --- |
| [Cocos Engine](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L62-L132) | `get isAvailable () { return this._count < this._limit; }` | `reward.isAvailable` |
| [Airbnb JavaScript](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L3580-L3624) | `isAvailable() { return this.count < this.limit; }` | `reward.isAvailable()` |
| [Clean Code TypeScript](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L1164-L1224) | `get isAvailable(): boolean { return this.count < this.limit; }` | `reward.isAvailable` |

Cocos 允许轻量计算使用访问器，读取直接值时建议用字段，涉及耗时计算或会修改其他数据时建议用方法。Airbnb 推荐显式调用方法。Clean Code 鼓励用访问器封装行为。

### 3. 遍历方式　按顺序取出奖励 ID

| 来源 | 写法 | 适用范围 |
| --- | --- | --- |
| [Cocos Engine 示例](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L491-L498) | `const ids = rewards.map(item => item.id);` | 原文演示箭头函数排版，未指定统一的遍历方式。 |
| [Airbnb JavaScript](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L1482-L1529) | `const ids = rewards.map((item) => item.id);` | 优先使用数组方法，避免 `for...of` 和生成器。 |
| [Clean Code TypeScript](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L820-L871) | `const ids = rewards.map((item) => item.id);` | 普通数组也可以用函数式写法。需要按需读取时可用下方的生成器。 |

如果奖励来自数据流，调用方可能只取前几项。[Clean Code 的迭代器示例](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L1079-L1136)按需生成每一项。

```ts
function* rewardIDs(rewards: Iterable<{ id: number }>) {
  for (const item of rewards) {
    yield item.id;
  }
}
```

`map` 直接生成完整数组，`rewardIDs(rewards)` 返回按需产生 ID 的迭代器。

### 4. 函数排版　筛选可领取的奖励

| 来源 | 函数名与左括号 | 单参数箭头函数 |
| --- | --- | --- |
| [Cocos Engine 示例](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L471-L498) | `function listRewards ()` | `rewards.filter(item => item.ready)` |
| Airbnb JavaScript | [`function listRewards()`](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L2612-L2634) | [`rewards.filter((item) => item.ready)`](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L1034-L1068) |
| [Clean Code TypeScript 示例](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L2564-L2580) | `function listRewards()` | `rewards.filter((item) => item.ready)` |

本组只比较空格和圆括号。Airbnb 对函数定义形式的偏好见第 1 组。[Clean Code](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L2526-L2538) 建议团队统一格式并交给工具处理。

### 5. 单行分支　已领取就退出

**[Cocos Engine 示例](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L510-L515)**　函数内的提前返回带花括号。原文没有要求单行分支必须加花括号。

```ts
if (claimed) {
    return;
}
```

**[Airbnb JavaScript](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L2237-L2250)**　条件和返回语句同一行时可以省略花括号，拆成多行时要加上。

```js
if (claimed) return;
```

**[Clean Code TypeScript 示例](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L1127-L1133)**　原文在循环内用单行 `if` 提前退出。这里沿用该格式写函数内的 `return`。

```ts
if (claimed) return;
```

### 6. 尾逗号　配置金币和经验值

**[Cocos Engine 示例](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L543-L575)**　多行对象和数组的末项带逗号，原文没有规定函数参数的尾逗号。

```ts
const reward = {
    coins: 10,
    xp: 5,
};
```

**[Airbnb JavaScript](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L3100-L3119)**　建议使用尾逗号，范围还包括[多行函数定义和调用](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L909-L939)。

```js
const reward = {
  coins: 10,
  xp: 5,
};

grantReward(
  playerID,
  reward,
);
```

**[Clean Code TypeScript 示例](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L627-L658)**　原文的多行对象有的加尾逗号，有的省略。这里展示省略的写法，原文没有规定函数参数的尾逗号。

```ts
const reward = {
  coins: 10,
  xp: 5
};
```

### 7. TypeScript 命名空间　读取领奖上限

Cocos 和 Clean Code 对命名空间的首字母大小写有明确分歧。Airbnb 的 JavaScript 指南未规定 TypeScript 命名空间的写法，表中展示用 ES 模块读取同一常量的例子。

| 来源 | 示例 | 读取上限 |
| --- | --- | --- |
| [Cocos Engine](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L16) | `namespace rewardSystem { export const LIMIT = 3; }` | `rewardSystem.LIMIT` |
| [Airbnb JavaScript](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L1310-L1341) | `import { LIMIT } from './RewardSystem';` | `LIMIT` |
| [Clean Code TypeScript](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L2583-L2585) | `namespace RewardSystem { export const LIMIT = 3; }` | `RewardSystem.LIMIT` |

### 8. 普通多行注释　解释为什么要过滤重复奖励

**[Cocos Engine](https://github.com/cocos/cocos-engine/blob/14bdffb9c4ae96e1f9d1edf3979c5f26c8d4a856/docs/TS_CODING_STYLE.md#L584-L606)**　普通多行注释用 `/* ... */` 并使用英文，`/** ... */` 留给 API 文档。

```ts
/*
 * The server may resend rewards
 * after a reconnect.
 */
deduplicate(rewards);
```

**[Airbnb JavaScript](https://github.com/airbnb/javascript/blob/8ed19247bef145e3cc41b24a02dd1fe6d9b5e681/README.md#L2424-L2451)**　普通多行注释也用 `/** ... */`。

```js
/**
 * The server may resend rewards
 * after a reconnect.
 */
deduplicate(rewards);
```

**[Clean Code TypeScript](https://github.com/labs42io/clean-code-typescript/blob/05a25e8fb8f4cdca4e6cfbddd60323c6ddc5aa54/README.md#L2761-L2786)**　优先用命名表达意图，未指定多行注释的起始符。这里把去重的时机写进函数名。

```ts
removeDuplicateRewardsAfterReconnect(rewards);
```

若维护者还需要知道服务端的重发机制，可以保留这条说明。

[返回团队约定](#choices)　[返回索引](#overview)
