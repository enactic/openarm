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
// current/` for every file in `docs/`. A translated file has the Git blob
// hash of the English file that it is based on in its front matter:
//
//   ---
//   title: ...
//   translated_from: <blob hash>
//   ---
//
// The hash is in each file instead of in one list, so that pull requests
// that translate different files don't conflict.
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
// The front matter key of the Git blob hash of the English file that a
// translation is based on.
const sourceHashKey = 'translated_from';
// Accepts CRLF and empty front matter. `website/.gitattributes` keeps the
// docs in LF, but a file may still have CRLF, and treating a translation
// as a copy because of it would let `sync` overwrite the translation.
const frontMatterPattern = /^---\r?\n(?:([\s\S]*?)\r?\n)?---(?:\r?\n|$)/;

function localeDocsDir(locale) {
  return path.join(i18nDir, locale, 'docusaurus-plugin-content-docs',
                   'current');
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

// Returns the lines of the front matter of `text`, or null if it has no
// front matter.
function frontMatterLines(text) {
  const match = frontMatterPattern.exec(text);
  if (!match) {
    return null;
  }
  return match[1] === undefined ? [] : match[1].split(/\r?\n/);
}

function isSourceHashLine(line) {
  return line.startsWith(`${sourceHashKey}:`);
}

// Returns the value of `translated_from` in `content`, or null if
// `content` doesn't have it, which means that `content` isn't a
// translation. The value may not be a valid hash; see isValidHash().
function readSourceHash(content) {
  if (!content) {
    return null;
  }
  const lines = frontMatterLines(content.toString('utf-8'));
  const line = lines?.find(isSourceHashLine);
  if (line === undefined) {
    return null;
  }
  return line.slice(sourceHashKey.length + 1).trim()
    .replace(/^(["'])(.*)\1$/, '$2')
    .toLowerCase();
}

function isValidHash(hash) {
  return /^[0-9a-f]{40}$/.test(hash);
}

// Returns `content` with `hash` as the hash of the English file that it is
// based on.
function writeSourceHash(content, hash) {
  const text = content.toString('utf-8');
  const newline = text.includes('\r\n') ? '\r\n' : '\n';
  const line = `${sourceHashKey}: ${hash}`;
  const lines = frontMatterLines(text);
  if (!lines) {
    return `---${newline}${line}${newline}---${newline}${text}`;
  }
  const body = text.slice(frontMatterPattern.exec(text)[0].length);
  const newLines = [...lines.filter((frontMatterLine) =>
    !isSourceHashLine(frontMatterLine)), line];
  return `---${newline}${newLines.join(newline)}${newline}---${newline}` +
    body;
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
  let body = content.replace(/\r\n/g, '\n');
  const frontMatter = {};
  const frontMatterMatch = frontMatterPattern.exec(body);
  if (frontMatterMatch) {
    for (const line of frontMatterLines(body)) {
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
    if (key === sourceHashKey) {
      continue;
    }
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
  const localeDir = localeDocsDir(locale);
  let ok = true;
  const files = new Set([...listDocs(docsDir), ...listDocs(localeDir)]);
  for (const file of [...files].sort()) {
    const english = readFile(docsDir, file);
    const localeFile = readFile(localeDir, file);
    const sourceHash = readSourceHash(localeFile);
    if (!english) {
      report(locale, file, 'The English file was removed (run sync)',
             'warning');
    } else if (sourceHash === null) {
      if (!localeFile || !localeFile.equals(english)) {
        report(locale, file,
               'The copy differs from the English file (run sync, or ' +
                 'mark-translated if it is a translation)',
               'warning');
      }
    } else if (!isValidHash(sourceHash)) {
      report(locale, file,
             `${sourceHashKey} isn't a Git blob hash (run mark-translated ` +
               'after checking the translation)',
             'error');
      ok = false;
    } else if (sourceHash !== blobHash(english)) {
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
  const localeDir = localeDocsDir(locale);
  for (const file of listDocs(docsDir)) {
    const english = readFile(docsDir, file);
    const localeFile = readFile(localeDir, file);
    // Don't overwrite a translation even if its hash is broken.
    if (readSourceHash(localeFile) !== null) {
      continue;
    }
    if (!localeFile || !localeFile.equals(english)) {
      fs.mkdirSync(path.dirname(path.join(localeDir, file)),
                   { recursive: true });
      fs.writeFileSync(path.join(localeDir, file), english);
      report(locale, file, 'Copied the English file');
    }
  }
  for (const file of listDocs(localeDir)) {
    if (readFile(docsDir, file)) {
      continue;
    }
    fs.rmSync(path.join(localeDir, file), { force: true });
    report(locale, file, 'Removed because the English file was removed');
  }
  return true;
}

function commandDiff(locale, files) {
  for (const file of files) {
    const sourceHash = readSourceHash(readFile(localeDocsDir(locale), file));
    if (sourceHash === null) {
      throw new Error(`${locale}: ${file} isn't translated`);
    }
    if (!isValidHash(sourceHash)) {
      throw new Error(`${locale}: ${file}: ${sourceHashKey} isn't a Git ` +
                      'blob hash');
    }
    const current = blobHash(readFile(docsDir, file));
    if (sourceHash === current) {
      report(locale, file, 'The translation is up to date');
      continue;
    }
    // This works only if the English file was committed with the recorded
    // content.
    console.log(`${locale}: ${file}: Changes of docs/${file}:`);
    process.stdout.write(execFileSync(
      'git', ['diff', '--no-color', sourceHash, current],
      { cwd: websiteDir, encoding: 'utf-8' }));
  }
  return true;
}

function commandMarkTranslated(locale, files) {
  const localeDir = localeDocsDir(locale);
  let ok = true;
  for (const file of files) {
    if (!checkTranslation(locale, file)) {
      ok = false;
      continue;
    }
    const hash = blobHash(readFile(docsDir, file));
    fs.writeFileSync(path.join(localeDir, file),
                     writeSourceHash(readFile(localeDir, file), hash));
    report(locale, file, 'Marked as translated');
  }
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
