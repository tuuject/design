# Choosing and using components

How a chosen component looks and behaves is in `docs/spec/components/<Name>.md`; what ships is `packages/react/src`. This file helps pick one and place it.

## Which component

| Need | Use | Not |
| --- | --- | --- |
| Any action | Button (`color` = meaning, `variant` = loudness) | a styled link |
| Link inside running text | Link | Button |
| Quiet standalone action | Button `ghost` | Link |
| Compact familiar action | IconButton (+ Tooltip if unclear) | an unlabeled icon |
| A few actions or links on one object; the user menu | Menu | SelectPanel |
| A short set of controls that would crowd the page | Popover | Menu, Dialog |
| Jump to a page or run a command from anywhere; site search | CommandPalette | Menu, SelectPanel |
| App navigation, sidebar or top bar | NavMenu | Tabs |
| Where the page sits in a hierarchy | Breadcrumb (not repeating the PageHeader title) | NavMenu |
| Top of every app page: title, one-line description, page actions | PageHeader | a Card header |
| 2–6 peer views of one content | Tabs | Tabs for page navigation |
| Status or count, not clickable | Badge | Tag |
| Keyword, filter chip, removable value | Tag | Badge |
| Persistent message tied to content | Alert | Toast |
| Quick confirmation that disappears | Toast | Alert |
| Decision needing full attention | Dialog (`role="alertdialog"` for confirms) | Toast, inline content |
| Content beside the page: phone nav, filters, help | Drawer | Dialog |
| Field-level problem | Field `error` | Alert |
| Setting that applies immediately | Switch | Checkbox |
| Choice applied by a Save button | Checkbox | Switch |
| 2–5 visible exclusive options | RadioGroup | Select |
| Short list (≤ ~15) | Select (native) | SelectPanel |
| Groups, rich rows, search | SelectPanel | Select |
| A day, a time, or both | DatePicker, TimePicker, DateTimePicker | Input `type="date"` |
| A start and an end picked together | DateRangePicker, TimeRangePicker, DateTimeRangePicker | two pickers, unless an end may stay open |
| A number from a range, applied at once | Slider | Input for an exact number |
| Key-value pairs a form saves (headers, env vars) | MapEditor | rows of Inputs |
| Unique values a form saves (tags, hosts) | SetEditor | MapEditor |
| Importing files; drop is a shortcut, never the only path | DropZone | a hand-built drop area |
| Nothing to show: empty, no match, failed to load | Empty (not in a Card for its own sake) | Skeleton |
| Known layout, unknown data | Skeleton | Spinner |
| Short unmeasured wait | Spinner | Progress |
| Measurable work | Progress | Spinner |
| Records to scan across columns | DataTable, or Table parts for sort / selection | a grid of cards |
| One chat or comment message; the app composes avatar, name, time | ChatBubble | a Card |
| Rendered markdown / rich HTML | Prose (`md` for articles, `sm` among UI text) | hand-styled `h1` / `ul` / `code` |
| Grouping related content | Card | a hand-drawn bordered box |

Not in Koi yet: free-text autocomplete. A new component needs a spec before it ships in the library.

## Buttons

- **The main action comes last** in every action row (a section header, a toolbar, a Dialog footer), after the secondary ones.
- Say danger in the label ("删除"), not by color alone.
- Actions on a whole object (delete the provider) sit in its title bar, apart from the sections' own Save and add actions.
- Unpressed toggles are `ghost`: outlines on each add edges a ruled list already has.

## Forms

- Explain an unfamiliar field in its `help` and name the safe default when there is one ("不确定的话选 OpenAI (Chat Completions)…"). `help` holds only what the user needs to fill the field in now; background and limits go on the help page.
- A choice that's allowed but usually wrong gets a `warning` Alert right where it's made, rather than being hidden or disabled.
- Section-level Alerts (a stale draft, a failed save) stack right under the section's title and action row, above the fields, next to the Save that raised them; never at the bottom of the form.
- A problem with one field goes on that Field's `error`, and focus moves to it, instead of a separate Alert. Show it once the user has tried to submit, not while they're still typing.
- A placeholder is never the label.
