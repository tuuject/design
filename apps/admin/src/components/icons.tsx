import arrowRight from '@iconify-icons/fa7-solid/arrow-right';
import arrowsRotate from '@iconify-icons/fa7-solid/arrows-rotate';
import bars from '@iconify-icons/fa7-solid/bars';
import briefcase from '@iconify-icons/fa7-solid/briefcase';
import circleInfo from '@iconify-icons/fa7-solid/circle-info';
import download from '@iconify-icons/fa7-solid/download';
import eye from '@iconify-icons/fa7-solid/eye';
import gaugeHigh from '@iconify-icons/fa7-solid/gauge-high';
import gripLines from '@iconify-icons/fa7-solid/grip-lines';
import language from '@iconify-icons/fa7-solid/language';
import magnifyingGlass from '@iconify-icons/fa7-solid/magnifying-glass';
import moon from '@iconify-icons/fa7-solid/moon';
import pen from '@iconify-icons/fa7-solid/pen';
import plus from '@iconify-icons/fa7-solid/plus';
import rightFromBracket from '@iconify-icons/fa7-solid/right-from-bracket';
import robot from '@iconify-icons/fa7-solid/robot';
import sliders from '@iconify-icons/fa7-solid/sliders';
import sun from '@iconify-icons/fa7-solid/sun';
import tableColumns from '@iconify-icons/fa7-solid/table-columns';
import trashCan from '@iconify-icons/fa7-solid/trash-can';
import upload from '@iconify-icons/fa7-solid/upload';
import userGear from '@iconify-icons/fa7-solid/user-gear';
import { type BuiltinIconProps, Icon, type IconData } from '@tuuject/koi-react/icons';

// The template's business icons (nav destinations, shell controls, row actions), from Font Awesome Free Solid
// like Koi's own. Another Iconify set or a hand-written `{ body, width, height }` works the same way.
function icon(data: IconData) {
  return (props: BuiltinIconProps) => <Icon icon={data} {...props} />;
}
// One that points along the reading direction (forward, out): it flips in RTL. Symmetric or physical drawings
// (columns, a moon, up and down arrows) never do.
function directionalIcon(data: IconData) {
  return (props: BuiltinIconProps) => <Icon icon={data} mirrored {...props} />;
}

export const LayoutIcon = icon(gaugeHigh);
export const SlidersIcon = icon(sliders);
export const LogoutIcon = directionalIcon(rightFromBracket);
export const SunIcon = icon(sun);
export const MoonIcon = icon(moon);
export const LanguageIcon = icon(language);
export const MenuIcon = icon(bars);
// Free Solid has no sidebar icon; two columns reads closest.
export const PanelLeftIcon = icon(tableColumns);
// Horizontal bars: the nav layout switch's "put the navigation in a row" glyph.
export const RowsIcon = icon(gripLines);
export const SearchIcon = icon(magnifyingGlass);
export const TrashIcon = icon(trashCan);
export const EyeIcon = icon(eye);
export const ArrowRightIcon = directionalIcon(arrowRight);
export const PlusIcon = icon(plus);
export const EditIcon = icon(pen);
export const RefreshIcon = icon(arrowsRotate);
export const UploadIcon = icon(upload);
export const DownloadIcon = icon(download);
export const RobotIcon = icon(robot);
export const BriefcaseIcon = icon(briefcase);
// The account section: a person with a gear, since it holds 个人设置.
export const UserIcon = icon(userGear);
// The status pages section (404, the OAuth consent screens).
export const StatusIcon = icon(circleInfo);
