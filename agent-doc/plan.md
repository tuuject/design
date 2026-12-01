# 计划与状态

Koi 的阶段计划。状态只在本页维护；完成项的结论同时写进对应主题文档，本页只留一行和日期。

| 阶段 | 状态 |
| --- | --- |
| Phase 0：工具链跑通 | 完成（2026-10-08） |
| Phase 1：移植 web 组件 | 完成（2026-11-04，NavMenu 收尾） |
| Phase 2：打包与文档 | 进行中 |
| Phase 3：React Native（`@tuuject/koi-native`） | 进行中：基础设施完成，组件未开始 |
| Phase 4：同步回设计 artifact | 未开始 |

## 进行中的 epic

- [surowan Admin 重写：组件缺口](plans/surowan-admin-epic.md)：库侧 E1–E5 完成（2026-11-04）；E6 应用层组件在 surowan 仓库，随重写进行。
- [Admin Electron：Windows 版](plans/admin-electron-windows.md)：完成（2026-11-05），结论在 [admin.md](admin.md) 的「Electron 壳」。

Phase 0–1 的逐组件记录（每个组件相对 legacy 的 API / 行为决定）归档在 [web-port-record.md](web-port-record.md)。

## Phase 1 收尾

- [x] **NavMenu**（2026-11-04，移植）：最后一个没移植的组件，spec 在 `docs/spec/components/NavMenu.md`。竖版用 Base UI `Collapsible` 就地展开（`--collapsible-panel-height` 动 height），横版和折叠 rail 用 Base UI `Menu` 弹面板（二级再 `SubmenuRoot` 向右级联），靠近窗口边缘的翻转交给库的 Positioner；面板共用 `floatingPanel` 的 positioner / popup，行仍是 NavMenu 自己的 36px / radius-xl。`navPath()` 放 core 算当前项的祖先链，竖版据此自动展开、父项加粗。admin 模板的 `nav-item.ts` / `NavItemButton` / `NavGroupItem` / `NavFlyout` 四分实现随之删除，见 [admin.md](admin.md)。
- 移植期间另外加的新组件（Base UI 做起来便宜、spec 列为 "not included"）：Menu、Popover、Drawer、Empty、DropZone、Slider、MapEditor / SetEditor。可搜索的 Combobox 已经以 `SelectPanel searchable` 存在。
- [x] **Table / DataTable**（2026-10-16，新组件，非移植）：从 admin 模板挪进库。两层：`@tuuject/koi-react/table` 的 parts（原生 table 元素，props 全透传；`TableHeaderCell` 的 `sort` / `onSort` 与 TanStack Table 的 `getIsSorted()` / `getToggleSortingHandler()` 同形）和 `@tuuject/koi-react/data-table` 的 `DataTable`（columns + rows + loading + empty）。不依赖 headless 库，选中行用 Koi 自己的 `data-koi-selected`。Storybook 里有 TanStack Table v9 的接法。**native 版暂缓**（core 里的 `Table*OwnProps` 已经平台无关，到时直接建在上面）。
- [x] **ChatBubble**（2026-10-24，新组件，非移植）：聊天 / 评论消息气泡。`side: 'received' | 'sent'`（默认 `received`：`surface-muted` 底 + `text`；`sent`：`action` 底 + `on-action`），`radius-xl` 12px、锚角（received 左下 / sent 右下）收到 `radius-sm`，`max-width` 480px 断行。对齐、头像、时间戳由应用排版，组件只是气泡本身；无文案、无事件，不依赖 headless 库。用的原子 recipe（`defineRecipe`），注册在 `recipes` 而不是 `slotRecipes`——放错一边会变成空 slot recipe，`base` 整个丢失。颜色组合（`text/surface-muted`、`on-action/action`）都是 `contrast-pairs.json` 里已有的 pair。**native 版暂缓**（core 的 `ChatBubbleOwnProps` 平台无关，到时直接建在上面）。
- [x] **Prose**（2026-10-25，新组件，非移植）：渲染好的富文本（markdown、CMS HTML）的长文排版，照搬博客 `MarkdownBody.astro`（Tailwind Typography `prose` + `prose-slate` + Koi 的覆盖）。内部所有字号、间距都是 em（按博客 16px 下的 px 值、除以落在的那个元素的字号），`size: 'sm' | 'md'`（14 / 16px）只设根字号，consumer 自己设 font-size 也一样等比缩放；只有线宽（hairline、`prose.quote-rule` 4px、`prose.head-rule` 2px、`prose.kbd-depth` 3px）是固定 px，进了 `component.prose`。新 role：`prose-text`、`code-block-bg`、`code-block-text`。选择器用 `.koi-prose :where(el)` 保持一个 class 的特异性，上下文覆盖（`pre code`、`h2 + *`）写普通选择器靠特异性取胜，首尾子元素的 margin 归零放进 `size` variant（后面的 layer）；`koi-not-prose` 里的内容不受影响。链接样式与 Link 共用 `recipes/link.ts` 的 `linkStyle`。admin 的 `Markdown.tsx` 已改用它。**native 版暂缓**：em 比例目前只在 recipe 里，native 要做 markdown 渲染时再决定是否收进 tokens。

