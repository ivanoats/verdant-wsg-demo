# How the Tailwind theme is built

To use it on a site, read [Verdant with Tailwind](../../docs/TAILWIND.md). This
folder builds and checks it. It began as step 4 of the
[portability plan](../../docs/portable-verdant-plan.md).

| File | What it is |
| --- | --- |
| [`tailwind.css`](../../packages/verdant-design/css/tailwind.css) | The published file: Verdant's names for Tailwind. It imports `variables.css`, which has the values |
| `app.css` | The stylesheet of the test site, with the import order |
| `example.html` | The form, ready to copy |
| `classes.mjs` | The same classes by component, and the source of `example.html` |

```bash
npm run pilot:tailwind
```

Run it after changing `classes.mjs` or the shared values, and commit the
results. CI fails if they are out of date.
