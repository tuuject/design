# Admin Template（apps/admin）

用法、路由、命令见 `apps/admin/README.md`；复制到别的仓库见 [consuming-koi.md](consuming-koi.md)。本文只记代码、类型和检查带不了的判断。其余的「为什么」都在代码注释里：改一个文件前先读它的注释，碰安全区、拖拽区、Electron 先读 `apps/admin/src/index.css` 和 `apps/admin/electron/main.ts` 的文件头。

## 约定

- **页面上只留帮用户操作的文字**（koi-design 的 Page text 规则）：`description` 只在标题说不清时用一行说「这是做什么的」，Field 的 `help` 只写填这一项要知道的（范围、单位、去向）。演示行为（不连服务器、刷新后还原、「模拟保存失败」）和组件示范要点写进 `apps/admin/README.md`，不写在页面上。
- **只用一次的样式直接内联**在 JSX 的 `css({ … })` 里；同一文件用到两次以上才放进顶部的 `const s = { … }`。
- **`routeTree.gen.ts` 入库**（TanStack Router 官方建议，它是运行时代码）：改路由时连它的 diff 一起提交，不手改。所以 typecheck 只跑 `tsc`：加了路由没跑过 dev，旧 tree 会让 `createFileRoute` 报错，不会悄悄过期。
- **表格行内操作是 rounded，不是 pill**：曾为「一个 surface 一种形状」统一成 pill，在行里显得太散，改回（规则在 `docs/spec/components/Table.md`）。
- **不要给 `Dialog` 换 key**：每次打开要重置表单时，把 key 给里面的表单（`OrderFormDialog.tsx`）；以打开状态挂载的 Dialog 会跳过进场动画。
- **不要动 Panda preflight 的列表 reset**（`ol, ul, menu { list-style: none }`）：`SectionNav` 这类无样式列表依赖它。要 marker 就交给 `Prose`，或在组件里恢复 `listStyleType`。
- **长页面用哪一层**：值是一整张 react-hook-form 表单、作为整体保存的页面用 `SectionedForm`（它已经渲染了 `SectionedPage`， dirty 计数、改动摘要、保存/放弃、跳到首个错误都在里面）；其余（页面 state、多张独立表单、列表内联编辑）用 `SectionedPage`，浮栏自己填。同一个文件不要同时 import 两者，`SectionedPage` 的文件也不要 import react-hook-form——`check-structure` 会拦，报错会说改哪里。

## 页面搜索

- **索引跟着语言重建**：`usePageIndex()` 在 `t` 变化时按当前 catalog 重新生成页面列表（标题、`nav.keywords.*`、分组名）和 fuse 索引；关键词每种语言各写一份，不要跨语言合并（中文关键词混进德语索引会带出奇怪的匹配）。
- **已知未覆盖**：标题和关键词混在一个查询里（「订单 导出」）搜不到，fuse.js 把整串当一个模式；分组名不参与匹配；三个字母的英文查询会带出不太相关的页（最相关的仍在第一）。没用真实输入法测过：组字中途值里带拼音字母时会短暂「无匹配项」，要处理得先让 CommandPalette 暴露组字事件。

## 多语言

模板是 Koi 的长文案、RTL 和复数压力测试场：简体中文（源语言、缺省）、English、Deutsch、العربية（RTL）。机制在 `src/lib/i18n.ts` 和 `src/locales/catalog.ts` 的注释里，`test/i18n.test.ts` 管键、复数、占位符和「组件里不留中文」。检查管不到的：