- [x] **Breadcrumb / PageHeader**（2026-11-04，新组件，非移植）：从 admin 模板挪进库的两个页面骨架件。`Breadcrumb` 吃 `items`（`label` / `href` / `current` / `onSelect`），根是 `<nav aria-label>` 包一个 `<ol>`，祖先用 `Link variant="plain"`，当前页是加粗的 `text` 加 `aria-current="page"`，分隔符是 14px 的 `ChevronRightIcon`（`aria-hidden`）；根、列表和每一级都 `min-width: 0` 加省略号，深路径不会把顶栏撑宽。路由留在应用：`onSelect` 拿到 `{ reason: 'link-press', event, cancel }`，普通左键自己 `preventDefault()` 后导航。`PageHeader` 是 `h1` + `description` + `info`（标题旁的说明标记）+ `actions`（页面级控件，右侧、放不下时换行）；根自己是 container，窄于 ~30rem 时 `actions` 落到标题块下面一行，看的是标题自己的宽度而不是视口。模板的 `components/PageHeader.tsx` 删除，`app-shell/Breadcrumbs.tsx` 只留路由适配，见 [admin.md](admin.md)。
- [x] **Tabs 窄屏溢出**（2026-11-04）：轨道 `overflow-x: auto`（隐藏滚动条、`overscroll-behavior-x: contain`）、`max-width: 100%`，root `min-width: 0`；tab 仍 `flex-shrink: 0`，Base UI 的指示条把轨道的 `scrollLeft` 算进测量，所以白药丸跟着滚动停在当前 tab 上。280px 六个 tab 时轨道横向滚动，页面不再被撑宽，也不裁掉最后的 tab。spec 已补「Narrow screens」，Storybook 加了 `Narrow` story。
- [x] **Slider**（2026-11-04，新组件，非移植）：单拇指范围控件，Base UI `Slider`。`value` / `defaultValue`、`min` / `max` / `step`、`onValueChange` / `onValueCommitted`；可选 `label`、`showValue`、`formatValue`（同时作为 `aria-valuetext`）、`disabled`。轨道 6px、拇指 20px（`component.slider`），填充用 `control-checked`，无阴影；在 Field 里接上 label / help / error。Bilisound 的音量条可用。**native 版暂缓**（core 的 `SliderOwnProps` 已平台无关）。
- [x] **DropZone**（2026-11-04，新组件，非移植）：虚线文件投放区，点击、Space、Enter 打开选择器。core 放视觉 props（`title` / `description` / `icon` / `accept` / `multiple` / `disabled`），web 加 `onFiles(files: File[])`；校验和处理留在应用。拖入时边线 `control-checked`、底色 `action-subtle`。**native 版暂缓**（原生没有拖放，选择器回调到时另加）。
- [x] **MapEditor / SetEditor**（2026-11-04，新组件，非移植）：集合编辑器，一行一个条目，拖拽手柄、删除按钮、底部添加按钮。对外是 `{ key, value }[]` / `T[]` 数组，重复 key / value 保留并显示错误，不静默合并或去重；应用校验后自己转成 `Map` / `Set`。行身份在输入和排序时稳定（内部 id），父组件换数组时按 `keyEquals` + `valueEquals` / `equals` 匹配。core 放 `MapEditorOwnProps` / `SetEditorOwnProps`、`CollectionFieldRenderProps`（只给 `invalid`，不传错误文案）和 `hasDuplicate`；web 用 dnd-kit（`@dnd-kit/core` / `sortable` / `modifiers`）做 Pointer + Keyboard 排序，`sortable={false}` 时不渲染 DndContext 和手柄。两个组件共用一个内部 `CollectionEditor`（不公开）。**native 版暂缓**（dnd-kit 是 web 的）。admin 示例在 `/integration-settings`（请求头用 MapEditor、允许来源用 SetEditor）。
- [x] **CommandPalette**（2026-12-01，新组件，非移植）：模态的搜索框 + 命令 / 结果列表，样子照博客的站内搜索（顶部 64px 搜索行、浅底圆角行、高亮行填 `action`），遮罩直接用 Dialog recipe 的 `backdrop`（和 Dialog / alertdialog 同一块黑色 60%）。行为是 Base UI `Dialog` 里套一个 `inline` + `open` 的 Base UI `Autocomplete`（Base UI 文档里的 command palette 写法）：焦点留在输入框，方向键靠 `aria-activedescendant` 移动，第一行始终高亮（`autoHighlight="always"`）。`items` 是行或 `{label, items}` 分组，行有 `description` / `icon` / `keywords`（只参与匹配）/ `href` / `disabled`；`onSelect(item)` 后自动关闭，`href` 行渲染成 `<a>`，Enter 时 Base UI 调 `.click()`，所以键盘也会跟随链接。`filter={false}` + `query` / `onQueryChange` + `loading` 给应用自己搜（博客站内搜索）：loading 时 spinner 换掉搜索图标，空态文字先不出（留一行等高空白，面板不跳）。禁用行：Base UI 的 combobox 把 `disabledIndices` 写死为空，方向键会落到禁用行上（读屏能读到它和说明），所以不硬跳，高亮时画 `focus-ring` 内描边而不是填 `action`，Enter / 点击都不执行。面板上除输入框外的 mousedown 一律 `preventDefault`，焦点不会掉到 popup / listbox 上。loading 期间屏幕上的旧结果仍可选（选的是读者看到的那行），不想要就让应用在 query 变化时清空 `items`。QA 场景在 `apps/storybook/scenarios/command-palette.mjs`（`pnpm record command-palette`，16 个场景）。没做 `children` 渲染函数（SelectPanel 那种），需要富行时再加。新 token `component.command-palette`（`width` 672、`inset` 48、`search-height` 64），新文案 `commandPalette`、`commandSearch`，无新 contrast pair。行间距用 8px 而不是博客的 16px：命令多是单行，16px 太散。**native 版暂缓**（core 的 `CommandPaletteOwnProps` 已平台无关）。

