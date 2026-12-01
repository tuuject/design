import arrowRightFromBracket from '@iconify-icons/fa7-solid/arrow-right-from-bracket';
import comments from '@iconify-icons/fa7-solid/comments';
import fileLines from '@iconify-icons/fa7-solid/file-lines';
import gear from '@iconify-icons/fa7-solid/gear';
import house from '@iconify-icons/fa7-solid/house';
import moon from '@iconify-icons/fa7-solid/moon';
import pen from '@iconify-icons/fa7-solid/pen';
import user from '@iconify-icons/fa7-solid/user';
import {
  Button,
  type CommandGroup,
  type CommandItem,
  CommandPalette,
  type CommandPaletteProps,
  Icon,
} from '@tuuject/koi-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { fn } from 'storybook/test';

const commands: CommandGroup[] = [
  {
    label: '页面',
    items: [
      { value: 'dashboard', label: '仪表盘', icon: <Icon icon={house} />, keywords: ['dashboard', 'home'] },
      { value: 'posts', label: '文章', icon: <Icon icon={fileLines} />, keywords: ['posts'] },
      { value: 'comments', label: '评论', icon: <Icon icon={comments} />, keywords: ['comments'] },
      { value: 'users', label: '用户', icon: <Icon icon={user} />, keywords: ['users'] },
      {
        value: 'settings',
        label: '站点设置',
        description: '站点名称、域名、评论审核与通知邮件',
        icon: <Icon icon={gear} />,
        keywords: ['settings'],
      },
    ],
  },
  {
    label: '操作',
    items: [
      { value: 'new-post', label: '写文章', icon: <Icon icon={pen} />, keywords: ['new', 'post', '新建'] },
      {
        value: 'theme',
        label: '切换深色模式',
        description: '只改这台设备上的显示，不影响访客',
        icon: <Icon icon={moon} />,
        keywords: ['dark', 'theme', '主题'],
      },
      {
        value: 'logout',
        label: '退出登录',
        description: '正在保存草稿，稍后再试',
        icon: <Icon icon={arrowRightFromBracket} />,
        disabled: true,
      },
    ],
  },
];

type Args = Partial<CommandPaletteProps<CommandGroup>> & { initialOpen?: boolean };

function Commands({ initialOpen = false, ...args }: Args) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <>
      <Button color="secondary" variant="outline" onClick={() => setOpen(true)}>
        打开命令面板
      </Button>
      <CommandPalette items={commands} {...args} open={open} onOpenChange={setOpen} />
    </>
  );
}

// The blog's site search: the app searches on its own (`filter={false}`) and passes the results in.
const posts: CommandItem[] = [
  {
    value: 'hello-koi',
    label: '你好，Koi',
    description: 'Koi 是一个基于 Astro 的博客主题：圆润的按钮、毛玻璃、天蓝色的操作和琥珀色的链接。这篇讲讲它的由来。',
  },
  {
    value: 'markdown-style-guide',
    label: 'Markdown Style Guide',
    description: '标题、列表、引用、代码块与表格在 Koi 里的样子，写文章之前可以先来这里对照一下。',
  },
  {
    value: 'astro-content-collections',
    label: '用 Astro 的内容集合管理文章',
    description: '把文章放进 content collections 之后，frontmatter 有了类型检查，标签页和归档页也能直接生成。',
  },
  {
    value: 'dark-mode',
    label: '深色模式是怎么做的',
    description: '在 <head> 里先读出主题再渲染，页面加载时就不会先白后黑地闪一下。',
  },
  {
    value: 'chill-round-font',
    label: '寒蝉全圆体的子集化',
    description: '把字体切成 121 个 unicode-range 子集，浏览器只下载页面上用到的那几片。',
  },
  {
    value: 'site-search',
    label: '给静态博客加上全文搜索',
    description: '构建时生成索引，浏览器里用 Web Worker 查询，不需要服务器，也不拖慢页面。',
  },
].map((p) => ({ ...p, icon: <Icon icon={fileLines} />, href: `#post-${p.value}` }));

function searchPosts(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return [];
  }
  return posts.filter((p) => `${p.label} ${p.description}`.toLowerCase().includes(q));
}

