# Project Sekai Stickers

[![Vercel Deployment Status](https://img.shields.io/github/deployments/BedrockDigger/sekai-stickers/production?label=vercel&logo=vercel&logoColor=white)](https://sekai-stickers.vercel.app/)
[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![MIT License][license-shield]][license-url]

<p align="center">
  <a href="https://github.com/BedrockDigger/sekai-stickers">
    <img src="./public/og-image.png" alt="Project Sekai Stickers" width="200" height="200">
  </a>
</p>

<h2 align="center"><b>Project Sekai Stickers</b></h2>

<p align="center">
  A responsive, glassmorphic stamp studio to customize, copy, and download your favorite Project Sekai stickers!
  <br />
  <br />
  <a href="https://github.com/BedrockDigger/sekai-stickers/issues">Report Bug</a>
  ·
  <a href="https://github.com/BedrockDigger/sekai-stickers/issues">Request Feature</a>
</p>

## About

This is a modernized and actively maintained version of the Project Sekai Stickers web application, built with **Vite**, **React 19**, **TypeScript**, and **Tailwind CSS**. It features a dynamic character-themed glassmorphic studio UI (dark & light modes), direct canvas pointer dragging, unit/character filtering across all 786 stickers, and 1× / 2× HD PNG export.

[![Readme Card](https://github-readme-stats.vercel.app/api/pin/?username=BedrockDigger&repo=sekai-stickers&theme=tokyonight&show_owner=true&hide_border=true)](https://github.com/BedrockDigger/sekai-stickers)

## <img src="https://cdn.discordapp.com/emojis/859424401186095114.png" width="20px" height="20px"> Features

- **786 Stamps Across 6 Units & 26 Characters**: Browse with unit tabs, character filter pills, instant search, or the Random button.
- **Dynamic Character-Themed Glassmorphic UI**: Automatically adapts accent glows and WCAG-accessible controls to each character's signature color in both Dark and Light modes.
- **Interactive Studio Controls**:
  - Direct **drag-to-move text** on the canvas (mouse & touch) synced with X/Y sliders
  - Multiline text with one-click **New line** button, automatic font-proportional line spacing, and **Keep text on sticker switch** toggle
  - Font size, line spacing, rotation (`-180°` to `+180°`), text color override, and centered **Curved Text** with curvature slider
  - **1× (`296×256`)** and **2× HD (`592×512`)** transparent PNG Copy & Download
- **Responsive Design**: 2-column desktop studio and sticky-preview mobile layout with bottom-sheet sticker browser.

## <img src="https://cdn.discordapp.com/emojis/1028680849195020308.png" width="25px" height="25px"> Screenshots

<p align="center">
  <img src="public/screenshot.png" alt="Project Sekai Stickers App Screenshot" width="100%">
</p>

## 🛠️ Development

```bash
npm install
npm run dev       # Start Vite dev server on http://localhost:3000
npm run typecheck # Run TypeScript check
npm run test      # Run Vitest unit tests
npm run build     # Build production bundle into ./build
```

## ✨ Credits

- Original stickers from [Reddit](https://www.reddit.com/r/ProjectSekai/comments/x1h4v1/after_an_ungodly_amount_of_time_i_finally_made/)
- Additional stamps from [auto-sekai-retriever](https://github.com/Troverld/auto-sekai-retriever)
- Cropped images by [Modder4869](https://github.com/Modder4869)
- Original Website by [TheOriginalAyaka](https://github.com/TheOriginalAyaka)
- Forked, maintained, and modernized by [BedrockDigger](https://github.com/BedrockDigger)

## 🔐 License

Distributed under the MIT License. See [`LICENCE`](https://github.com/BedrockDigger/sekai-stickers/blob/main/LICENCE) for more information.

[contributors-shield]: https://img.shields.io/github/contributors/BedrockDigger/sekai-stickers.svg?style=for-the-badge
[contributors-url]: https://github.com/BedrockDigger/sekai-stickers/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/BedrockDigger/sekai-stickers.svg?style=for-the-badge
[forks-url]: https://github.com/BedrockDigger/sekai-stickers/network/members
[stars-shield]: https://img.shields.io/github/stars/BedrockDigger/sekai-stickers.svg?style=for-the-badge
[stars-url]: https://github.com/BedrockDigger/sekai-stickers/stargazers
[issues-shield]: https://img.shields.io/github/issues/BedrockDigger/sekai-stickers.svg?style=for-the-badge
[issues-url]: https://github.com/BedrockDigger/sekai-stickers/issues
[license-shield]: https://img.shields.io/github/license/BedrockDigger/sekai-stickers.svg?style=for-the-badge
[license-url]: https://github.com/BedrockDigger/sekai-stickers/blob/main/LICENCE
