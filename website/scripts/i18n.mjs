#!/usr/bin/env node
// Copyright 2026 Enactic, Inc.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

// Keeps the translated docs in sync with the English docs.
//
// Every locale has a file in `i18n/<locale>/docusaurus-plugin-content-docs/
// current/` for every file in `docs/`. `i18n/<locale>/sync.json` lists the
// translated files with the Git blob hash of the English file that each
// translation is based on:
//
//   {
//     "overview/index.mdx": "<blob hash>"
//   }
//
// The other files are copies of the English files. `sync` overwrites them,
// so run `mark-translated` as soon as a file is translated.
//
// Usage: node scripts/i18n.mjs <command> [--locale <locale>] [file...]
//
//   check                  Show the files that need work. Fail if a
//                          translation doesn't keep the code, heading IDs,
//                          links, numbers and so on of the English file.
//   sync                   Make the copies the same as the English files,
//                          and remove the files whose English files were
//                          removed. Translations aren't changed.
//   diff <file>...         Show how the English files changed since their
//                          translations were updated.
//   mark-translated <file>...
//                          Record that the translations are up to date
//                          with the current English files.
//
// <file> is a path relative to `docs/`, such as `overview/index.mdx`.

import { execFileSync } from 'node:child_process';
import console from 'node:console';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const websiteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
                                '..');
const docsDir = path.join(websiteDir, 'docs');
const i18nDir = path.join(websiteDir, 'i18n');
// Front matter keys whose values are translated.
const translatableFrontMatterKeys = new Set([
  'title',
  'description',
  'sidebar_label',
  'pagination_label',
  'keywords',
]);

function localeDocsDir(locale) {
  return path.join(i18nDir, locale, 'docusaurus-plugin-content-docs',
                   'current');
}

function manifestPath(locale) {
  return path.join(i18nDir, locale, 'sync.json');
}

function listLocales() {
  if (!fs.existsSync(i18nDir)) {
    return [];
  }
  return fs.readdirSync(i18nDir)
    .filter((locale) => fs.existsSync(localeDocsDir(locale)))
    .sort();
}

// Returns the paths of the Markdown files under `dir` relative to `dir`,
// such as `overview/index.mdx`.
function listDocs(dir, prefix = '') {
  if (!fs.existsSync(dir)) {
    return [];
  }
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = `${prefix}${entry.name}`;
    if (entry.isDirectory()) {
      files.push(...listDocs(path.join(dir, entry.name), `${file}/`));
    } else if (/\.mdx?$/.test(entry.name)) {
      files.push(file);
    }
  }
  return files.sort();
}

function readFile(dir, file) {
  const filePath = path.join(dir, file);
  return fs.existsSync(filePath) ? fs.readFileSync(filePath) : null;
}

// The same hash as `git hash-object <file>`.
function blobHash(content) {
  return createHash('sha1')
    .update(`blob ${content.length}\0`)
    .update(content)
    .digest('hex');
}

function readManifest(locale) {
  const file = manifestPath(locale);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf-8')) : {};
}

function writeManifest(locale, manifest) {
  const files = Object.keys(manifest).sort();
  if (files.length === 0) {
    fs.rmSync(manifestPath(locale), { force: true });
    return;
  }
  const sorted = Object.fromEntries(files.map((file) => [file,
                                                         manifest[file]]));
  fs.writeFileSync(manifestPath(locale),
                   `${JSON.stringify(sorted, null, 2)}\n`);
}

// Prints a message. In GitHub Actions, `level` ("error" or "warning") also
// shows it as an annotation of the file.
function report(locale, file, message, level = null) {
  console.log(`${locale}: ${file}: ${message}`);
  if (level && process.env.GITHUB_ACTIONS) {
    const localeFile = path.relative(path.dirname(websiteDir),
                                     path.join(localeDocsDir(locale), file));
    console.log(`::${level} file=${localeFile}::${message}`);
  }
}

