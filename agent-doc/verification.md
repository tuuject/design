# 验证

本页记录本仓库特有的验证手段。通用命令见 [AGENTS.md](../AGENTS.md) 的 Commands 一节。仓库没有单元测试；正确性靠静态检查、截图和对比。

## `pnpm check`（提交前必须通过）

依次运行，任一步失败即停：

| 步骤 | 检查什么 | 失败时 |
| --- | --- | --- |
| `pnpm codegen` | tokens 构建 + Panda codegen；构建里还会用运行时 kit 交叉校验内置 palette | 看报错里的 token 名 |
| `pnpm contrast` | 每套内置 palette × 两种主题下的全部 contrast pair | 改 role 引用的色阶档位，或加 pair 时选对档位（[tokens.md](tokens.md)） |
| `check-raw-colors.mjs` | 组件源码里的字面颜色 | 换成 role token |
| `check-raw-sizes.mjs` | 组件源码里的字面尺寸（`Npx`、`size={N}`、`sideOffset={N}`…） | 换成 token；web 专属的加 `// koi-web-only: <原因>` |
| `check-headless.mjs` | recipe 里的 Base UI 选择器 / 变量；公开 props 里的 Base UI 类型 | [headless.md](headless.md) |
| `check-core.mjs` | core 里的平台类型和导入；web 的 `<Name>Props` 是否建立在 `<Name>OwnProps` 上 | [core.md](core.md) |
| `check-logical-props.mjs` | `packages/react/src` 里的物理方向写法（`left`/`right`、`ml`/`mr`/`pl`/`pr`、`marginLeft`、`borderLeft*`、物理圆角、`textAlign: 'left'`、`side: 'left'`…） | 换成逻辑属性；确实要物理的加 `// koi-physical: <原因>`（[web-components.md](web-components.md#方向与长文案)） |
| `check-versions.mjs` | 四个 `@tuuject` 包是否锁步在同一版本 | 跑 `pnpm version:bump <major\|minor\|patch\|x.y.z>` |
| `check-dots.mjs` | 全仓库（`reference/` 除外）文本文件里的间隔号（`U+00B7`、`U+30FB` 及形近字符） | 并列元信息拆成多个元素用 gap 隔开；句子里用「，」「、」；注释里用 ` / ` 或逗号。内容自带的（译名、作品名）在那一行标 `koi-allow-dot: <原因>` |
| `pnpm typecheck` | 全部包的 tsc；tokens 包还会重跑构建和对比度检查 | |

已知盲区：`check-raw-sizes.mjs` 只认 `Npx` 和几种 JSX 数值属性，对象字面量里的裸数字（如 `{ sm: 16 }`）抓不到，review 时要留意。

## `pnpm lint`（提交前必须通过）

Biome 负责 lint 和格式，配置在根 `biome.json`。格式化风格与 `plasticwan` 一致：2 空格缩进、单引号、分号、尾逗号、行宽 120。`styled-system/`、`tokens/dist/`、`routeTree.gen.ts`、`reference/legacy-web/`、`shots/` 不参与检查。

- `pnpm lint` 只读，失败时按提示改；不要为了让规则通过而改 `biome.json` 里来自 `plasticwan` 的规则。
- `pnpm lint:fix` 会跑 `--unsafe` 修复，可能改语义（例如 `useExhaustiveDependencies` 会删依赖）；跑完看 `git diff`。
- 故意的例外（静态 skeleton 的 index key、headless 里的 label 渲染）用行内 `biome-ignore` 加原因，不要整条规则降级。

## 外部消费方验证

发布链路或 Admin 模板改动后，除 `pnpm check` 外还要证明 tarball 在仓库外能用：

1. `pnpm pack:packages`，得到 `.temp/packs/tuuject-koi-{tokens,core,react}-<version>.tgz`。
2. 在 `.temp/` 里建一个独立 workspace（自己的 `pnpm-workspace.yaml`，不要落进根 workspace），用 `file:` 安装 tarball；`koi-react` 依赖的 `koi-core` / `koi-tokens` 用 `overrides` 指到同一批 tarball，否则 pnpm 会去 registry 找未发布的包。
3. 消费方配置 `designSystem: '@tuuject/koi-react'`、`@layer reset, base, tokens, recipes, utilities;`、Panda PostCSS；跑 `panda codegen`、`vite build`。
4. Playwright 打开产物：浅色、`data-theme="dark"`、`data-palette="rose"`，至少检查一个 Button、Card、Input、Switch 和一条自定义 `css()`。
5. Admin 模板另做一次整包复制验证：只改 `panda.config.ts`、`postcss.config.cjs`、`tsconfig.json`、`package.json`，构建后登录 → dashboard。做法和已验证结果见 [consuming-koi.md](consuming-koi.md#已验证2026-11-01)。

## 视觉验证

- `pnpm shots [组件…]`：截每个 story 的浅色和深色，存到 `apps/storybook/shots/<组件>-<Story>_<主题>.png`。会自己启动 Storybook（端口 6199），跑完自动关闭。末尾打印 `No console errors.` 才算干净。
- `KOI_PALETTE=rose pnpm shots`、`KOI_FONT=chill pnpm shots`：其它配色 / 字体，文件名带后缀。
- `KOI_DIR=rtl pnpm shots`、`KOI_DIR=rtl KOI_PALETTE=rose pnpm shots`：RTL，文件名带 `_rtl`（和 palettes 后缀可叠加）。
- 截图脚本等的是 `#storybook-root > *` 的 `attached` 而不是 `visible`：有的 story 只有 portal 内容（一个单独的 Drawer / Dialog），根节点下面的那层没有盒子。
- Storybook 工具栏的「方向」切换 `<html dir>` 并把 story 包进 `DirectionProvider`；docs 页面不给 `<html>` 写方向，而是把 `dir`/`lang` scope 在 story 自己的包装上（一页多个 story 不会互相覆盖）。「语言」工具栏写 `<html lang>`（`auto` 跟随方向），德语 / 阿拉伯语 story 用 story 级 `globals` 固定它，portal 里的文案才按对应语言断字。
- story 可以给自己加 `koi-shot-<宽>x<高>` 标签（`Components/I18nStress` 的手机 story 是 `koi-shot-390x1500`），`shots.mjs` 会为它换视口：固定定位的 Dialog / Drawer / Toast 跟随视口，不是 story 的盒子。用标签而不是 story 参数，因为脚本只拿得到 Storybook 的 index（里面有 tags，没有 parameters）。
- `Components/I18nStress` 用真实德语 / 阿拉伯语长文案在桌面 / 平板 / 手机下压测组件；`Components/RtlProbe` 是下面 `pnpm rtl-check` 的探针。

## `pnpm record`

`apps/storybook/scripts/record.mjs`：截图看不出交互（键盘、焦点、筛选、动效），交互改动的验收材料是录屏。自己起 Storybook（端口 6199），跑完关掉；`KOI_BASE_URL=http://localhost:<端口>` 改为对着已在跑的 Storybook 录（baseline worktree 的改前版本、用户自己开的 6006），同一份场景就能录改前和改后。

- 场景文件：`apps/storybook/scenarios/<名字>.mjs`，默认导出 `{ name, story, viewport?, steps: async ({ page, pause }) => {} }` 数组，`story` 是 story id（`components-commandpalette--default`），`steps` 用 Playwright 操作页面。能便宜地断言就断言（对话框已卸载、焦点回到触发按钮、`location.hash` 变了），行为坏了要让这次运行失败，而不是只在视频里看着不对。场景文件入库，下次改同一组件时复用。
- 产物：`.temp/recordings/<文件>-<场景>_<主题>.webm`，外加最后一帧的 png；`KOI_RECORD_OUT` 换目录。`KOI_THEME=dark` 录深色。
- 某一步失败或页面有 console error 时退出码 1，末尾列出失败项。
- 录屏由 QA subagent 来写场景和跑（`tuu-create-feature` 的 `references/ui-acceptance.md`），实现者自己只走顺利路径。

## `pnpm rtl-check`

`apps/storybook/scripts/rtl-check.mjs`：截图看不出来的行为，用 Playwright 断言。自己起 Storybook（端口 6199），跑完关掉。

- 浮层对齐：Popover / Menu / SelectPanel 的 `bottom-start` 必须对齐触发器的**行内起始边**（LTR 左、RTL 右），面板明显宽于触发器、两侧都有空间（碰撞规避没法把错的翻成对的）。三种模式：文档 LTR、文档 RTL（`<html dir>` + provider）、**LTR 文档里的 RTL 子树**（`dir` 在包装上 + provider）。最后一种专门抓「positioner 没拿到方向」。
- Drawer `side="start"` / `"end"` 在两种方向下贴哪条边。
- 一行里 Button 36 / Tag 28 / Badge 22，旁边是更高的 Textarea（`align-items: stretch` 不应把它们拉长）。
- 一个 40 字符复合词放进 240px 宽的行：控件不能溢出（回到 `overflowWrap` 与 min-content 的坑）。

探针 story 是 `Components/RtlProbe`，脚本读它上面的 `data-koi-probe` 属性，改探针时两边一起改。
- 任何视觉改动之后都要**真的打开 PNG 看**，不能只看命令有没有报错。

### 像素比对（重构必须做）

重构应当不改变外观。做法：

1. 在改动之前，用当前 HEAD 截一套基线，复制到 `.temp/shots-base/`。代码已经改了的话，在 `../design.worktrees/baseline/<feature 名>` 建一个钉在合并基点的 detached worktree，装依赖后在那里截，截完 `git worktree remove`（做法见 `tuu-create-feature` 的 `references/ui-acceptance.md`）。不要在当前 worktree 里 `git stash` 或切回旧提交，会打乱进行中的改动。
2. 改动后重新 `pnpm shots`，逐张比较：`compare -metric AE <基线> <新图> null:`（ImageMagick；输出 0 表示逐像素相同）。
3. 有差异时：`compare … -compose src <diff.png>`，再 `magick <diff.png> -trim info:` 定位差异区域。

**已知会抖动的截图**（同一份代码连截两次也会不同，因为截图时动画还在跑）：`Spinner-*`、`Button-Shape-and-size_*`（里面有 loading spinner）、`Tabs-Example_*`（指示条在滑动）。只有这些出现小差异时视为通过；其它任何一张有差异都要解释清楚。

### CSS 比对

改 recipe 或 tokens、预期 CSS 不变或只有局部变化时：

```sh
npx panda cssgen --outfile .temp/before.css   # 改动前
npx panda cssgen --outfile .temp/after.css    # 改动后
cmp .temp/before.css .temp/after.css
```

有差异时按 `;` 拆行、排序后再 diff，只看真正变化的声明。`packages/tokens/dist/` 不进 git，要比较生成物，同样在改动前后各构建一次。

## Native 验证

目前还没有 Expo 应用，所以只能在 Node 里验证 config：在 `packages/native` 下写个临时脚本，用 `npx tsx <脚本>` 运行，检查 `koiConfig.themes` 的名字和 key 数量、几个颜色和 token 的取值，以及 `koiConfig.getCSS()` 生成的变量。有了 Expo 应用以后（[plan.md](plan.md)）：

- web 版 Storybook（react-native-web）截图，和 `@tuuject/koi-react` 同名 story 逐像素比对，确认两种渲染一致；
- iOS 模拟器 / Android 真机检查：毛玻璃、阴影、字体、按压反馈这些 web 截图看不出来的东西。

## 结果记录

最终回复要区分三类结果：

- **已通过**：例如“`pnpm check` 全部通过；全量截图逐像素比对，只有已知会抖动的几张有差异”。
- **已执行但被既有问题阻塞**：写出具体错误，并说明它和本次改动无关。
- **未执行**：说明原因，不要写成通过。
