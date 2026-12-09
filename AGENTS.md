# Koi

Koi 是一个设计系统：`packages/tokens/src/tokens.json` 是所有数值和颜色的唯一来源；`@tuuject/koi-core` 放平台无关的 props、文案和纯函数；`@tuuject/koi-react`（Base UI + Panda CSS）给 DOM web，`@tuuject/koi-native`（Tamagui）给 Expo。`apps/storybook` 是文档和视觉测试台，`apps/admin` 是后台模板。

规则能写成检查的都已经在 `pnpm check` 里，报错会说怎么改。本文件只写检查管不到的事。

## 命令

- `pnpm check`：唯一的门（codegen、对比度、静态检查、单元测试、typecheck、Biome），提交前必须通过，CI 也跑它。改了 tokens、recipe 或 `panda.config.ts` 后先跑 `pnpm codegen`。
- 视觉改动：`pnpm shots <组件>`，然后**打开 PNG 看**浅色和深色；交互改动用 `pnpm record`；Admin 用 `pnpm shots:admin` / `pnpm record:admin`。做法见 [agent-doc/verification.md](agent-doc/verification.md)。
- `pnpm dev`（6006）和 `pnpm dev:admin`（3000）不会自己退出，不要裸跑。先跑 `pnpm dev:status` / `pnpm dev:admin:status`：
  - 0：用户自己开着，直接用；**不准 kill 或重启**，改了要重启才生效的配置就请用户重启。
  - 3：端口被另一个 checkout 占着，页面不是本分支的代码；不准 kill，停下来告诉用户。
  - 1：自己后台启动，用完 kill。
- 临时文件（截图、日志、脚本）放仓库根的 `.temp/`。

## 检查管不到的设计判断

- **尺寸**：基准 14px（`body`），`prose` 16px 只给长文阅读。控件三档 `control-sm` / `control-md` / `control-lg`，同一行的组件用同一档。
- **形状**：按钮默认 rounded（`ShapeProvider` 可整体换成 pill）；tab、tag、badge、Switch 永远是 pill；一组按钮只用一种形状。同心圆角：外框圆角 = 内部元素圆角 + padding。
- **深度**：靠半透明和模糊，不靠阴影；按钮永远是平的。
- **动效**：会移动的东西用 `spring`；贴视口边缘滑入的（抽屉、侧边面板）用 `out`，否则回弹会露出边缘后面的空隙。
- **对比度**：组件把某个 role 放到新背景上时，在 `packages/tokens/src/contrast-pairs.json` 加一对；`pnpm contrast` 只测登记过的对。
- **core 还是平台包**：native 也需要、含义相同的 prop 进 core；拿不准就放 core（以后移出 core 对某个平台是 breaking change，移进来不是）。
- **库里不放应用专属组件**：第二个真实消费方出现之前，它留在应用里。
- **文案**：组件文案是简体中文，来自 core 的 `strings`；内容里写用户的话，不写实现的话。代码注释、commit message、`docs/spec/` 用英文，`agent-doc/` 用中文正文加英文术语。
- 生成物（`packages/react/styled-system/`、`packages/tokens/dist/`）不手改，改源头再 `pnpm codegen`。

## 去哪找

| 想知道 | 看 |
| --- | --- |
| 组件应该长什么样、怎么交互（改组件前读） | `docs/spec/components/<Name>.md`、`docs/spec/README.md` |
| 用 Koi 设计或审查页面的视觉 | `koi-design` skill |
| Panda、Base UI、RTL 和长文案的坑 | [agent-doc/web-components.md](agent-doc/web-components.md) |
| 加 token、palette | [agent-doc/tokens.md](agent-doc/tokens.md) |
| Admin 模板的取舍和坑 | [agent-doc/admin.md](agent-doc/admin.md) |
| native、发布、在别的仓库消费 Koi | [agent-doc/native.md](agent-doc/native.md)、[agent-doc/publishing.md](agent-doc/publishing.md)、[agent-doc/consuming-koi.md](agent-doc/consuming-koi.md) |
| 未完成的工作 | [agent-doc/plan.md](agent-doc/plan.md) |

## Git

- 按 `tuu-create-feature`：feature 从 `origin/main` 开 worktree，PR 合回 `main`；不写 devlog。重构前后做像素比对（verification.md）。
- commit 标题是简短的英文祈使句，不加 Conventional Commits 前缀；正文写改了什么、为什么、怎么验证。一个组件一个 commit。
- 改了 `package.json` 的 `skills` 字段后跑 `pnpm skills:sync`。