// Extracts what must be the same in a translation as in the English file.
function extractStructure(content) {
  let body = content;
  const frontMatter = {};
  const frontMatterMatch = /^---\n([\s\S]*?)\n---\n/.exec(body);
  if (frontMatterMatch) {
    for (const line of frontMatterMatch[1].split('\n')) {
      const match = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
      if (match) {
        frontMatter[match[1]] = match[2];
      }
    }
    body = body.slice(frontMatterMatch[0].length);
  }
  const codeBlocks = [];
  body = body.replace(/^( *)(```+|~~~+)[^\n]*\n[\s\S]*?\n\1\2[ \t]*$/gm,
                      (block) => {
                        codeBlocks.push(block.replace(/^ +/gm, ''));
                        return '\n';
                      });
  const headingIds = [...body.matchAll(/\{\/\* #([^ ]+) \*\/\}/g)]
    .map((match) => match[1]);
  body = body.replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ');
  const lines = body.split('\n');
  const imports = lines.filter((line) => /^import\s/.test(line));
  body = lines.filter((line) => !/^import\s/.test(line)).join('\n');
  const inlineCode = [];
  body = body.replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g,
                      (_match, _ticks, code) => {
                        inlineCode.push(code.trim());
                        return ' ';
                      });
  const links = [];
  body = body.replace(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,
                      (_match, target) => {
                        links.push(target);
                        return '] ';
                      });
  body = body.replace(/\b(?:href|src|to)=(["'])(.*?)\1/g,
                      (_match, _quote, target) => {
                        links.push(target);
                        return ' ';
                      });
  body = body.replace(/https?:\/\/[^\s)"'<>]+/g, ' ');
  const components = [...body.matchAll(/<([A-Z][A-Za-z0-9.]*)/g)]
    .map((match) => match[1]);
  const numbers = [...body.matchAll(/\d+(?:[.,]\d+)*/g)]
    .map((match) => match[0]);
  return {
    frontMatter,
    codeBlocks,
    headingIds,
    imports,
    inlineCode,
    links,
    components,
    numbers,
  };
}

// Returns the items of `expected` that `actual` lacks, counting duplicates.
function missingItems(expected, actual) {
  const counts = new Map();
  for (const item of actual) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  const missing = [];
  for (const item of expected) {
    const count = counts.get(item) ?? 0;
    if (count === 0) {
      missing.push(item);
    } else {
      counts.set(item, count - 1);
    }
  }
  return missing;
}

// Returns the problems of a translation compared with its English file.
function compareTranslation(english, translation) {
  const expected = extractStructure(english);
  const actual = extractStructure(translation);
  const problems = [];
  const keys = new Set([...Object.keys(expected.frontMatter),
                        ...Object.keys(actual.frontMatter)]);
  for (const key of keys) {
    if (translatableFrontMatterKeys.has(key)) {
      if (!(key in actual.frontMatter)) {
        problems.push(`Front matter: ${key} is missing`);
      }
    } else if (expected.frontMatter[key] !== actual.frontMatter[key]) {
      problems.push(`Front matter: ${key} must be ` +
                    `${JSON.stringify(expected.frontMatter[key])}`);
    }
  }
  const compared = [
    // [label, key, whether the order must be the same]
    ['Code blocks', 'codeBlocks', true],
    ['Heading IDs', 'headingIds', true],
    ['Imports', 'imports', true],
    // The order of these may change because of the word order.
    ['Inline code', 'inlineCode', false],
    ['Links', 'links', false],
    ['Components', 'components', false],
  ];
  for (const [label, key, ordered] of compared) {
    const missing = missingItems(expected[key], actual[key]);
    const extra = missingItems(actual[key], expected[key]);
    for (const item of missing) {
      problems.push(`${label}: Missing ${JSON.stringify(item)}`);
    }
    for (const item of extra) {
      problems.push(`${label}: Unexpected ${JSON.stringify(item)}`);
    }
    if (ordered && missing.length === 0 && extra.length === 0 &&
        JSON.stringify(expected[key]) !== JSON.stringify(actual[key])) {
      problems.push(`${label}: The order differs`);
    }
  }
  // A translation may add numbers, such as "2" for "two", but must keep all
  // numbers of the English file.
  for (const item of missingItems(expected.numbers, actual.numbers)) {
    problems.push(`Numbers: Missing ${JSON.stringify(item)}`);
  }
  return problems;
}

function checkTranslation(locale, file) {
  const english = readFile(docsDir, file);
  const translation = readFile(localeDocsDir(locale), file);
  if (!english || !translation) {
    report(locale, file,
           `The ${english ? 'translation' : 'English file'} doesn't exist`,
           'error');
    return false;
  }
  const problems = compareTranslation(english.toString('utf-8'),
                                      translation.toString('utf-8'));
  for (const problem of problems) {
    report(locale, file, problem, 'error');
  }
  return problems.length === 0;
}

