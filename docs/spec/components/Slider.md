# Slider

A single-thumb range control: a pill track with a sky fill and a round thumb.

**When to use:** a number picked from a range where the effect is immediate (volume, compression quality, opacity). For a few named choices use RadioGroup; for an exact number use Input.

- `onValueCommitted` fires once a drag or key sequence ends, for work too heavy to run per pixel.
- Inside a Field it picks up the label, help, error and disabled state; without a label, give it an `aria-label`.
- The head row puts the label at the inline start and the value (`showValue`) at the inline end. `formatValue` writes the value ("80%") and is also the screen-reader text.
- The thumb has no shadow. While dragging, the fill and thumb follow the pointer with no easing, so neither lags behind; colors still change at the usual speed.
- Inside a Field with an error, the thumb edge turns the invalid color.

**Accessibility:** a visually hidden `<input type="range">` sits in the thumb, so arrow keys, Page Up/Down, Home/End and typing work. The label is wired to that input, and `formatValue` feeds `aria-valuetext`. The focus ring is drawn on the thumb while the real focus target is that input.

Values: `packages/react/src/recipes/slider.ts`; props: `packages/core/src/slider.ts`.
