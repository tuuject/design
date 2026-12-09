# Koi

Koi 是一个设计系统：`packages/tokens/src/tokens.json` 是所有数值和颜色的唯一来源；`@tuuject/koi-core` 放平台无关的 props、文案和纯函数；`@tuuject/koi-react`（Base UI + Panda CSS）给 DOM web，`@tuuject/koi-native`（Tamagui）给 Expo。`apps/storybook` 是文档和视觉测试台，`apps/admin` 是后台模板。

规则能写成检查的都已经在 `pnpm check` 里，报错会说怎么改。本文件只写检查管不到的事。

## 命令

- `pnpm check`：唯一的门（codegen、对比度、静态检查、单元测试、typecheck、Biome），提交前必须通过，CI 也跑它。改了 tokens、recipe 或 `panda.config.ts` 后先跑 `pnpm codegen`。
- `pnpm dev`（6006）和 `pnpm dev:admin`（3000）不会自己退出，不要裸跑。先跑 `pnpm dev:status` / `pnpm dev:admin:status`：
  - 0：用户自己开着，直接用；**不准 kill 或重启**，改了要重启才生效的配置就请用户重启。
  - 3：端口被另一个 checkout 占着，页面不是本分支的代码；不准 kill，停下来告诉用户。
  - 1：自己后台启动，用完 kill。
- 临时文件（截图、日志、脚本）放仓库根的 `.temp/`。
- native、发布、在别的仓库消费 Koi：[agent-doc/native.md](agent-doc/native.md)、[agent-doc/publishing.md](agent-doc/publishing.md)、[agent-doc/consuming-koi.md](agent-doc/consuming-koi.md)。