function commandCheck(locale) {
  const manifest = readManifest(locale);
  const localeDir = localeDocsDir(locale);
  let ok = true;
  const files = new Set([...listDocs(docsDir), ...listDocs(localeDir),
                         ...Object.keys(manifest)]);
  for (const file of [...files].sort()) {
    const english = readFile(docsDir, file);
    const localeFile = readFile(localeDir, file);
    if (!english) {
      report(locale, file, 'The English file was removed (run sync)',
             'warning');
    } else if (!(file in manifest)) {
      if (!localeFile || !localeFile.equals(english)) {
        report(locale, file,
               'The copy differs from the English file (run sync, or ' +
                 'mark-translated if it is a translation)',
               'warning');
      }
    } else if (!localeFile) {
      report(locale, file, 'The translation is missing', 'error');
      ok = false;
    } else if (manifest[file] !== blobHash(english)) {
      report(locale, file,
             'The English file changed after the translation was updated ' +
               '(see diff)',
             'warning');
    } else if (!checkTranslation(locale, file)) {
      ok = false;
    }
  }
  return ok;
}

function commandSync(locale) {
  const manifest = readManifest(locale);
  const localeDir = localeDocsDir(locale);
  for (const file of listDocs(docsDir)) {
    if (file in manifest) {
      continue;
    }
    const english = readFile(docsDir, file);
    const localeFile = readFile(localeDir, file);
    if (!localeFile || !localeFile.equals(english)) {
      fs.mkdirSync(path.dirname(path.join(localeDir, file)),
                   { recursive: true });
      fs.writeFileSync(path.join(localeDir, file), english);
      report(locale, file, 'Copied the English file');
    }
  }
  for (const file of new Set([...listDocs(localeDir),
                              ...Object.keys(manifest)])) {
    if (readFile(docsDir, file)) {
      continue;
    }
    fs.rmSync(path.join(localeDir, file), { force: true });
    delete manifest[file];
    report(locale, file, 'Removed because the English file was removed');
  }
  writeManifest(locale, manifest);
  return true;
}

function commandDiff(locale, files) {
  const manifest = readManifest(locale);
  for (const file of files) {
    if (!(file in manifest)) {
      throw new Error(`${locale}: ${file} isn't translated`);
    }
    const current = blobHash(readFile(docsDir, file));
    if (manifest[file] === current) {
      report(locale, file, 'The translation is up to date');
      continue;
    }
    // This works only if the English file was committed with the recorded
    // content.
    console.log(`${locale}: ${file}: Changes of docs/${file}:`);
    process.stdout.write(execFileSync(
      'git', ['diff', '--no-color', manifest[file], current],
      { cwd: websiteDir, encoding: 'utf-8' }));
  }
  return true;
}

function commandMarkTranslated(locale, files) {
  const manifest = readManifest(locale);
  let ok = true;
  for (const file of files) {
    if (!checkTranslation(locale, file)) {
      ok = false;
      continue;
    }
    manifest[file] = blobHash(readFile(docsDir, file));
    report(locale, file, 'Marked as translated');
  }
  writeManifest(locale, manifest);
  return ok;
}

const commands = {
  check: commandCheck,
  sync: commandSync,
  diff: commandDiff,
  'mark-translated': commandMarkTranslated,
};

function main(argv) {
  const [command, ...args] = argv;
  let locales = listLocales();
  const files = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--locale') {
      locales = [args[++i]];
    } else {
      files.push(args[i].split(path.sep).join('/'));
    }
  }
  if (!(command in commands)) {
    console.error('Usage: node scripts/i18n.mjs ' +
                  `{${Object.keys(commands).join('|')}} ` +
                  '[--locale <locale>] [file...]');
    return 2;
  }
  let ok = true;
  for (const locale of locales) {
    ok = commands[command](locale, files) && ok;
  }
  return ok ? 0 : 1;
}

process.exitCode = main(process.argv.slice(2));
