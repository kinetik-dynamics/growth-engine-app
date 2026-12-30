# Cover templates

`templates/` is copied unchanged from the prototype (React), apart from fixes
marked in git history. Vue mounts the screens in `components/` through
`src/components/ReactIsland.vue`; `index.tsx` lists what it can mount. The
whole folder is one lazily loaded chunk.

Stories and reels use the `vertical` size: `registry.ts` adds it to every
template except the listed ones, and `TemplateArt.tsx` moves their texts out
from under Facebook's own buttons.

To add a template, export a `TemplateDefinition` and list it in
`templates/registry.ts`. Its pictures go in `public/photos*`. Use the
`tpl-font-*` classes or the family names in `utils/fonts.ts`: those fonts ship
with the app and are embedded in the finished picture.
