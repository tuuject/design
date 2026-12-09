# Tabs

A segmented pill track that switches between views. The active tab lifts out as a white pill.

**When to use:** 2 to 6 peer views of the same content (categories, time ranges). Don't use it for steps in a sequence, or for navigating between pages. Leave `content` out to use Tabs as a pure segmented control.

**Keyboard:** ←/→ move between tabs, and Home/End jump to the first or last. The roles are tablist, tab and tabpanel.

**Narrow screens:** with more tabs than fit, the track scrolls sideways instead of clipping the last tabs or widening the page: wheel, trackpad and touch all scroll it, and ←/→ move the selection into view. The scrollbar itself is hidden, so it still reads as one pill; the active pill follows the scroll. Tabs keep their full label width and never wrap, and the root can shrink to sit in a narrow column. The alternative for many views is a SelectPanel dropdown, not a second row of tabs.

Values: `packages/react/src/recipes/tabs.ts`; props: `packages/core/src/tabs.ts`.
