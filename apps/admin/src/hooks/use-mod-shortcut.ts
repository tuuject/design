import { useEffectEvent } from 'react';
import { useMountEffect } from './use-mount-effect';

/** ⌘ on Apple keyboards, Ctrl elsewhere: the modifier app-wide shortcuts use (⌘K / Ctrl+K). */
export const IS_APPLE = /Mac|iPhone|iPad|iPod/.test(navigator.platform);

/** How to write the shortcut for `key` on this platform: ⌘K or Ctrl+K. */
export const modShortcutLabel = (key: string) => (IS_APPLE ? `⌘${key.toUpperCase()}` : `Ctrl+${key.toUpperCase()}`);

/** The same shortcut in `aria-keyshortcuts` syntax. */
export const modShortcutAria = (key: string) => `${IS_APPLE ? 'Meta' : 'Control'}+${key.toUpperCase()}`;

/**
 * Calls `onPress` when ⌘ (Apple) / Ctrl (elsewhere) + `key` (a letter) is pressed anywhere on the page, and keeps
 * the browser's own binding for it (Ctrl+K focuses the address bar's search) from running.
 */
export function useModShortcut(key: string, onPress: () => void) {
  const press = useEffectEvent(onPress);
  useMountEffect(() => {
    const letter = key.toLowerCase();
    const onKeyDown = (event: KeyboardEvent) => {
      // One modifier per platform, never both: on a Mac, Ctrl+K in a text field deletes to the end of the line.
      const mod = IS_APPLE ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
      // On a non-Latin layout (Cyrillic, Greek) `key` is that layout's letter; the physical key still says KeyK.
      const hit =
        event.key.toLowerCase() === letter ||
        (!/^[a-z]$/i.test(event.key) && event.code === `Key${letter.toUpperCase()}`);
      // Held down, the key would toggle on every repeat; during IME composition the keys belong to the IME.
      if (!mod || !hit || event.altKey || event.shiftKey || event.repeat || event.isComposing) {
        return;
      }
      event.preventDefault();
      press();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });
}
