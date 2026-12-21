# About this fork

A maintained fork of [exceljs/exceljs](https://github.com/exceljs/exceljs) (last upstream
release 4.4.0, October 2023). It moves the dependencies to current versions and fixes bugs
found while doing that. The public API is unchanged.

## Requirements

Node.js 22.12 or later. archiver 8 is ESM-only and is loaded through `require()`, and
fast-csv 6 needs Node 22. The browser bundles in `dist/` don't depend on the Node version.

## Runtime dependency changes

| Package | Before | Now | Notes |
|---|---|---|---|
| archiver | 5 | 8 | Removes the archiver-utils → glob/minimatch chain. Now `new ZipArchive(options)`. |
| unzipper | 0.10 | 0.12.5 | Fixes the Zip Slip advisory GHSA-2756-j7rr-9464 and drops fstream/rimraf/glob 7. Only `unzipper/lib/parse` is loaded. The package root also loads `Open`, whose `require('@aws-sdk/client-s3')` breaks bundlers such as Turbopack. |
| uuid | 8 | removed | Replaced by `lib/utils/uuid.js`, which uses Web Crypto `getRandomValues`. |
| saxes | 5 | 6 | |
| readable-stream | 3 | 4 | |
| fast-csv | 4 | 6 | |
| dayjs, jszip, tmp | | latest | |

`pnpm audit --prod` reports no known vulnerabilities. One caveat: archiver 8 asks for
readdir-glob ^3, which brings in minimatch 10. This repo overrides that to readdir-glob 4
(see `pnpm-workspace.yaml`), but overrides don't reach projects that install this package.
Those projects need the same line in their own config:

```yaml
overrides:
  archiver>readdir-glob: ^4.0.0
```

exceljs never calls `archiver.glob()`, the only code that uses readdir-glob.

## Bug fixes

- **The streaming reader could silently drop parts of a workbook.** unzipper's `Parse`
  emits a synthetic `'end'` once its input is written, while entries can still be unparsed.
  `lib/utils/iterate-stream.js` stopped there, so when a worksheet came before
  `xl/workbook.xml` or `xl/sharedStrings.xml` in the zip, those later entries were lost.
  The symptoms were shared strings coming back as `{sharedString: n}` and missing sheet names.
  This fixes the two integration tests that failed upstream: issue 1328 and PR 1431.
- **`StreamBuf.pipe()` now returns the destination**, like Node streams. archiver 8 relies on
  that.
- **`StreamBuf` is accepted as a stream again** under readable-stream 4. It never ran the
  Duplex constructor, and v4's `readable`/`writable` getters then reported `false`.
- **Smaller browser bundle.** Browserify's `crypto` shim (all of crypto-browserify,
  including elliptic) is replaced by `lib/utils/crypto-browser.js`, which provides
  `createHash`, `getHashes` and `randomBytes`. That's all the sheet protection code uses.
  `exceljs.min.js` went from about 900 KB to 775 KB.

## Tooling

- **Tests:** mocha 12 and chai 6. ts-node is replaced by `tsc --noEmit` plus tsx.
- **Browser tests:** they run in headless Chrome through `spec/browser/run.js`, using
  jasmine-core and puppeteer-core with an installed Chrome. Set `CHROME_PATH` to choose the
  browser. This replaces the unmaintained grunt-contrib-jasmine.
- **Build:** still grunt + browserify + Babel 7, because babelify and grunt-babel don't
  support Babel 8. babelify always lowers ES2021+ syntax, since browserify's parser
  can't read it.
- **Lint:** ESLint 10 with a flat config (`eslint.config.js`) and Prettier 3
  (`.prettierrc`).
- **Package manager:** pnpm. CI runs on Node 22, 24 and 26.
- **Git hook:** `.husky/pre-commit` runs lint-staged. Turn it on with `pnpm exec husky`.

## Commands

```sh
pnpm install
pnpm test               # build + unit + integration + end-to-end + browser
pnpm run test:dist
pnpm run test:typescript   # after a build: index.ts re-exports dist/es5
pnpm run lint
EXCEL_BUILD=es5 pnpm run test:unit   # against the transpiled dist/es5
```
