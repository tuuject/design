/**
 * The AI assistant page's showcase conversation. The replies are Markdown: each language keeps the structure, the
 * code spans, the URL's parameter names and the technical values exactly, and writes the prose its own way. Its
 * heading is `titles.agent`.
 */
export const agent = {
  assistantName: 'Koi 助手',
  turns: {
    filtersQuestion: '订单列表的筛选条件存在哪里？刷新以后还在吗？',
    filtersAnswer: `筛选条件全部存在 URL 的查询参数里，刷新、分享链接、浏览器后退都会原样还原。

### 支持的参数

- \`id\`：按订单号精确匹配
- \`customer\`：客户名包含匹配
- \`status\`：\`pending\` / \`paid\` / \`shipped\` / \`cancelled\`
- \`from\`、\`to\`：创建时间范围，格式 \`YYYY-MM-DD\`
- \`page\`、\`pageSize\`：分页，页大小只接受 10 / 20 / 50

\`\`\`text
/orders?customer=林&status=paid&from=2026-10-01&page=2
\`\`\`

筛选表单本身是手动的：要点「搜索」或按回车才写入 URL，避免每敲一个字就发一次查询。`,
    csvQuestion: '那把订单导出成 CSV，用 Excel 打开会乱码吗？',
    csvAnswer: `不会。导出时已写入 UTF-8 BOM，Excel 双击打开就能认出编码。

导入时有三个细节：

1. 按「订单号」upsert——已存在就更新，不存在就新增；
2. 坏行会跳过，处理完在 toast 里报告跳过了几行；
3. 表头第一行是字段识别的依据，列的顺序不重要。

> 导出的文件带 BOM，用「数据 → 从文本导入」时记得仍选 UTF-8，别让 Excel 再猜一次。`,
  },
};
