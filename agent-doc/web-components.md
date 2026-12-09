# Web 组件：检查抓不到的坑

`pnpm check` 已经管住目录结构、导出、recipe 注册、token 用法、headless 边界和物理方向属性；这里只记它看不出来、又真踩过的东西。外观和交互以 `docs/spec/components/<Name>.md` 为准。

## Panda

- 所有 recipe 的 variant 都输出到同一个 `@layer recipes.variants`，**按 variant 名字母序**排，不按声明顺序。两个 variant 设同一属性时字母序靠后的赢；要覆盖就写进 `compoundVariants`（更后的 layer），哪怕只有一个条件。
- `base` 里的条件选择器也不按书写顺序输出（`_disabled` 会排在 `&[aria-busy=true]` 后面）。靠特异性取胜（`&[aria-busy=true]:disabled`），别靠顺序。
- 改变某个 variant 填充色的 hover / 状态规则写在那个 variant 里，不写在 `base`：variant 在更后的 layer，`base` 的 hover 再具体也会输给 variant 的普通 `bg`。
- 用模板字符串拼的计算 key（`` [`&${state.checked}`] ``）要加 `as const`，否则 typecheck 报的是一条看不懂的索引签名错误。
- Panda 不从 `.mdx` 提取 `css()`：docs 页面的样式写在 `.tsx` 里，并包在 `<Unstyled>` 里，否则 Storybook 的 docs 样式会渗进去。
- 看完整生成的 CSS：`npx panda cssgen --outfile .temp/<name>.css`（没有对应的 pnpm 脚本）。升级 Panda 后跑 `pnpm codegen`（带 `--clean`），以免旧的 `.mjs` 遮住新的 `.js`。
- reduced-motion 总开关是 `global-css.ts` 里 `@layer base` 的 `!important`。带 `!important` 时 layer 顺序反转，recipe 怎么写都盖不过它；必须保持动画的组件（Spinner）要从那条规则的选择器里排除。

## Base UI

- `Tabs.Indicator` 在测量完 tab 之前用 `hidden` 属性藏自己，所以它的 recipe 永远不能设 `display`。
- slot recipe 组件给 consumer 一个 `classNames?: SlotClassNames<<Name>Slot>`（key 是 slot 名，不含 `root`）；`className` 永远落在根元素上。原子组件和组合式组件（Table）不加。

## 方向与长文案

- transform 和渐变没有逻辑写法：用 `&:dir(rtl)` 覆盖（Switch 滑块、Drawer 滑入），不要在组件里判断语言。
- **portal 里的浮层**（Popover、Menu、SelectPanel、Tooltip 的 Positioner，Dialog、CommandPalette、Drawer、Toast 的 Viewport）要用 `useDirectionAttr()` 把方向写到那个元素上。Floating UI 读的是 positioner 自己的 `direction`，漏了它，「LTR 文档里的 RTL 子树」会按 LTR 对齐。`pnpm rtl-check` 专门测这个。
- 只有方向性图标（chevron、arrow）标 `mirrored`；关闭、勾选、搜索、logo 永不镜像，也不要镜像整个容器。
- 会被长文案撑开的地方给 `minHeight` 加 `height: fit-content`（否则 flex 行的 `stretch` 会把它拉高）；flex 子项里的文字槽要 `minWidth: 0`，内容自适应的盒子（Badge、Tag）用 `overflowWrap: 'anywhere'`，`break-word` 不改变 min-content。
- 只有面包屑、Select 的值、NavMenu 品牌这类单行省略，并补 `title`；其它文字都换行。表格单元格是 `nowrap` + 容器横向滚动。
- 应用渲染的 API key、URL、路径用 `<bdi dir="ltr">`（只写 `unicode-bidi: isolate` 不够，开头的斜杠会跑到末尾）。
