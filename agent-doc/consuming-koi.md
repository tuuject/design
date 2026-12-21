# 在另一个仓库里用 Koi

给只装 `@tuuject/koi-*` npm 包、没有 koi-ui 源码的仓库。发布侧见 [publishing.md](publishing.md)。

## 安装

`pnpm add @tuuject/koi-react @tuuject/koi-tokens`，加 `-D @pandacss/dev`。`@tuuject/koi-core` 随 koi-react 带进来。

联调没发布的改动：koi-ui 里 `pnpm pack:packages`，消费方把 koi-react、koi-tokens 写成 `file:` tarball，**并且**在 `pnpm-workspace.yaml` 里 override core 和 tokens 到同一批 tarball，否则 pnpm 会去 registry 找这两个依赖：

```yaml
overrides:
  '@tuuject/koi-core': file:../koi-ui/.temp/packs/tuuject-koi-core-<version>.tgz
  '@tuuject/koi-tokens': file:../koi-ui/.temp/packs/tuuject-koi-tokens-<version>.tgz
```

## Panda 配置

```ts
// panda.config.ts
export default defineConfig({
  preflight: true,
  designSystem: '@tuuject/koi-react',
  include: ['./src/**/*.{ts,tsx}'],
});
```

- 不要再加 `presets: ['@tuuject/koi-tokens/panda']`、recipes、`staticCss`，也不要把 `node_modules/@tuuject/koi-react` 加进 `include`：`designSystem` 已带 preset 和覆盖全部 class 的 buildinfo，重复会重复 tokens。
- CSS 入口写 `@layer reset, base, tokens, recipes, utilities;`。
- PostCSS 用 `@pandacss/dev/postcss`。dev server 可能从别的目录启动时，`configPath` / `cwd` 写成基于 `__dirname` 的绝对路径：Panda 按 cwd 解析 `configPath`。
- 在 CSS 之前 `import '@tuuject/koi-tokens/theme-init.js'`，或构建时内联进 `<head>`。主题切换走 `koiSetTheme`，不要混用 `.dark` class。
- 只用公开 subpath（`@tuuject/koi-react/button`），不 import 包里的 `src/`。

## 搬 Admin 模板

模板是 Vite 应用，不是组件包。从 `https://github.com/tuuject/design` 复制 `apps/admin`：

1. **照搬**：`src/`、`index.html`、`vite.config.ts`。`vite.config.ts` 的 `server` 块（固定 3000、`X-Koi-Checkout`）是 koi-ui 多 worktree 用的，换成自己的。`electron/`、`scenarios/`、`scripts/` 是 koi-ui 的工具，不搬。
2. **重写**：`panda.config.ts`（上面那份）；`postcss.config.cjs`（原文件指向 koi-ui 根目录的 config）；`tsconfig.json`（去掉 `extends` 和指向 `packages/react/styled-system` 的 `paths`）。
3. **package.json**：`workspace:*` 换成 npm 版本或 tarball，加 `@pandacss/dev`。
4. **换业务层**：`src/mock/api.ts`、登录账号、演示数据换成自己的 API；保留 `routes/`、`components/`、`nav.ts`、`stores/` 的分层。

- 模板从 `@tuuject/koi-react/styled-system/css` 导入 `css` / `cx`：这是已发布的 subpath，不用 alias。
- `apps/admin/src/components/app-shell/shared.ts` 的 `focusRing` 是库内 helper 的镜像（库没导出它），照抄。

## 从 Rsbuild + Tailwind 迁移

- 新建 Vite app 搬模板，带上旧 app 的 `server.proxy`、路由约定和 e2e 用例，功能对齐后再切入口。不要让 Tailwind 和 Panda 在同一页面管 reset / layers。
- i18n：内置文案默认简体中文，用 `@tuuject/koi-react/strings` 的 `StringsProvider` 覆盖。它必须包在 `ToastProvider` 外面，`strings` 传稳定的对象。RTL 语言同时设 `<html dir>` 和 `@tuuject/koi-react/direction` 的 `DirectionProvider`（`dir` 管 bidi 和逻辑属性，Provider 管弹层位置、方向键这类 CSS 表达不了的行为）。Admin 模板的 `components/LocalizedKoi.tsx` 和 `lib/i18n.ts` 是接 i18next 的现成示例。

## 验收

koi-ui 的 `pnpm check` 替代不了消费方自己的检查：

- `tsc` / build / e2e 通过；Panda codegen 没有 `design_system_buildinfo_stale`（见 [publishing.md](publishing.md#panda-版本)）。
- 浅色、深色、`data-palette="rose"`，桌面和手机宽度；登录、路由守卫、列表筛选、表单校验、弹窗、toast。
