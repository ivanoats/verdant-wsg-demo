# Changelog

## [0.6.0](https://github.com/ivanoats/verdant-wsg-demo/compare/verdant-design-v0.5.0...verdant-design-v0.6.0) (2026-12-28)


### Features

* add a themePicker recipe ([#96](https://github.com/ivanoats/verdant-wsg-demo/issues/96)) ([8847556](https://github.com/ivanoats/verdant-wsg-demo/commit/8847556209a22e1aab887b04019f021344cd48b2))

## [0.5.0](https://github.com/ivanoats/verdant-wsg-demo/compare/verdant-design-v0.4.0...verdant-design-v0.5.0) (2026-12-26)


### Features

* ship standalone CSS and a Tailwind theme in the package ([#94](https://github.com/ivanoats/verdant-wsg-demo/issues/94)) ([7aad259](https://github.com/ivanoats/verdant-wsg-demo/commit/7aad2591046ffef17ad3c4829df2ca3a97974eff))

## [0.4.0](https://github.com/ivanoats/verdant-wsg-demo/compare/verdant-design-v0.3.0...verdant-design-v0.4.0) (2026-12-26)


### Features

* support Panda's prefix option and separate shared values from Panda ([#90](https://github.com/ivanoats/verdant-wsg-demo/issues/90)) ([2f64ab4](https://github.com/ivanoats/verdant-wsg-demo/commit/2f64ab4f3dfd901fead828a3aa6f519a7c9c5676))

## [0.3.0](https://github.com/ivanoats/verdant-wsg-demo/compare/verdant-design-v0.2.2...verdant-design-v0.3.0) (2026-12-24)


### Features

* add form states, checkboxes and radios to the package ([#80](https://github.com/ivanoats/verdant-wsg-demo/issues/80)) ([b344886](https://github.com/ivanoats/verdant-wsg-demo/commit/b3448865dd4e04829d35a19993e5c5214aef5c94))

## [0.2.2](https://github.com/ivanoats/verdant-wsg-demo/compare/verdant-design-v0.2.1...verdant-design-v0.2.2) (2026-12-23)


### Bug Fixes

* correct the install steps for Panda 2 ([#76](https://github.com/ivanoats/verdant-wsg-demo/issues/76)) ([589e61b](https://github.com/ivanoats/verdant-wsg-demo/commit/589e61b3e69e4b650459e6f1ff967ed93391ef8f))

## [0.2.1](https://github.com/ivanoats/verdant-wsg-demo/compare/verdant-design-v0.2.0...verdant-design-v0.2.1) (2026-12-23)


### Bug Fixes

* add "verdant" to the npm keywords and description ([#71](https://github.com/ivanoats/verdant-wsg-demo/issues/71)) ([ed4a3aa](https://github.com/ivanoats/verdant-wsg-demo/commit/ed4a3aa98b93710ca93052198cba231a66e7ce3a))

## [0.2.0](https://github.com/ivanoats/verdant-wsg-demo/compare/verdant-design-v0.1.1...verdant-design-v0.2.0) (2026-12-23)


### ⚠ BREAKING CHANGES

* Verdant now sets Panda's `dark` condition under `conditions.extend`, so a plain `conditions.dark` in your own config no longer has any effect ([#57](https://github.com/ivanoats/verdant-wsg-demo/issues/57)). If you set your own `dark` condition, move it under `extend`:

  ```js
  // Before
  conditions: { dark: '.dark &' }

  // After
  conditions: { extend: { dark: '.dark &' } }
  ```

  If you don't set one, nothing changes.


### Features

* add label colors for solid status backgrounds ([#55](https://github.com/ivanoats/verdant-wsg-demo/issues/55)) ([344bfb3](https://github.com/ivanoats/verdant-wsg-demo/commit/344bfb31f8f97cac99f0660646992b6a8bbeab07)), closes [#54](https://github.com/ivanoats/verdant-wsg-demo/issues/54)
* ship TypeScript declarations ([#58](https://github.com/ivanoats/verdant-wsg-demo/issues/58)) ([26dc1b8](https://github.com/ivanoats/verdant-wsg-demo/commit/26dc1b807b08a254cefea93cd42aed021d704f04)), closes [#53](https://github.com/ivanoats/verdant-wsg-demo/issues/53)
* shorten the home page and add Tokens and Evidence pages ([#62](https://github.com/ivanoats/verdant-wsg-demo/issues/62)) ([ef2ddfc](https://github.com/ivanoats/verdant-wsg-demo/commit/ef2ddfc4219a97674e6098ca76148ad592003838))


### Bug Fixes

* keep the dark theme when combined with other presets ([#57](https://github.com/ivanoats/verdant-wsg-demo/issues/57)) ([d518866](https://github.com/ivanoats/verdant-wsg-demo/commit/d51886617170afdfca6758115bdc4ef2efa056ae)), closes [#51](https://github.com/ivanoats/verdant-wsg-demo/issues/51)
* make high-contrast colors follow the dark condition ([#56](https://github.com/ivanoats/verdant-wsg-demo/issues/56)) ([230d4ec](https://github.com/ivanoats/verdant-wsg-demo/commit/230d4ecce19b16fd46b76515d59dc15d043c5acd)), closes [#52](https://github.com/ivanoats/verdant-wsg-demo/issues/52)

## [0.1.1](https://github.com/ivanoats/verdant-wsg-demo/compare/verdant-design-v0.1.0...verdant-design-v0.1.1) (2026-09-27)


### Bug Fixes

* initialize theme controls when runtime loads late ([#49](https://github.com/ivanoats/verdant-wsg-demo/issues/49)) ([1e9135d](https://github.com/ivanoats/verdant-wsg-demo/commit/1e9135d71d3e2cd4969431567612a25219965f39))
