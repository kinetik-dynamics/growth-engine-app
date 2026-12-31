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

## Templates added as HTML files

"Add new" on the Templates page keeps an HTML file in the `custom_templates`
table. `utils/htmlTemplate.tsx` turns it into a `TemplateDefinition`, so the
gallery, the pickers and the export treat it like any other template.
`sample-template.html` documents the format and is what "Download sample" saves.

Whole folders can be added at once (`AddTemplatesModal.tsx`).

These files come from anywhere: scripts, links to the internet and CSS that
reaches outside the picture are taken out each time a file is read.
