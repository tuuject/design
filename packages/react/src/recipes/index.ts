import { alert } from './alert.js';
import { avatar } from './avatar.js';
import { badge } from './badge.js';
import { breadcrumb } from './breadcrumb.js';
import { button } from './button.js';
import { calendar } from './calendar.js';
import { card } from './card.js';
import { chatBubble } from './chat-bubble.js';
import { checkbox } from './checkbox.js';
import { collectionEditor } from './collection-editor.js';
import { commandPalette } from './command-palette.js';
import { dialog } from './dialog.js';
import { drawer } from './drawer.js';
import { dropZone } from './drop-zone.js';
import { empty } from './empty.js';
import { separator } from './divider.js';
import { field } from './field.js';
import { floatingPanel } from './floating-panel.js';
import { input } from './input.js';
import { link } from './link.js';
import { navMenu } from './nav-menu.js';
import { pageHeader } from './page-header.js';
import { pagination } from './pagination.js';
import { picker } from './picker.js';
import { progress } from './progress.js';
import { prose } from './prose.js';
import { radioGroup } from './radio-group.js';
import { select, selectPanel } from './select.js';
import { slider } from './slider.js';
import { skeleton } from './skeleton.js';
import { spinner } from './spinner.js';
import { switchRecipe } from './switch.js';
import { table } from './table.js';
import { tabs } from './tabs.js';
import { tag } from './tag.js';
import { textarea } from './textarea.js';
import { timeColumns } from './time-columns.js';
import { toast } from './toast.js';
import { tooltip } from './tooltip.js';

// Register every recipe here; panda.config.ts spreads these into theme.extend.
export const recipes = { button, chatBubble, prose, separator, skeleton, textarea };
export const slotRecipes = {
  alert,
  avatar,
  badge,
  breadcrumb,
  calendar,
  card,
  checkbox,
  collectionEditor,
  commandPalette,
  dialog,
  drawer,
  dropZone,
  empty,
  field,
  floatingPanel,
  input,
  link,
  navMenu,
  pageHeader,
  pagination,
  picker,
  progress,
  radioGroup,
  select,
  selectPanel,
  slider,
  spinner,
  switchRecipe,
  table,
  tabs,
  tag,
  timeColumns,
  toast,
  tooltip,
};
