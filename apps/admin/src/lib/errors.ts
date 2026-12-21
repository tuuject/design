import { ApiError } from '../mock/api';
import i18n from './i18n';

/**
 * The text to show for a failed request: an API error code in the active language, any other error's own message,
 * or `fallback` when there is neither. Call it when rendering, not when catching, so a language switch also
 * re-translates a message that is already on screen.
 */
export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    return i18n.t(`errors.${error.code}`);
  }
  return error instanceof Error && error.message ? error.message : fallback;
}
