# Native 组件（`@tuuject/koi-native`）

Expo 应用（iOS、Android、Expo web）用的 Koi，基于 Tamagui。和 `@tuuject/koi-react` 共享 tokens 与 core，**不共享渲染代码**：web 实现只作参考。现在只有 Tamagui config（用法见 `packages/native/README.md`），组件还没开始（[plan.md](plan.md#phase-3react-native)）。第一个消费方是 Bilisound（接入暂缓，计划在 Bilisound 仓库）。

## Config 的坑

- `declare module '@tamagui/core'` 一个应用只能有一份。应用自己也有 Tamagui config 时，两个声明会冲突，接入时要合并。
- 组件尺寸不在 config 里：直接用 `@tuuject/koi-tokens/dimensions` 的 `components`。

## 写一个 native 组件

1. **读**：spec 和 web recipe（`packages/react/src/recipes/<name>.ts` 是最全的数值和状态清单）。
2. **props**：core 的 `<Name>OwnProps<GestureResponderEvent>` + Tamagui / RN 的 props。表单接线等 web 专属 props 不搬。导出的类型里不出现 Tamagui 类型：`scripts/check-headless.mjs` 只扫 web，这条靠自觉。
3. **值**：颜色用主题 key（`$textMuted`），共享尺寸用 token（`$control-md`、`$3`），组件尺寸用 `components.<组件>.<部件>`。不写字面量。文案用 core 的 `strings`；`StringsProvider` 只在 web 包里，native 要覆盖时自己包 context 或用 `createStrings()`。
4. **行为**：优先用 Tamagui 的 headless 包（switch、checkbox、radio、dialog、select、tooltip、toast 等），自己只管样式；用前先读它的 API。
5. **验证**：截图和 `@tuuject/koi-react` 对比，加真机检查（[verification.md](verification.md)）。

## web → Tamagui，不直观的部分

| web | native |
| --- | --- |
| `compoundVariants` | **没有**。用 variant 函数 `(val, { props }) => ({…})` 读其它 props |
| slot recipe | 每个 slot 一个 `styled()` 组件 |
| `state.checked` / `state.selected` 等 | 由 props 驱动的 variant |
| `state.entering` / `state.exiting` | `enterStyle` / `exitStyle` + `AnimatePresence`；动画驱动由应用传入 |
| `_hover` | `hoverStyle` 只在有指针的设备上生效；触屏上 Tooltip、NavMenu flyout 要换交互（长按、原生 tabs / drawer） |
| 按压波纹、Link 箭头基线、Tag 伪元素点击区（都标 `koi-web-only`） | 平台自己的按压反馈；点击区用 `hitSlop` |
| `backdrop-filter` 毛玻璃 | `expo-blur` 的 `BlurView`，上面铺半透明的 role 颜色 |
| Skeleton 全页同步的 shimmer（`background-attachment: fixed`） | 做不到原样：用一个共享动画值驱动全部占位 |
| CSS 阴影 | iOS 用 `shadow*`，Android 用 `elevation`，分平台写 |
| ChillRoundF 的 `unicode-range` 子集 | 要完整字体文件（CJK 很大），或用系统字体 |
| 原生 `<select>` | 没有对应，可能并入 SelectPanel（待定） |
| `Icon` 的 `IconData` | 同一份数据，用 `react-native-svg` 的 `SvgXml` 渲染，`color` 给 currentColor |
