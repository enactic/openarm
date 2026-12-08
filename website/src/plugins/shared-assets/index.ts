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

// Shares images, videos and other files between locales.
//
// Docusaurus builds each locale as a separate site, so webpack emits every
// required file again under `build/<locale>/assets/`. The file names contain a
// content hash, so these copies are the same as the files of the default
// locale under `build/assets/`.
//
// For the non-default locales, this plugin makes `file-loader` and
// `url-loader` refer to the files of the default locale and not emit their
// own copies. The default locale is built first, so `postBuild` checks that
// every file that a page refers to exists.
//
// This only applies when all locales are built together, so the base URL of
// the locale ends with its path, such as `/ja/`. `docusaurus start` and
// `docusaurus build --locale ja` build one locale at `/`, so they keep their
// own copies.

import fs from 'fs';
import path from 'path';
import type { LoadContext, Plugin } from '@docusaurus/types';
import type { Configuration, RuleSetRule, RuleSetUseItem } from 'webpack';

const sharedLoaders = ['file-loader', 'url-loader'];

type SharedOptions = {
  publicPath: string;
  emitFile: false;
};

function isSharedLoader(loader: string): boolean {
  return sharedLoaders.some((name) =>
    loader === name ||
    loader.includes(`${path.sep}${name}${path.sep}`));
}

function shareUseItem(item: RuleSetUseItem,
                      shared: SharedOptions): RuleSetUseItem {
  if (typeof item === 'string') {
    return isSharedLoader(item) ? { loader: item, options: shared } : item;
  }
  if (typeof item !== 'object' || !item || typeof item.loader !== 'string' ||
      !isSharedLoader(item.loader)) {
    return item;
  }
  const options = typeof item.options === 'object' ? item.options : {};
  return { ...item, options: { ...options, ...shared } };
}

function shareRule(rule: RuleSetRule, shared: SharedOptions): void {
  if (Array.isArray(rule.use)) {
    rule.use = rule.use.map((item) => item ? shareUseItem(item, shared) : item);
  } else if (rule.use && typeof rule.use !== 'function') {
    rule.use = shareUseItem(rule.use, shared);
  }
  if (typeof rule.loader === 'string' && isSharedLoader(rule.loader)) {
    const options = typeof rule.options === 'object' ? rule.options : {};
    rule.options = { ...options, ...shared };
  }
  for (const nested of [...(rule.oneOf ?? []), ...(rule.rules ?? [])]) {
    if (nested && typeof nested === 'object') {
      shareRule(nested, shared);
    }
  }
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function listFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name));
}

export default function sharedAssets(context: LoadContext): Plugin {
  const { i18n, siteConfig } = context;
  // The base URL of this locale, such as `/ja/` or `/openarm/ja/`.
  const baseUrl = siteConfig.baseUrl;
  const localeSuffix = `${i18n.localeConfigs[i18n.currentLocale].path}/`;
  const enabled = i18n.currentLocale !== i18n.defaultLocale &&
    baseUrl.endsWith(`/${localeSuffix}`);
  // The base URL of the default locale, such as `/` or `/openarm/`.
  const defaultBaseUrl = baseUrl.slice(0, -localeSuffix.length);

  return {
    name: 'shared-assets-plugin',
    configureWebpack(config: Configuration) {
      // The persistent cache is per locale but doesn't depend on the base URL
      // or on this plugin. Use another cache when this plugin changes the
      // loaders, so that `docusaurus build --locale ja` doesn't reuse the
      // modules that refer to the default locale.
      const cacheSettings = [
        typeof config.cache === 'object' ? config.cache : undefined,
        (config.experiments as {cache?: unknown} | undefined)?.cache,
      ];
      for (const cache of cacheSettings) {
        if (!cache || typeof cache !== 'object') {
          continue;
        }
        const settings = cache as {
          version?: string;
          buildDependencies?: string[] | {config?: string[]};
        };
        if (enabled) {
          settings.version = `${settings.version ?? ''}-shared-assets`;
        }
        if (Array.isArray(settings.buildDependencies)) {
          settings.buildDependencies.push(__filename);
        } else if (settings.buildDependencies?.config) {
          settings.buildDependencies.config.push(__filename);
        }
      }
      if (!enabled) {
        return {};
      }
      const shared: SharedOptions = {
        publicPath: defaultBaseUrl,
        emitFile: false,
      };
      for (const rule of config.module?.rules ?? []) {
        if (rule && typeof rule === 'object') {
          shareRule(rule, shared);
        }
      }
      return {};
    },
    async postBuild({ outDir }) {
      if (!enabled) {
        return;
      }
      const defaultOutDir = path.dirname(outDir);
      // Matches URLs such as `/ja/assets/js/main.js` (this locale) and
      // `/assets/images/logo.png` (the default locale). This locale is tried
      // first because its base URL starts with the default one. It also
      // matches `/0123...cdef.csv`: `file-loader` without the `name` option
      // emits files at the top level with their content hash as the name.
      const urlPattern = new RegExp(
        `(?<=["'=(\\s,])(${escapeRegExp(baseUrl)}|` +
          `${escapeRegExp(defaultBaseUrl)})` +
          `(assets/[^"'\\s<>)?#]+|[0-9a-f]{32}\\.[A-Za-z0-9]+(?=["'\\s<>)?#]))`,
        'g');
      const missing = new Set<string>();
      for (const file of listFiles(outDir)) {
        if (!/\.(?:html|js|css)$/.test(file)) {
          continue;
        }
        const content = fs.readFileSync(file, 'utf-8');
        for (const [url, base, assetPath] of content.matchAll(urlPattern)) {
          const dir = base === baseUrl ? outDir : defaultOutDir;
          if (!fs.existsSync(path.join(dir, assetPath))) {
            missing.add(url);
          }
        }
      }
      if (missing.size > 0) {
        throw new Error(
          `The ${i18n.currentLocale} locale refers to files that don't exist:\n` +
          [...missing].sort().map((url) => `- ${url}`).join('\n'));
      }
    },
  };
}
