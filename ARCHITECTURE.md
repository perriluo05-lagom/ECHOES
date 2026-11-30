# ECHOES — MVP 架构文档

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
    page.tsx            # 入口，渲染 Investigation 组件
    globals.css         # 全部游戏样式（HUD、面板、开场、结局）
  components/
    investigation.tsx   # 主游戏组件：场景、HUD、手记、时间线、推理、结局
  data/
    case.ts             # 叙事数据层：证据、连接、时间线事件、提示、推理题、结局
  store/
    investigation.ts    # 游戏状态层：Zustand store + localStorage 持久化
public/
  radio-room-candidate.png       # 夜间场景候选图（AI 生成，NEEDS REVIEW）
  radio-room-day-candidate.png   # 白天场景候选图（AI 生成，NEEDS REVIEW）
  cover-candidate.png            # 封面（AI 生成，NEEDS REVIEW）
  recap-city-candidate.png       # 开场城市插画（AI 生成，NEEDS REVIEW）
  sound_garage-spooky-*.mp3      # 背景音乐（用户确认免费商用，NEEDS REVIEW）
```

## 数据流

```
data/case.ts（只读叙事数据）
        ↓ import
store/investigation.ts（可变玩家状态，persist 到 localStorage）
        ↓ 订阅
components/investigation.tsx（渲染 + 派发 action）
```

**核心原则：**叙事事实（证据内容、正确答案、时间线顺序）全部在 `data/case.ts` 中声明，不含逻辑；玩家进度（观察、收集、连接、排序、答题）全部在 store 中，不含案件真相。UI 组件只做渲染和派发，不做判定。

## 游戏状态字段

| 字段 | 类型 | 说明 |
|---|---|---|
| phase | `"before" \| "during" \| "after"` | 当前时间片 |
| observed | `Partial<Record<Phase, EvidenceId[]>>` | 按时间片记录的已观察物件 |
| collected | `EvidenceId[]` | 已记入手记的证据 |
| connected | `string[]` | 已完成的连接 ID |
| timelineOrder | `string[]` | 玩家排列的事件顺序 |
| timelineSolved | `boolean` | 时间线是否通过 |
| hintLevel | `Partial<Record<string, number>>` | 各主题已请求的提示级别 |
| answers | `Partial<Record<string, number>>` | 推理题的玩家选择 |
| gameFinished | `boolean` | 是否通关 |

持久化 key：`echoes-investigation-v4`，版本号 4。升级版本号会重置存档。

## 玩法流程

```
封面（Start Game / 继续游戏）
  → 案件回放（三幕）
  → 操作指南
  → 调查场景（三个时间片自由切换）
      ├─ 观察物件（按时间片记录）
      ├─ 收集证据（记入手记）
      ├─ 连接线索（五条预定义连接）
      ├─ 时间线重建（八个事件排序）
      └─ 最终推理（五道选择题）
  → 结局揭晓（逐段解释推理依据）
```

## 推理判定逻辑

全部为确定性比较，无 AI 参与：

- **连接解锁**：`link.required.every(id => collected.includes(id))`
- **时间线校验**：`playerOrder.join(",") === correctOrder.join(",")`
- **推理校验**：`deductionQuestions.every(q => answers[q.id] === q.answer)`
- **推理解锁条件**：`timelineSolved && connected.length >= 5`

## 已知限制

1. **素材权利未清查**：所有 AI 生成图片和背景音乐均标为 NEEDS REVIEW，不可直接商用发布。
2. **证据为文字小样**：E1—E7 的"原件"均为案件圣经批准的文字内容，尚无实物照片或录音。
3. **E4 时间证据为设计提案**：走纸记录方案未经工程核验，00:06 的精确时标未开放。
4. **无移动端实测**：竖屏提示已实现，但未在真实设备上测试触控。
5. **无自动化测试**：类型检查和生产构建通过，但无单元测试或 E2E 测试。

## 本地运行

```bash
npm install
npm run dev
# 打开 http://localhost:3000
```

生产构建：

```bash
npm run build
npm run start
```
