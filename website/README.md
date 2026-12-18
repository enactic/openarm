# Website

https://docs.openarm.dev/ is built using [Docusaurus](https://docusaurus.io/).

## Installation

```bash
cd website
npm install
```

## Local Development

```bash
cd website
npm start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

## Build

```bash
npm run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

## Style guide

[`style-guide.md`](style-guide.md) describes how to write the English docs.

## Heading IDs

Every heading in `docs/` has an explicit ID such as `## Overview {/* #overview */}`. The IDs keep anchors such as `cli.mdx#troubleshooting` working after a page is translated. Don't change an existing ID, because it breaks links to the heading.

After you add a heading, run the following command to add its ID:

```bash
npm run write-heading-ids
```

CI fails if a heading has no ID.

## Translations

The site is also served in Japanese under `/ja/`.

Following the [Docusaurus i18n tutorial](https://docusaurus.io/docs/i18n/tutorial), `i18n/<locale>/docusaurus-plugin-content-docs/current/` has a file for every file in `docs/`. A translated file has `translated_from` in its front matter: the Git blob hash of the English file that the translation is based on. The other files are copies of the English files. The hash is in each file, not in one list, so that pull requests that translate different files don't conflict.

You usually don't need to update the translated files when you change `docs/`. CI only warns about the files that are out of date, and the maintainers update them. The Website workflow updates the copies before building the site, so the site never has outdated copies. If you rename or remove a page or a heading ID that a translation links to, the build fails and you need to fix the link in the translation.

`npm start` serves only English, but `npm run build` builds all locales. If it fails because of a link in `i18n/`, run `npm run i18n -- sync` first.

The maintainers use the following commands. They process all locales, or only the locale given by `--locale <locale>`.

```bash
# Show the files that need work.
npm run i18n -- check
# Make the copies the same as the English files.
npm run i18n -- sync
# Show how the English file changed since its translation was updated.
npm run i18n -- diff overview/index.mdx
# After translating or updating a translation, record it.
npm run i18n -- mark-translated overview/index.mdx
```

`sync` overwrites the files that don't have `translated_from`, so run `mark-translated` as soon as you translate a file.

[`i18n/ja/README.md`](i18n/ja/README.md) (in Japanese) describes how to translate into Japanese.

A translation must keep the code blocks, inline code, heading IDs, links, components, imports, numbers and untranslated front matter of the English file. `mark-translated` and CI check them.

## Pull request and preview

You can enable preview on your fork by the following:

1. Enable GitHub Pages on your fork:
   1. Open https://github.com/${YOUR_GITHUB_ACCOUNT}/openarm/settings/pages
   2. Select "GitHub Actions" as "Source"
2. Accept publishing GitHub Pages from all branches on your fork:
   1. Open https://github.com/${YOUR_GITHUB_ACCOUNT}/openarm/settings/environments
   2. Select the "github-pages" environment
   3. Change the default "Deployment branches and tags" rule:
      1. Press the "Edit" button
      2. Change the "Name pattern" to `*` from `main`

You can preview your changes at https://${YOUR_GITHUB_ACCOUNT}.github.io/openarm/ .