- **修在对的层**：德语超长、阿拉伯语方向不对时，先问是 Koi 组件的问题（回库里修）、模板布局的问题（改布局），还是译文的问题（改译文）。不靠缩字号、写死宽度、强制截断或把德语缩写来塞下。
- **方向只靠逻辑属性**：不写 `isRtl ? … : …`、不对页面 `scaleX(-1)`、不机械换 `row-reverse`。安全区和窗口按钮是物理边，`index.css` 把它们映射成 `--app-safe-start/end`、`--app-titlebar-*-start/end`，壳只读逻辑名。`check-logical-props` 默认也扫 `apps/admin/src`。指向「前进 / 出去」的图标用 `icons.tsx` 的 `directionalIcon`（Koi `Icon` 的 `mirrored`），对称或物理含义的不翻。
- **数据不翻译，文案翻译**：`mock/api.ts` 里的客户名、商品、助手配置是「服务器数据」，原样显示（不明方向的自由文本给 `dir="auto"`）；页面里写死的演示内容（客服对话、AI 回复）是模板自己的文案，进 catalog。mock 抛 `ApiError` 错误码，渲染时 `errorMessage()` 翻译；存错误对象，不存翻好的字符串，切语言才会跟着变。
- **技术串隔离**：订单号、完整时间戳（`formatDateTimeFull`）、URL、键名、模型 ID 放进 `TechText`（`<bdi dir="ltr">`），输入框给 `dir="ltr"`；数字、金额、短日期走 `lib/format.ts`，跟当前语言。
- **怎么验证**：`KOI_LANG=ar KOI_SHOTS_LABEL=ar pnpm shots:admin pages` 按语言截全部页面（`KOI_LANG` 设浏览器 locale 并预置 `koi-admin-language`）；切换不刷新页面，改了 `<html lang dir>` 的地方要实际切一次看。

## 已知缺口：布局与滚动

- **窄布局的「跳转到分区」在经典滚动条下不跳**（Windows、Electron；macOS 默认和手机没问题）：`SelectPanel` 底下的 Base UI Select 是 modal，`goToSection` 的滚动发生在锁滚动期间（滚的是 `<body>`），解锁时 Base UI 把 `html.scrollTop` 写回原值。要么让 `SelectPanel` 能传 `modal={false}`（`ChangeSummary` 的 Menu 就是这样），要么等弹层关完再跳，都要改库。
- 对话框开着时改窗口大小，关上后页面会挪一段（Base UI 在 resize 时先解锁再重锁）。
- 库里 Toast 的 viewport 固定离边 16px，不读安全区。
- 已安装 PWA 的 Window Controls Overlay 在 Windows 上，文档滚动条顶端仍在标题栏按钮下面（Electron 里由 `scrollbar.css` 处理）。

## Electron 壳

- **只把用户的显式主题选择同步进 `nativeTheme.themeSource`**：Windows 标题栏按钮的 hover 底色由 Electron 按 `nativeTheme` 取，不看 `titleBarOverlay.color`，所以它要和页面一致；但跟随系统时写进页面当前主题会钉死 `prefers-color-scheme`，页面再也跟不了系统（`main.ts` 的 `koi:theme` handler）。
- **抽屉顶部拖拽条带的 DOM 顺序**：Electron 按文档顺序合并 app region、后来的赢，portal 里全是 `no-drag`。条带要排在 NavMenu 后面（它的盒子盖住整个抽屉，排在前面会被抵消，Windows 上实测成了 `HTCLIENT`），又要排在关闭按钮前面（`MobileNav.tsx`）。
- **不要往 `minimumReleaseAgeExclude` 加豁免**：pnpm 11 默认开着 `minimumReleaseAge`（1 天，不是仓库配置），刚发布的 Electron 会被跳过；选一个过了冷却期的版本。
- **怎么验证**：浏览器里 `env()` 没有值，只能在 `<html>` 上覆盖 `--app-titlebar-*` / `--app-safe-*` 模拟。真窗口用 Playwright 的 `_electron.launch`（`args: ['electron/main.ts', '--dev']`，cwd `apps/admin`；测跟随系统要传 `colorScheme: null`），`navigator.windowControlsOverlay.getTitlebarAreaRect()` 读 overlay（加载后几百毫秒才有值）。预置 `koi-admin-ui` 时 `navLayout` 只能是 `'sidebar'` / `'horizontal'`（别的值让 `AppShell` 和侧边栏的判断对不上，看着像布局坏了），先 `goto` 一次、先改窗口尺寸再写。截窗口：macOS 用 `screencapture -l<id>`，Windows 在主进程用 `desktopCapturer`；Windows 命中测试发 `WM_NCHITTEST`。
- **还没做**：Linux 保留系统边框（平铺 WM 下怎么做未定）；没有打包（electron-builder / Forge）；Windows 上真鼠标的 hover 底色、Snap Layouts、双击标题栏没实测过（验证时没有交互桌面）。