## 国际化加固：RTL 与长文案（2026-11-05）

目标是让 Koi 自己不再假设「文案很短」和「阅读方向是 LTR」：Surowan Admin 要接 de-DE / ar 时，问题在组件层修掉，而不是每页打补丁。结论写进 [web-components.md](web-components.md#方向与长文案) 和 `docs/spec/README.md` 的 “Direction and text expansion”。

- [x] **`DirectionProvider`**（`@tuuject/koi-react`，同 `./direction` 子路径）：只做 context —— 转发 Base UI 的 direction provider，不渲染任何元素（第一版用了 `display: contents` 的 `<div dir>`，会改掉每个接入应用的 DOM，`#root > *`、`:first-child` 都受影响，已去掉）。`dir` / `lang` 由应用写在 `<html>` 或 RTL 区域的根元素上；portal 里的浮层用 `useDirectionAttr()` 把方向写到自己的 Positioner / Viewport。导出的 `Direction` 在 core（README 有示例）。
- [x] **placement 不做数字符翻转**：`placementOf()` 只把 `left` / `right` 改名成 `inline-start` / `inline-end`，`start` / `end` 原样交给 positioner —— Floating UI 会读 **positioner 自己的** `direction` 去镜像 top/bottom 的对齐，所以 Koi 只负责把方向放上去（Pull request review：先前在 `placementOf` 里翻了一次，文档 RTL 时被 Floating UI 再翻一次，`bottom-start` 反着对齐；`pnpm rtl-check` 会抓到）。
- [x] **`pnpm rtl-check`**（`apps/storybook/scripts/rtl-check.mjs` + `Components/RtlProbe`）：Playwright 断言浮层对齐（文档 LTR / 文档 RTL / LTR 文档里的 RTL 子树三种模式）、Drawer `start`/`end`、一行里 Button/Tag/Badge 的高度、40 字符复合词在 240px 里不溢出。
- [x] **逻辑属性**：Switch 滑块、Tabs 指示条（保持物理：Base UI 的测量是物理左偏移）、Progress 的不确定条（物理：动效不是行文）、Drawer、NavMenu（渐隐遮罩 + 缩进）、Toast、Table、Breadcrumb、Pagination 全部改逻辑或 `:dir(rtl)`；`scripts/check-logical-props.mjs` 进 `pnpm check`。
- [x] **Drawer 的 `side`**：`left` / `right` 保持物理含义（向后兼容，也符合「贴在屏幕某一边」的语义），新增 `start` / `end` 给跟随阅读方向的面板；默认仍是 `left`。记录在 `docs/spec/components/Drawer.md`。
- [x] **图标镜像**：`IconOwnProps.mirrored` + `global-css.ts` 的 `.koi-mirror`（`:dir(rtl)` 时 `scaleX(-1)`）；只有 `ChevronLeftIcon`、`ChevronRightIcon`、`ArrowRightIcon` 内置镜像。应用给自家方向性图标加同一个 prop。
- [x] **长文案**：按钮、Badge、Tag、菜单行、垂直 NavMenu 行、字段消息、Dialog / Toast / Alert / Card / Empty 文案改为换行 + 撑高（`minHeight` + `height: fit-content`，`overflowWrap: anywhere`、flex 文字槽的 `minWidth: 0`，必要时 `hyphens: auto`）；该截断的（面包屑、Select 的值、NavMenu 品牌）补 `title`。
- [x] **字体**：`sans` / `chill` 在 CJK 之后、`sans-serif` 之前加 `SF Arabic`、`Geeza Pro`、`Noto Sans Arabic`、`Tahoma`。逐字形回退，Latin / CJK 的渲染不变。
- [x] **压测**：Storybook 的「方向」工具栏 + `KOI_DIR=rtl pnpm shots`；`Components/I18nStress` 用真实德语 / 阿拉伯语（含 API key、URL、路径、JSON）在 1000 / 820 / 390px 下压测。
- [ ] **未做：native**。`Direction` 在 core，`IconOwnProps.mirrored` 也是平台无关的，但 Tamagui 侧还没有组件；native 做 RTL 时用它自己的 `I18nManager` 或 `direction` prop，图标镜像用同一套 prop。
- [ ] **未做：Admin 模板本身**。`apps/admin` 仍是中文 LTR；它接 i18n 时按 README 的例子加 `DirectionProvider` 与 `<html dir lang>`（Surowan 侧并行做）。
- [ ] **未做：`table.ts` 单元格换行**。表格仍是 `nowrap` + 容器横向滚动（spec 约定），长译文靠滚动而不是换行；要改就是一次独立的 spec 决定。
- [ ] **未做：断点进 tokens**。PageHeader 的容器查询仍是 `koi-web-only` 的 30rem 字面量。

## Phase 2：打包与文档

- [x] **发布方式**（2026-11-01）：用 Panda v2 的 `panda lib` + 消费方 `designSystem`，scope `@tuuject`，MIT。构建、消费方配置、版本规则和验证记录见 [publishing.md](publishing.md)。`@tuuject/koi-native` 暂不发布。
- [x] **外部仓库消费 + Admin 模板可复制**（2026-11-01）：npm 包消费（`designSystem`）和 `apps/admin` 复制清单写进 [consuming-koi.md](consuming-koi.md)。用 tarball 复制模板到临时仓库，Panda 2.1.2 + Vite 8 构建、登录 → dashboard 冒烟通过；同时修了 `FormField` 在 react-hook-form 7.91 下的类型问题。
- [ ] **motion 进 tokens.json**：现在在 `packages/tokens/scripts/motion.mjs`（文件头有 TODO）。native 的动画驱动也需要这些值。
- [x] **Storybook 取代 playground**（2026-10-10）：`apps/storybook`，Storybook 10。`Introduction.mdx` 是首页，每个组件有 autodocs 和 stories，工具栏切换主题 / 字体 / 配色，docs 页面跟随工具栏主题。`pnpm shots` 截每个 story。
- [ ] **Storybook 上线**：Cloudflare Workers 静态资源，`apps/storybook/wrangler.jsonc`（Worker `koi-storybook`，自定义域名 `components.design.tuu.run`）。Workers Builds 连 GitHub：root `/`，build `pnpm build:storybook`，deploy `pnpm deploy:storybook`（不能用 `pnpm --filter storybook deploy`，那会跑 pnpm 自带的 `deploy`）；Node 版本取自 `.nvmrc`，pnpm 取自 `packageManager`。还差 Cloudflare 后台操作：建 Worker、连仓库、设置 build watch paths（`apps/storybook/**`、`packages/**`、根配置），免得将来的 `apps/site`（design.tuu.run）触发它重建。
- [x] **Admin Template**（2026-10-16）：`apps/admin`，Rsbuild + TanStack Router + Zustand 的后台管理模板，`@tuuject/koi-react` 的综合集成示例。见 [admin.md](admin.md)。
- [x] **recipes 与 Base UI 解耦**（2026-10-13）：见 [headless.md](headless.md)。生成的 CSS 逐字节不变。
- [x] **公开 props 不暴露 Base UI 类型**（2026-10-13）：change callback 的第二个参数是 Koi 的 `ChangeDetails`。
- [x] **`@tuuject/koi-core`**（2026-10-14）：每个组件的 `<Name>OwnProps`、文案、纯函数。见 [core.md](core.md)。
- [x] **palette 可切换**（2026-10-14）：见 [tokens.md](tokens.md#palettes)。
- [x] **组件尺寸进 tokens**（2026-10-15）：见 [tokens.md](tokens.md#component-组)。
- 以后若做 Solid（Kobalte）：把 `recipes/`（连同 `headless.ts`）移出 `@tuuject/koi-react` 成为框架无关的包。届时的问题：Kobalte 的 presence 等 CSS animation 而不是 transition，也没有 "entering" 标记，`entering` / `exiting` 需要 Koi 自己设的属性或改成 keyframes。

## Phase 3：React Native

**已决定（2026-10-14）：Tamagui 2.4.x**，覆盖 iOS、Android 和 Expo web。理由：Bilisound 的下一个大版本（`apps/mobile-next`）全面用 Tamagui，Expo web 也经由它渲染。DOM web 应用继续用 `@tuuject/koi-react`，两边共享 `@tuuject/koi-tokens` 和 `@tuuject/koi-core`。

当时比较过的方案：

| 方案 | 优点 | 缺点 |
| --- | --- | --- |
| rn-primitives + NativeWind | 类 Radix 的 headless API | web（Base UI）和 native 用两套 headless 库 |
| **Tamagui**（选定） | web 与 native 一套组件，自带编译器 | 若用于 DOM web 会和 Panda + Base UI 冲突，所以只用于 Expo |
| 纯 RN + 样式层（Unistyles） | 依赖最少 | 无障碍和行为都得手写 |

已完成的基础设施：

- [x] props API 抽到 `@tuuject/koi-core`（2026-10-14）
- [x] palette 可在运行时切换，`createColors()` / `checkPalette()`（2026-10-14）
- [x] 组件尺寸全部进 tokens，`@tuuject/koi-tokens/dimensions`（2026-10-15）
- [x] `layer`（z-index）token（2026-10-15）
- [x] `@tuuject/koi-native` 的 `createKoiConfig()`：从 tokens 生成 Tamagui config（2026-10-15）

下一步（按顺序）：

1. **Expo 应用**：在本仓库新建一个 Expo 项目，展示 native 组件、跑 Storybook。名字和 Storybook 形式待定，见下方「未决事项」。
2. **首批组件**：Button、Switch、Dialog，与 `@tuuject/koi-react` 做截图比对。做法见 [native.md](native.md)。
3. **palette 自动修正**：用户自定义的 palette 没通过 `checkPalette()` 时，自动把色阶整体调深或调浅直到全部达标。现在只能由应用拒绝。Bilisound 的 classic palette 有 5 处不达标、red 有 1 处，它从封面取色生成的 palette 会经常踩线。
4. Bilisound 需要而 Koi 还没有的组件：Sheet / ActionMenu、Text / Heading、Stack 布局原语。

Bilisound 的接入计划和兼容性分析记录在 Bilisound 仓库的 `agent-doc/v3-plan/koi-design-system.md`（目前暂缓）。

## Phase 4：同步回设计 artifact

仓库上了 GitHub 之后，Claude 里的 Koi design-system artifact 可以从这里同步，让 artifact 里的视觉规范保持最新。

## 与 legacy 不兼容的默认值

- **图标改用 Font Awesome Free Solid**（2026-10-22）：Koi 不再自己画线性图标（24 网格、2.25 描边）。图标是 Iconify 格式的数据（`IconData`，`@tuuject/koi-core`），`@tuuject/koi-react/icons` 的 `Icon` 渲染；组件内置图标保留原来的导出名，只有表格排序的 `ChevronUpDownIcon` 换成 `SortIcon` / `SortUpIcon` / `SortDownIcon`。选 Iconify 格式是为了能混用其它图标集（Free 版图标有限）和手写 SVG。`components.icon.stroke` token 随之删除。
- **按钮默认 rounded**（2026-10-20）：Button、IconButton 的 `shape` 和 Pagination 页码默认从 `pill` 改成 `rounded`（`radius-lg` 8px）。legacy 默认 pill，要旧外观的页面（博客）在外层包 `<ShapeProvider shape="pill">`。Dialog footer、TableCell 仍自己提供 rounded。tab、tag、badge、Switch 不变，还是 pill。

## 未决事项

- **字体**：ChillRoundF 还是系统字体栈（`tokens.json` 当前用后者）。两种现在都能用：`<html data-font="chill">`（或 `koiSetFont('chill')`）把 `sans` 换成 ChillRoundF，Storybook 工具栏可切换，`KOI_FONT=chill pnpm shots` 截 ChillRoundF 版。
  - ChillRoundF 的 700 只比 400 粗一点，标题、label、按钮看起来远不如系统字体粗。
  - 系统字体没有加载成本；旧 playground 用 ChillRoundF 时要拉 13 个 woff2 子集。
  - native 需要完整字体文件（CJK 很大）。
  - legacy 的 `--font-sans` 从没真正用过 ChillRoundF（fonts.css 声明了字体但没人引用），所以 `reference/legacy-web/example.html` 也是系统字体，不能当 ChillRoundF 的参照。
- **Expo 应用的形式**：项目名（`apps/expo` 还是 `apps/native-showcase`）；Storybook 是浏览器里的 react-native-web 版（能接进 `pnpm shots` 与 `@tuuject/koi-react` 比对）加真机 showcase，还是只要真机版。倾向前者。
- **native 的动画驱动**：`createKoiConfig()` 不替应用选（react-native / reanimated / CSS）。Koi 的 `spring` 是 CSS 缓动曲线，物理弹簧驱动要另给参数。
- **media 断点**：tokens 里还没有。Bilisound 用 md 768 切换布局。
