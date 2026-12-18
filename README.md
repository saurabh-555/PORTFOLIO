# Saurabh Kumar · SDET Portfolio

Personal portfolio of Saurabh Kumar, Software Development Engineer in Test (SDET) and QA Automation Engineer based in Bengaluru, India.

**Live site:** https://saurabh-555.github.io/PORTFOLIO/

![Portfolio preview](assets/images/og-image.jpg)

## What's on the site

- Summary of 3+ years in web, Android and API test automation for P&C insurance platforms (CUBE, Duck Creek)
- Key numbers: 150+ test Playwright regression cut from 4 hours to under 1 hour, 600+ defects logged with a 95% in-sprint closure rate
- Experience at Coverstack Technologies and LTIMindtree
- Selected work: AI agents on MCP that write test suites, parallel Playwright regression, self-healing and fallback locators, API testing, Android automation with Appium, AI-assisted test design
- Skills, certifications with verification links, awards and education
- Downloadable resume (PDF)

## Tech

Plain HTML, CSS and JavaScript with no framework and no build step, served by GitHub Pages.

- Dark and light themes that follow the OS setting, with a manual toggle
- Self-hosted fonts (Inter, Space Grotesk, JetBrains Mono) and inline SVG icons, so the page makes no third-party requests
- Content Security Policy that allows only same-origin resources; no analytics or trackers
- Responsive from 360 px phones to wide desktops, with a print stylesheet
- Accessibility: semantic landmarks, skip link, keyboard-operable menu, visible focus states, reduced-motion support

## Project structure

```
index.html                  Page markup and structured data (JSON-LD)
assets/css/base.css         Fonts, colour tokens for both themes, reset, utilities
assets/css/layout.css       Header, hero, section layout, footer, breakpoints
assets/css/components.css   Buttons, chips, cards, terminal, timeline, print styles
assets/js/theme.js          Applies the saved or OS theme before first paint
assets/js/main.js           Theme toggle, mobile menu, scroll effects, email copy
assets/docs/                Resume PDF served by the download buttons
assets/fonts/               Self-hosted WOFF2 font files
assets/images/              Portrait, favicon, app icon, link-preview image
```

## Run locally

Any static file server works. From the repository root:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Updating content

- **Resume:** replace `assets/docs/Saurabh_Kumar_SDET.pdf`, keeping the same file name.
- **Text:** edit `index.html`. Each section is marked with a comment such as `<!-- Experience -->`.
- **Colours:** change the tokens at the top of `assets/css/base.css`. Dark theme values sit under `:root`, light theme values under `:root[data-theme="light"]`.

## Quality checks

Before release the page was checked with Playwright at 1440, 820 and 390 px in both themes (no console errors, no failed requests, no horizontal overflow), axe-core against WCAG 2.2 AA (0 violations) and html-validate (0 errors).

## Contact

- Email: saurabh.hazaribag555@gmail.com
- LinkedIn: https://www.linkedin.com/in/saurabh-kumar-195306297
