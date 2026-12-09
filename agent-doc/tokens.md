# Tokens

`packages/tokens/src/tokens.json` 是唯一来源；每组输出到哪里，看 `packages/tokens/scripts/build.mjs`。

## 加一个 token

- 每个 token 都写 `usage`：它变成 Panda 的 description，是 agent 判断“该用哪个”的依据。`build.mjs` **不检查**，漏写不会报错。
- 只有一个组件用的尺寸进 `component` 组的对应组件下；几个组件共用的进共享组（`size`、`spacing`…）。
- 颜色 role 引用色阶（`{primary-700}`，带透明度写 `{primary-950 / 0.8}`），不写字面颜色，否则换 palette 时它不跟着变。
- 组件把一个 role 放到新背景上时，在 `packages/tokens/src/contrast-pairs.json` 加一对（格式见文件里的 `$comment`），再 `pnpm contrast`。
- 能从别的值算出来的，就在用的地方算，不另存 token。比如 Switch 滑块的移动距离 = 轨道宽 − 滑块 − 2 × 内边距。

## Palettes

- palette 在 Panda 里必须是 semantic token 上的 condition（`_paletteRose`），不能写进 `globalCss`：`globalCss` 输出在 `@layer base`，token 变量在 `@layer tokens`，选择器再具体也会输。
- palette 必须设在 `<html>` 上：role 变量在那里声明，`--colors-action: var(--colors-primary-700)` 在声明处就算好了，嵌套元素上再设 `data-palette` 改不到它。
- `build.mjs` 用 Node 的 `stripTypeScriptTypes` 加载 `src/palette-kit.ts`，拿运行时实现和构建期结果逐个比对。所以 kit 必须保持无 import、只用可擦除的 TypeScript（不能有 enum、namespace）。
- accent 选亮色：`accent-solid` 是 400 档配 950 档文字，按琥珀这种亮色设计。暗色 accent（如紫罗兰）对比度能过，视觉会变味。
- 用户自定义的 palette 先过 `checkPalette()`。没有自动修正，不达标只能由应用拒绝。

## Component 组

组件自己的尺寸只生成到 `dimensions` 的 `components`，**不做** CSS 变量或 Panda token：它们不分主题，也不给应用写样式用。web recipe 写 `toPx(c.switch.trackWidth)`，TSX 和 native 直接用数字。

## Motion

时长和缓动还在 `packages/tokens/scripts/motion.mjs`，没进 `tokens.json`。`build.mjs` 给 native 写的 `motion` 是另一份写死的值，改 `motion.mjs` 时一起改。
