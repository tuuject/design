# npm 发布

## 为什么用 `panda lib`

Panda v2 发库有三条路：

- 发源码 + preset，消费方把库加进 `include`：组件里传给 recipe 的 variant 是运行时值，扫不出全部变体，CSS 会缺。
- 发预构建 CSS：消费方拿不到 token 给自己的 `css()` 用，主题 / palette 条件也难接。
- **`panda lib` 产出 design-system manifest**（选它）：消费方写 `designSystem: '@tuuject/koi-react'`，Panda 加载 preset 和 buildinfo（每个 atom、每个 recipe 变体），不用 `presets`、`staticCss`，也不扫 `node_modules`。消费方配置见 [consuming-koi.md](consuming-koi.md)。

scope 是 `@tuuject`，因为 `@koi`、`@koi-ui` 在 npm 上都不可用。

## 源码 exports 与 publishConfig

工作区的 `exports` 指向 `src/*.ts`，HMR 和 `pnpm check` 都不用先 build；打 tarball 时 pnpm 换上指向 `dist` 的 `publishConfig.exports`。后者由 `scripts/sync-publish-exports.mjs` 生成：加子路径只改 `exports`，再 `pnpm build:packages`。

`packages/*/src` 的相对 import 一律带 `.js`（`./button.js`）。tsconfig 是 `Bundler` 解析，漏写不报错，但 tsc 输出的 ESM 在 Node 里解析不了。

## Panda 版本

- 消费方的 Panda 和 buildinfo 的 schema 对不上时，会按 manifest 的 `files` 重新抽取源码：能用，但报 `design_system_buildinfo_stale`。`files` 来自 `packages/react` 的 `lib` 脚本里的 `--files`，删了这条 fallback 就没了。
- 升级仓库里的 Panda 后，重跑 `pnpm build:packages` 并同步改 `@tuuject/koi-react` 的 peer range。不要只放宽 peer 不重建 artifact。

## 发布步骤

`pnpm publish:packages` 只做版本一致检查、构建和按 `latest` publish，其余要手动：

1. `pnpm version:bump <type>`（不升就发当前版本）。它只接受 `x.y.z`；预发布要手改版本，逐包 `pnpm --filter <pkg> publish --tag next`。
2. `pnpm check`。
3. 改过发布链路（exports、`panda lib`、`publishConfig`）时：`pnpm pack:packages`，确认 tarball 的 exports 指向 `dist`、类型齐全、`workspace:*` 已改写、`@tuuject/koi-react` 带 `styled-system/` 和 `dist/panda/`。再在 `.temp/consumer` 按 [consuming-koi.md](consuming-koi.md) 从 tarball 装一个 Vite 应用，build 后截图看浅色、深色、`data-palette="rose"`。
4. `pnpm publish:packages`。npm 账号要有 `@tuuject` scope 的发布权限。
