# Avatar

A round (or rounded-square) picture of a person or site, with initials as the fallback.

**When to use:** next to author names, comments and friend links. The blog's nav avatar is `lg`, and its friend avatars are `xl` with `shape="square"`.

Always pass `name`, even with `src`: it's the alt text, and the initials that show while the image loads, or when it fails, come from it.

Values: `packages/react/src/recipes/avatar.ts`; props: `packages/core/src/avatar.ts`.
