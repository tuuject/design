# 计划与状态

只记没做完的事；做完就删，结论进主题文档，经过留在 commit message。Phase 2（打包与文档）进行中，Phase 3（native）基础设施完成、组件未开始，Phase 4 未开始。

## Phase 2：打包与文档

- [ ] **motion 进 tokens.json**：现在在 `packages/tokens/scripts/motion.mjs`（文件头有 TODO），native 也要这些值。
- [ ] **Storybook 上线**：部署已配成 Cloudflare Workers Builds（`apps/storybook/wrangler.jsonc`，域名 components.design.tuu.run）。后台是否已连仓库、设好 build watch paths，仓库里看不出，未知。
- 若做 Solid（Kobalte）：`recipes/` 连同 `headless.ts` 移成框架无关的包；Kobalte 的 presence 等 CSS animation、没有 entering 标记，`entering` / `exiting` 要自设属性或改 keyframes。

## 国际化剩余

- [ ] **native**：`Direction`、`IconOwnProps.mirrored` 已在 core；Tamagui 侧用 `I18nManager` 或 `direction` prop 做 RTL。
- [ ] **Admin 模板**：仍是中文 LTR；接 i18n 时加 `DirectionProvider` 与 `<html dir lang>`。
- [ ] **表格换行**：`table.ts` 仍 `nowrap` + 横向滚动（spec 约定），要改需另做 spec 决定。
- [ ] **断点进 tokens**：没有 media 断点（Bilisound 用 md 768）；PageHeader 仍是 `koi-web-only` 的 30rem。

## Phase 3：React Native

选 Tamagui 2.4.x，只用于 Expo：Bilisound 下个大版本全用 Tamagui；它在 DOM web 上会和 Panda + Base UI 冲突。

1. **Expo 应用**：本仓库新建 Expo 项目，展示 native 组件、跑 Storybook（形式见未决事项）。
2. **首批组件**：Button、Switch、Dialog，与 web 截图比对（[native.md](native.md)）。
3. **palette 自动修正**：没通过 `checkPalette()` 的自定义 palette 整体调深或调浅到达标；Bilisound 的 classic 有 5 处、red 有 1 处不达标，封面取色常踩线。
4. Bilisound 要的：Sheet / ActionMenu、Text / Heading、Stack。

native 暂缓：Table、ChatBubble、Slider、CommandPalette 直接建在 core 的 OwnProps 上；Prose 的 em 比例只在 recipe；DropZone 原生没有拖放；MapEditor / SetEditor 靠 web 的 dnd-kit。

## Phase 4：同步回设计 artifact

Claude 里的 Koi design-system artifact 从本仓库同步视觉规范。

## Surowan Admin 重写

应用专属的组件不进库；要进库，先得有第二个真实消费方。

- [ ] **E6**（surowan 仓库，不阻塞库）：Chart（recharts + 色阶）、JsonView（跟随 `data-theme`）、Timeline、CopyButton、KVList、CursorList、TableShell（`Table` parts 组合展开行）。
- 暂不补：`Label` 独立导出（`Field` 已覆盖，出现第二处再导出）；Alert success tone（surowan 没有成功态）；Toast promise API（只用 success / error / info）。
- 仍未决：Chart 要不要 series token，第二个消费方出现再议。

## 与 legacy 不兼容之处

- **图标**：Font Awesome Free Solid，Iconify 格式，可混用其它图标集；排序图标换成 `SortIcon` / `SortUpIcon` / `SortDownIcon`。
- **按钮默认 rounded**（legacy 是 pill）：要旧外观就包 `<ShapeProvider shape="pill">`。
- **Dialog**：`onOpenChange(open)` 代替 `onClose`，没有 `inline`。

## 未决事项

- **字体**：ChillRoundF 还是系统字体栈（当前后者）。ChillRoundF 的 700 不够粗、要 13 个 woff2 子集，native 要完整 CJK 字体；legacy `example.html` 也是系统字体，不能当参照。
- **Expo 应用的形式**：项目名；Storybook 用 react-native-web 版（能接 `pnpm shots` 比对）加真机，还是只要真机。倾向前者。
- **native 的动画驱动**：`createKoiConfig()` 不替应用选；`spring` 是 CSS 曲线，物理弹簧要另给参数。
