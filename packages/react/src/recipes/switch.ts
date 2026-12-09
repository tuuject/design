import { components as c } from '@tuuject/koi-tokens/dimensions';
import { defineSlotRecipe } from '@pandacss/dev/define';
import { choiceRow } from './checkbox.js';
import { focusRing, toPx } from './dimensions.js';
import { state } from './headless.js';

// Port of .koi-switch* in reference/legacy-web/components/bundle.css and docs/spec/components/Switch.md.
// DOM: <label root> <button control role=switch><span thumb/></button> <span label/> </label> <input hidden/>.
// The headless layer marks the button and the thumb checked / disabled. The row is Checkbox's `choiceRow`
// (the 20px track is exactly one label line tall, so it lines up like the 16px box does).
export const switchRecipe = defineSlotRecipe({
  className: 'koi-switch',
  slots: ['root', 'control', 'thumb', 'label'],
  base: {
    // choiceRow's hover rule recolors an unchecked edge; the track has no border, so it does nothing here.
    root: choiceRow.root,
    label: choiceRow.label,
    // No hover color and no invalid track: under the white thumb, `border-control-hover` drops to 2.6:1 and
    // `error-control` to 2.9:1 in dark, so a Field error shows only in its message.
    control: {
      position: 'relative',
      flex: 'none',
      boxSizing: 'border-box',
      width: toPx(c.switch.trackWidth),
      height: toPx(c.switch.trackHeight),
      p: '0',
      borderWidth: '0',
      borderRadius: 'full',
      appearance: 'none',
      bg: 'border-control',
      cursor: 'pointer',
      transitionProperty: 'background-color',
      transitionDuration: 'fast',
      _focusVisible: focusRing,
      [`&${state.checked}` as const]: { bg: 'control-checked' },
      // On or off, a disabled track keeps its fill, faded (legacy's opacity .5).
      [`&${state.disabled}` as const]: { opacity: '0.5', cursor: 'not-allowed' },
    },
    // Slides on the spring curve; global-css.ts stops it under reduced motion (the spec says all motion stops).
    // The offset is inline-start (the thumb rests at the leading edge); the checked transform can't be logical, so the
    // RTL rule moves it the other way. `:dir()` on the thumb reads the direction it inherits, whether it comes from
    // `<html dir>` or a DirectionProvider.
    thumb: {
      position: 'absolute',
      top: toPx(c.switch.thumbInset),
      insetInlineStart: toPx(c.switch.thumbInset),
      width: toPx(c.switch.thumb),
      height: toPx(c.switch.thumb),
      borderRadius: 'full',
      bg: 'white',
      boxShadow: 'raised',
      transition: 'transform {durations.spring} {easings.spring}',
      [`&${state.checked}` as const]: {
        transform: `translateX(${c.switch.trackWidth - c.switch.thumb - 2 * c.switch.thumbInset}px)`,
      },
      [`&:dir(rtl)${state.checked}` as const]: {
        transform: `translateX(-${c.switch.trackWidth - c.switch.thumb - 2 * c.switch.thumbInset}px)`,
      },
    },
  },
});
