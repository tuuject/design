import Fuse, { type FuseSortFunctionArg, type IFuseOptions } from 'fuse.js';

/** One page as the search sees it: its route, and the text it shows and matches, already in the UI's language. */
export interface SearchablePage<To extends string = string> {
  to: To;
  title: string;
  /** Matched, never shown. */
  keywords: readonly string[];
  /** The navigation category the page sits in. */
  group: string;
}

/** Relative weights, highest first: the title counts twice as much as the keywords. */
export const PAGE_SEARCH_WEIGHTS = { title: 2, keywords: 1 } as const;

// NFKC folds what an IME types in full width (ＣＳＶ, ａｐｉ) into plain characters, on both sides of the match.
// Case and accents are Fuse's (isCaseSensitive false, ignoreDiacritics), so no step here depends on the language.
const fold = (text: string) => text.normalize('NFKC');

/**
 * How well a result matched: for each field, its weight times its best match's quality (1 − Fuse's score, where 0 is
 * a perfect match), summed. Fuse's own order multiplies score^weight instead, and it scores a field that *equals* the
 * query as ε but one that *contains* it as 0.001, so a keyword equal to the query (设置) outranked every title
 * containing it (个人设置) whatever the weights. Here both count as a full hit and the weights decide: with the
 * threshold at 0.4, any title hit (≥ 0.6 × 2) beats a keyword-only hit (≤ 1 × 1), and a page hit in both beats either.
 */
function relevance(result: FuseSortFunctionArg) {
  const best = new Map<string, number>();
  for (const match of result.matches ?? []) {
    const value = match.key.weight * (1 - match.score);
    best.set(match.key.id, Math.max(best.get(match.key.id) ?? 0, value));
  }
  let total = 0;
  for (const value of best.values()) {
    total += value;
  }
  return total;
}

const OPTIONS: IFuseOptions<SearchablePage> = {
  keys: [
    { name: 'title', weight: PAGE_SEARCH_WEIGHTS.title, getFn: (page) => fold(page.title) },
    { name: 'keywords', weight: PAGE_SEARCH_WEIGHTS.keywords, getFn: (page) => page.keywords.map(fold) },
  ],
  ignoreDiacritics: true,
  // Titles and keywords are a few words long: where in them the query lands says nothing about relevance.
  ignoreLocation: true,
  // Fuse's default 0.6 lets a two-character CJK query through on one shared character (设置 would find 助手配置
  // by 置 alone). 0.4 still forgives a typo in a longer word (setings → settings).
  threshold: 0.4,
  // Fuse falls back to the list's order on a tie (0), so equally good pages stay in navigation order.
  sortFn: (a, b) => relevance(b) - relevance(a),
};

/**
 * Fuzzy search over `pages`, best match first; ties keep the given order. A blank query returns every page. Build it
 * once per page list: the index is made here, and a new list (another language) needs a new search.
 */
export function createPageSearch<P extends SearchablePage>(pages: readonly P[]) {
  const fuse = new Fuse(pages, OPTIONS as IFuseOptions<P>);
  return (query: string): P[] => {
    const q = fold(query).trim();
    return q ? fuse.search(q).map((result) => result.item) : [...pages];
  };
}
