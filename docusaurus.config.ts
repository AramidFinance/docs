import { themes as prismThemes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";

const config: Config = {
  title: "Aramid Finance Documentation",
  tagline: "Secure and Efficient Cross-Chain Protocol",
  favicon: "img/favicon.ico",

  url: "https://docs.aramid.finance",
  baseUrl: "/",

  organizationName: "AramidFinance",
  projectName: "docs",

  onBrokenLinks: "throw",
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "warn",
    },
  },

  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          editUrl: "https://github.com/AramidFinance/docs/tree/main/",
        },
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: "img/logo-2.png",
    navbar: {
      title: "Aramid Finance",
      logo: {
        alt: "Aramid Finance Logo",
        src: "img/aramid-logo.svg",
      },
      items: [
        {
          type: "docSidebar",
          sidebarId: "docs",
          position: "left",
          label: "Documentation",
        },
        {
          href: "https://aramid.finance",
          label: "Homepage",
          position: "right",
        },
        {
          href: "https://app.aramid.finance",
          label: "Bridge App",
          position: "right",
        },
        {
          href: "https://github.com/AramidFinance/docs",
          label: "GitHub",
          position: "right",
        },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "Documentation",
          items: [
            {
              label: "📚 Getting Started",
              to: "/docs/intro",
            },
            {
              label: "🌐 Supported Networks",
              to: "/docs/supported-networks-and-assets",
            },
            {
              label: "🔗 Using Aramid Bridge",
              to: "/docs/using-aramid-bridge",
            },
            {
              label: "🔗 Arbitrage & Claim",
              to: "/docs/arbitrage",
            },
          ],
        },
        {
          title: "Community",
          items: [
            {
              label: "Discord",
              href: "https://discord.gg/gAku95M5TB",
            },
            {
              label: "Twitter",
              href: "https://twitter.com/aramidfinance",
            },
          ],
        },
        {
          title: "More",
          items: [
            {
              label: "GitHub",
              href: "https://github.com/AramidFinance/docs",
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Aramid Finance. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