function SiteSearchDemo({
  initialOpen = false,
  initialQuery = '',
  initialLoading = false,
  ...args
}: Partial<CommandPaletteProps<CommandItem>> & {
  initialOpen?: boolean;
  initialQuery?: string;
  initialLoading?: boolean;
}) {
  const [open, setOpen] = useState(initialOpen);
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState(() => (initialLoading ? [] : searchPosts(initialQuery)));
  const [loading, setLoading] = useState(initialLoading);
  // Only the latest search may write its results: an older, slower one must not overwrite them.
  const latest = useRef(0);

  const search = (next: string) => {
    setQuery(next);
    const id = ++latest.current;
    if (!next.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      if (id === latest.current) {
        setResults(searchPosts(next));
        setLoading(false);
      }
    }, 500);
  };
  const openChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      search('');
    }
  };

  return (
    <>
      <Button color="secondary" variant="outline" onClick={() => setOpen(true)}>
        搜索文章
      </Button>
      <CommandPalette
        label="搜索文章"
        placeholder="输入搜索关键词"
        emptyText={query.trim() ? '没有找到相关的文章' : '输入关键词，搜索全部文章'}
        {...args}
        items={results}
        filter={false}
        query={query}
        onQueryChange={search}
        loading={loading}
        open={open}
        onOpenChange={openChange}
      />
    </>
  );
}

const meta = {
  title: 'Components/CommandPalette',
  component: CommandPalette,
  argTypes: {
    open: { control: false },
    onOpenChange: { control: false },
    items: { control: false },
    emptyText: { control: 'text' },
  },
  args: {
    open: false,
    onOpenChange: () => {},
    onSelect: fn(),
    items: commands,
  },
  render: (args) => <Commands {...(args as Args)} />,
} satisfies Meta<typeof CommandPalette<CommandGroup>>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Commands in groups. Type to filter by label or the hidden keywords (「dark」 finds 切换深色模式); ↑ ↓ move, Enter runs, Esc closes. */
export const Default: Story = {};

/** Open on load. scripts/shots.mjs screenshots the whole viewport for stories tagged `shot-viewport`. */
export const Open: Story = {
  tags: ['shot-viewport', '!autodocs'],
  render: (args) => <Commands {...(args as Args)} initialOpen />,
};

/** Filtered by a keyword that's never shown: 「主题」 matches 切换深色模式. */
export const Filtered: Story = {
  tags: ['shot-viewport', '!autodocs'],
  args: { defaultQuery: '主题' },
  render: (args) => <Commands {...(args as Args)} initialOpen />,
};

/** Nothing matches: the empty text takes the list's place. */
export const NoMatches: Story = {
  tags: ['shot-viewport', '!autodocs'],
  args: { defaultQuery: '不存在的命令' },
  render: (args) => <Commands {...(args as Args)} initialOpen />,
};

/** On a phone: the panel fills the width less the 16px gutters, and still sits near the top. */
export const Phone: Story = {
  tags: ['shot-viewport', '!autodocs', 'koi-shot-390x844'],
  render: (args) => <Commands {...(args as Args)} initialOpen />,
};

/**
 * The blog's site search. The app searches on its own (here a fake 500ms search) and passes the results with
 * `filter={false}`; `loading` swaps the search icon for a spinner. Each result is a link (`href`), so Enter on the
 * highlighted one follows it too. The empty text changes with the query: a prompt before typing, "not found" after.
 */
export const SiteSearch: Story = {
  render: (args) => <SiteSearchDemo onSelect={args.onSelect as CommandPaletteProps<CommandItem>['onSelect']} />,
};

/** Results for 「Koi」, open on load. */
export const SiteSearchResults: Story = {
  tags: ['shot-viewport', '!autodocs'],
  render: () => <SiteSearchDemo initialOpen initialQuery="Koi" />,
};

/** A search running: a spinner where the search icon was, and no "not found" yet. */
export const SiteSearchLoading: Story = {
  tags: ['shot-viewport', '!autodocs'],
  render: () => <SiteSearchDemo initialOpen initialQuery="字体" initialLoading />,
};

/** Before typing: the prompt. */
export const SiteSearchIdle: Story = {
  tags: ['shot-viewport', '!autodocs'],
  render: () => <SiteSearchDemo initialOpen />,
};
