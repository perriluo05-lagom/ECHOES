# ECHOES — 架构文档（多案版）

> 更新于案件02原型完成后（2026-12-01）。系列结构见 [SERIES_BIBLE.md](SERIES_BIBLE.md)，案件02叙事设计见 [CASE02_BIBLE.md](CASE02_BIBLE.md)。

## 技术栈

- Next.js 16（App Router）+ React 19 + TypeScript
- Zustand（状态管理 + localStorage 持久化）
- 纯 CSS（无 UI 框架，视觉风格与插画统一）
- 无后端、无外部 AI 依赖——所有推理判定为确定性逻辑

## 目录结构

```
src/
  app/
    layout.tsx          # 根布局（viewport meta、全局字体）
    page.tsx            # 系列主页：六案选择（01/02 可玩，03—06 待开发）
    case01/page.tsx     # 案件01路由
    case02/page.tsx     # 案件02路由
    globals.css         # 全部游戏样式（含案件选择页、案件02封面）
  components/
    investigation.tsx         # 案件01主组件
    case02investigation.tsx   # 案件02主组件（含隐藏证据机制）
  data/
    case.ts             # 案件01叙事数据（E1—E7）
    case02.ts           # 案件02叙事数据（E8—E12）
  store/
    investigation.ts    # 多案状态工厂：createInvestigationStore + 分案持久化
public/
  radio-room-*.png / cover / recap   # 案件01素材（AI 生成，NEEDS REVIEW）
  deposit-dawn.png                   # 案件02存入时（07:12）场景图
  deposit-morning.png                # 案件02取出时（07:40）场景图
  deposit-night.png                  # 案件02调查时（当晚）场景图·母版
  sound_garage-spooky-*.mp3          # 背景音乐（NEEDS REVIEW）
```

## 多案架构

**核心模式：每案一个数据文件 + 一个组件 + 一个独立存档。**

```
data/caseNN.ts（只读叙事数据，证据编号全系列连续：E1—E7=案01，E8—E12=案02）
        ↓ import
store/investigation.ts（createInvestigationStore 工厂，每案一个实例）
        ↓ 订阅
components/caseNNinvestigation.tsx（渲染 + 派发 action）
        ↓
app/caseNN/page.tsx（路由）← app/page.tsx（系列入口）
```

**原则：**
- 叙事事实（证据内容、正确答案、时间线顺序）全部在数据层声明，不含逻辑；玩家进度全部在 store 中，不含案件真相；UI 只做渲染和派发，不做判定。
- 证据编号跨案连续（E1—E12…），支撑系列"回响"机制（如案件02的取件条笔迹引用案件01便笺）。
- 各案存档相互独立，互不干扰；前案进度不丢失。

## 游戏状态字段（每案独立实例）

| 字段 | 类型 | 说明 |
|---|---|---|
| phase | `string` | 当前时间片（各案自定义：案01 before/during/after；案02 dawn/morning/night） |
| observed | `Partial<Record<string, string[]>>` | 按时间片记录的已观察物件 |
| collected | `string[]` | 已记入手记的证据 |
| connected | `string[]` | 已完成的连接 ID |
| timelineOrder | `string[]` | 玩家排列的事件顺序 |
| timelineSolved | `boolean` | 时间线是否通过 |
| hintLevel | `Partial<Record<string, number>>` | 各主题已请求的提示级别 |
| answers | `Partial<Record<string, number>>` | 推理题的玩家选择 |
| hiddenFound | `string[]` | 已发现的隐藏证据（系列结局变量 V1） |
| gameFinished | `boolean` | 是否通关 |

**持久化 key：**案件01 `echoes-investigation-v4`（沿用旧键，玩家进度在重构后保留）；案件02 `echoes-case02-v1`。升级版本号会重置对应案件的存档。

## 玩法流程（案件02示例）

```
系列主页 → 案件02封面（开始/继续）
  → 第二封委托信（"别数错"）
  → 案件回放（三幕）
  → 操作指南
  → 调查场景（存入时/取出时/调查时三时态切换）
      ├─ 观察物件（按时间片记录）
      ├─ 收集证据（E8—E12）
      ├─ 隐藏证据：直接查 07 号柜 → 锁定态（空柜提示）；
      │            先读 E12 便笺再查 → 未登记包裹出现（hiddenFound）
      ├─ 连接线索（四条预定义连接）
      ├─ 时间线重建（六个事件排序）
      └─ 最终推理（四道选择题）
  → 结案报告（已查明/未查明/尾声，钩住案件03）
```

## 推理判定逻辑

全部为确定性比较，无 AI 参与：

- **连接解锁**：`link.required.every(id => collected.includes(id))`
- **隐藏证据**：`selected === "E10" && !collected.includes("E12")` → 锁定态
- **时间线校验**：`playerOrder.join(",") === correctOrder.join(",")`
- **推理校验**：`questions.every(q => answers[q.id] === q.answer)`
- **推理解锁条件**：`timelineSolved && connected.length >= 连接总数`

## 已知限制

1. **素材权利未清查**：所有 AI 生成图片和背景音乐均标为 NEEDS REVIEW，不可直接商用发布。
2. **证据为文字小样**：E1—E12 的"原件"均为案件圣经批准的文字内容，尚无实物照片或录音。
3. **E4 时间证据为设计提案**：走纸记录方案未经工程核验，00:06 的精确时标未开放。
4. **案件02热点坐标为预估**：按构图要求推算，待用户实机核对后校准。
5. **无移动端实测**：竖屏提示已实现，但未在真实设备上测试触控。
6. **无自动化测试**：类型检查和生产构建通过，但无单元测试或 E2E 测试。
7. **卷宗摘要未实现**：系列圣经规划的"前案进度供后案引用"（卷宗柜）尚未落地，案件02暂以文字提及前案笔迹替代。

## 本地运行

```bash
npm install
npm run dev
# 打开 http://localhost:3000（系列主页）
# 案件01：/case01　案件02：/case02
```

生产构建：

```bash
npm run build
npm run start
```
