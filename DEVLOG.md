# Development log

[BUILD_LOG.md](BUILD_LOG.md) contains the dated entries required by the brief. This companion records reproducible development evidence for the submission form.

## 2026-12-16 IST

- The public repository had no refs on inspection. Running npm install before the source arrived returned ENOENT for package.json. The supplied tokenwise-v2 ZIP contained the starter, compiled JS and draft documents, without a lockfile. No prior commit history was available.
- Node v24.22.3, npm 11.19.1. With the unchanged source, npm install added one package. The syntax check, TypeScript check, 21/21 tests and build passed. npm start served the app. The browser restored two example rows after a normal reload, handled disabled AI and created a share link. Clearing requests and reloading reduced the count from two to one.
- The empty number became NaN, serialized as null, then failed validation of the entire saved list. The form now checks the complete list before writing, explains when changes cannot be saved, and restores the last valid snapshot. The regression test changes requests to 12,345, reloads, clears the field and reloads again. Both rows and 12,345 must survive.
- The pricing review used official pages linked in [PRICING_SOURCES.md](PRICING_SOURCES.md). The regression test checks registry/document consistency. It does not detect future provider changes.
- [Tests and commands](TESTS.md) and [requirement evidence](docs/REQUIREMENTS.md) distinguish local checks from live work. Screenshots use example workloads without customer data.
