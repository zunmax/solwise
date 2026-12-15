# Third-party licences

Solwise includes work from the projects below, and their licences require these notices to be kept with it.

- **Loopo by Ingot UI (MIT):** the dashboard look, the chart finishes and most icons in `src/components/icons/Icon.tsx`. Only Loopo is used, which Ingot UI publishes under MIT at https://github.com/jubayer910/Loopo; nothing is taken from Ingot UI's separately licensed component or icon library.
- **Tabler Icons (MIT):** the other icons in `Icon.tsx`, and the shapes Loopo's icons are redrawn from. The translucent fills of the book, bulb, plant and scale icons were drawn for Solwise.
- **Fabric Kit (MIT):** `src/vendor/fabric-kit/`, the cloth drop and dither effects, copied unchanged.

## Loopo by Ingot UI (MIT)

```
MIT License

Copyright (c) 2026 Ingot UI (ingotui.com)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Portions are derived from open-licence icon sets (MIT and ISC);
see THIRD_PARTY_LICENSES.md.
```

The last line of Loopo's notice points to the THIRD_PARTY_LICENSES.md in Loopo's own repository, which names the icon sets Loopo's icons derive from.

## Fabric Kit (MIT)

`src/vendor/fabric-kit/` is copied unchanged from Fabric Kit, https://github.com/inkspireadi/fabric-kit: `cloth-drop.js` gives the sentence pop-ups their cloth drop motion, and `dither.js` gives the ordered-dither dots of the score fills, the moving dot field behind the address forms and Learn topic pages, the lesson progress bars, the landing page's cursor trail and its flickering band.

```
MIT License

Copyright (c) 2026 Aditya Sur

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Tabler Icons (MIT)

```
MIT License

Copyright (c) 2020-2026 Paweł Kuna

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Fonts (SIL Open Font License 1.1)

Plus Jakarta Sans (Copyright 2020 The Plus Jakarta Sans Project Authors, https://github.com/tokotype/PlusJakartaSans) and Sora (Copyright 2019 The Sora Project Authors, https://github.com/sora-xor/sora-font) are fetched from Google Fonts by `next/font` when the app is built; each served font file keeps its copyright notice and a link to the licence in its metadata. The README banners (`assets/banner-light.svg`, `assets/banner-dark.svg`) embed a subset of Plus Jakarta Sans that keeps the font's own copyright and licence records. No other font files are kept in this repository. Licence: https://openfontlicense.org.

## CoinGecko and GeckoTerminal marks

`public/brand/coingecko-symbol.svg` is CoinGecko's official symbol from its brand kit (https://brand.coingecko.com/resources/brand-kit), unmodified. CoinGecko and GeckoTerminal names and logos are CoinGecko's trademarks. They appear only to credit CoinGecko as the data source, as its attribution guide asks (https://brand.coingecko.com/resources/attribution-guide), are not covered by Solwise's licence, and do not mean CoinGecko endorses Solwise. Coin and project logos are loaded from CoinGecko at run time and belong to their owners.

## npm packages

Packages installed from npm are not copied into this repository and keep their own licences, listed in each package under `node_modules`. The production dependencies and everything they pull in are under MIT, ISC, Apache-2.0, BSD-3-Clause or CC-BY-4.0 (browser data in `caniuse-lite`). The optional image optimizer `sharp` installs a prebuilt `libvips` binary under LGPL-3.0-or-later; it runs on the server and is never shipped to the browser. Run `pnpm licenses list --prod` to see each one.
