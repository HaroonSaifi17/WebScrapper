# JEE question importer

![Node.js](https://img.shields.io/badge/Node.js-17425B?style=flat) ![Cheerio](https://img.shields.io/badge/Cheerio-16685F?style=flat) ![Bun](https://img.shields.io/badge/Bun-474779?style=flat)

Extract four-option questions from HTML and import a local JSON question bank.

## Getting started

Use Bun 1.5 and Node.js 22.12 or newer.

```sh
bun install --frozen-lockfile
bun run test
```

Run `bun run test` for offline answer parsing tests. To upload, run `bun run start JeeMath.json` with a local API listening at `http://localhost:4040/admin/addMQuestion`. This sends each question once per run. Repeating the import may create duplicates.

The exported `getData(url, difficulty, exam, subject)` function appends valid questions to `data.json`. Only use sources you have permission to process.
