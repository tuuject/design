# 验证：脚本之外要做的判断

`pnpm check` 是唯一的门：静态检查、单元测试、typecheck、Biome，CI 也跑它。每个脚本的用法写在它自己的开头注释里。下面是脚本替不了的部分。

## 看图

- 任何视觉改动之后都要**真的打开 PNG 看**（`pnpm shots <组件>`，浅色和深色都看），不能只看命令有没有报错。改了方向或长文案相关的东西，再看 `KOI_DIR=rtl pnpm shots` 并跑 `pnpm rtl-check`。
- 交互（键盘、焦点、筛选、动效）截图看不出来：写 `apps/storybook/scenarios/` 或 `apps/admin/scenarios/` 的场景，用 `pnpm record` / `pnpm record:admin` 录，能断言的就断言，让坏掉的行为使运行失败。场景随 PR 入库。

## 重构必须做像素比对

重构应当不改变外观。改动前截一套基线：代码已经改了的话，在 `../design.worktrees/baseline/<feature>` 建一个钉在合并基点的 detached worktree 去截，不要在当前 worktree 里 `git stash` 或切旧提交。改完逐张 `compare -metric AE <基线> <新图> null:`（0 = 逐像素相同）。

已知会抖动的截图（同一份代码连截两次也会不同）：`Spinner-*`、`Button-Shape-and-size_*`、`Tabs-Example_*`。只有它们有小差异时算通过；其它任何差异都要解释。

改 recipe 或 tokens 而预期 CSS 不变时，前后各跑一次 `npx panda cssgen --outfile .temp/<before|after>.css` 再 `cmp`。

## 汇报结果

区分三类：**已通过**（写出跑了什么）；**已执行但被既有问题阻塞**（写出错误，说明与本次改动无关）；**未执行**（说明原因，不要写成通过）。
