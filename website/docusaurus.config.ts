// Copyright 2025-2026 Enactic, Inc.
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

import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import fs from 'fs';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

function loadPopularIssues() {
  const popularIssuesPath = 'static/data/popular-issues.json';
  if (fs.existsSync(popularIssuesPath)) {
    return JSON.parse(fs.readFileSync(popularIssuesPath).toString());
  } else {
    // If you need popular issues, please run: npm run fetch-popular-issues
    return [];
  }
}

const config: Config = {
  title: 'OpenArm',
  tagline: 'An Open-Source Robot Arm for Human Manipulation Data Collection',
  favicon: 'img/logo.svg',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  url: 'https://docs.openarm.dev/',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'enactic', // Usually your GitHub org/user name.
  projectName: 'openarm', // Usually your repo name.

  onBrokenLinks: 'throw',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ja'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          remarkPlugins: [require('remark-math')],
          rehypePlugins: [require('rehype-katex')],
          showLastUpdateTime: true,

          // Versioning.
          lastVersion: 'current',
          versions: {
            current: {
              label: '2.0',
              // 2.0 is the default version, served at `/`.
            },
            '1.0': {
              label: '1.0',
              path: '1.0',
            },
          },
        },
        blog: {
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
          remarkPlugins: [require('remark-math')],
          rehypePlugins: [require('rehype-katex')],
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  markdown: {
    mermaid: true,
    preprocessor: ({ filePath: _filePath, fileContent }) => {
      return fileContent.replaceAll('{{OPENARM_CAN_VERSION}}', '1.2.2');
    },
  },

  themes: ['@docusaurus/theme-mermaid'],

  plugins: [
    './src/plugins/csv-loader/index.ts',
    './src/plugins/shared-assets/index.ts',
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: [
          { from: '/getting-started/contribute', to: '/overview/contribute' },
          { from: '/getting-started/project-overview', to: '/' },
          { from: '/getting-started/safety-guide', to: '/overview/safety-guide' },
          { from: '/1.0/purchase', to: '/purchase' },
          // Setup pages moved under /setup/openarm-setup/ when KER Setup was added
          { from: '/setup/motor-id', to: '/setup/openarm-setup/motor-id' },
          { from: '/setup/can-setup', to: '/setup/openarm-setup/can-setup' },
          { from: '/setup/configure-test', to: '/setup/openarm-setup/configure-test' },
          { from: '/setup/motor-config', to: '/setup/openarm-setup/motor-config' },
          { from: '/setup/run-demo', to: '/setup/openarm-setup/run-demo' },
          { from: '/api-reference/setup', to: '/setup/openarm-setup' },
          { from: '/api-reference/setup/motor-id', to: '/setup/openarm-setup/motor-id' },
          { from: '/api-reference/setup/can-setup', to: '/setup/openarm-setup/can-setup' },
          { from: '/api-reference/setup/configure-test', to: '/setup/openarm-setup/configure-test' },
          { from: '/api-reference/setup/motor-config', to: '/setup/openarm-setup/motor-config' },
          { from: '/api-reference/setup/run-demo', to: '/setup/openarm-setup/run-demo' },
          { from: '/api-reference/setup/motor-firmware-update', to: '/setup/openarm-setup/motor-firmware-update' },
          { from: '/tutorial/data-collection', to: '/tutorial/data-collection-vr' },
          // The Isaac Lab page for OpenArm 1.0 was removed from the 2.0 docs
          { from: '/simulation', to: '/1.0/simulation/' },
          // The OpenArm Cell jig is replaced by the calibration with the mechanical limits
          { from: '/hardware/openarm-cell/calibration-workflow', to: '/setup/openarm-setup/motor-config#zero-position-calibration-in-openarm-cell' }
        ],
        createRedirects(existingPath: string) {
          const removedInV2 = [
            '/1.0/hardware/assembly-guide',
            '/1.0/hardware/bill-of-materials',
            '/1.0/hardware/specifications',
            '/1.0/hardware/wiring-and-casing-guide',
            '/1.0/software',
            '/1.0/teleop',
          ];
          if (!removedInV2.some((path) => existingPath.startsWith(path))) {
            return;
          }
          return [existingPath.replace(/^\/1\.0/, '')];
        },
      },
    ],
  ],

  themeConfig: {
    // Replace with your project's social card
    image: 'img/social-card.svg',
    navbar: {
      title: 'OpenArm',
      logo: {
        alt: 'OpenArm Logo',
        src: 'img/logo.svg',
        srcDark: 'img/logo-white.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'overviewSidebar',
          position: 'left',
          label: 'Overview',
        },
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: 'Tutorial',
          docsVersions: ['current'],
        },
        {
          type: 'docSidebar',
          sidebarId: 'hardwareSidebar',
          position: 'left',
          label: 'Hardware',
        },
        {
          type: 'docSidebar',
          sidebarId: 'setupSidebar',
          position: 'left',
          label: 'Setup',
          docsVersions: ['current'],
        },
        {
          type: 'docSidebar',
          sidebarId: 'softwareSidebar',
          position: 'left',
          label: 'Software',
          docsVersions: ['1.0'],
        },
        {
          type: 'docSidebar',
          sidebarId: 'apiReferenceSidebar',
          position: 'left',
          label: 'API Reference',
          docsVersions: ['current'],
        },
        {
          type: 'docSidebar',
          sidebarId: 'datasetSidebar',
          position: 'left',
          label: 'Dataset',
          docsVersions: ['current'],
        },
        {
          type: 'docSidebar',
          sidebarId: 'teleopSidebar',
          position: 'left',
          label: 'Teleop',
          docsVersions: ['1.0'],
        },
        {
          type: 'docSidebar',
          sidebarId: 'simulationSidebar',
          position: 'left',
          label: 'Simulation',
          docsVersions: ['1.0'],
        },
        {
          type: 'docSidebar',
          sidebarId: 'purchaseSidebar',
          position: 'left',
          label: 'Purchase',
          docsVersions: ['current'],
        },
        {
          type: 'docSidebar',
          sidebarId: 'faqSidebar',
          position: 'left',
          label: 'FAQ',
        },
        // {to: '/blog', label: 'Blog', position: 'left'},
        {
          href: 'https://github.com/enactic/openarm',
          label: 'GitHub',
          position: 'right',
        },
        {
          type: 'docsVersionDropdown',
          position: 'right',
        },
        {
          type: 'localeDropdown',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Overview',
              to: '/',
            },
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'Discord',
              href: 'https://discord.gg/FsZaZ4z3We',
            },
            {
              label: 'X',
              href: 'https://x.com/enactic_ai',
            },
          ],
        },
        {
          title: 'More',
          items: [
            // {
            //   label: 'Blog',
            //   to: '/blog',
            // },
            {
              label: 'GitHub',
              href: 'https://github.com/enactic/openarm',
            },
          ],
        },
      ],
      copyright: `Copyright © 2025-${new Date().getFullYear()} Enactic, Inc. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
    algolia: {
      appId: 'WFE3AFZ6YT',
      apiKey: '5e6864985fbbe054d69963cf00aff9e1',
      indexName: 'OpenArm documents',
    },
  } satisfies Preset.ThemeConfig,

  customFields: {
    popularIssues: loadPopularIssues(),
  },
};

export default config;
