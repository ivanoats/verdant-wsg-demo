# How the standalone CSS is built

To use the file on a site, read [Verdant as one CSS file](../../docs/STANDALONE-CSS.md).
This folder builds and checks it. It began as step 3 of the
[portability plan](../../docs/portable-verdant-plan.md).

| File | What it is |
| --- | --- |
| [`verdant.css`](../../packages/verdant-design/css/verdant.css) | The published file: variables and components, 2,227 bytes with Brotli |
| [`variables.css`](../../packages/verdant-design/css/variables.css) | Published too: the variables alone |
| `example.html` | The account settings form, ready to copy |
| `preset.mjs` | What differs from the Panda preset, and why |
| `check.mjs` | Name collisions, unresolved tokens and missing theme colors, each of which stops the build |
| `generate.mjs` | Builds the first three files |

```bash
npm run pilot:css
```

Run it after changing the preset and commit the three files. CI fails if they
are out of date. If the preset gains a global rule, the build stops until
`preset.mjs` says where the rule goes.
