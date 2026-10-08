# Cyril’s portfolio — version 6 / The designer’s studio

A dark, skills-first UX/UI and Product Design portfolio. The homepage leads with six capabilities and the value each brings to a team, followed by an interactive “How I can help” explorer. Four case studies act as supporting evidence rather than dominating the homepage. Your 7+ years, latest supplied résumé, experience history, email, and five project snapshots are preserved.

Versions 1–5 and the live GitHub website are unchanged. No invented metrics, tool proficiency ratings, or research findings have been added. The case studies retain their existing labels for reconstructed process and provisional personas; confirm these against your actual work before publishing.

## Open and edit

Open `index.html` in a browser. No installation or build command is needed.

- `index.html`: hero, skills, team benefits, four challenge panels, selected work, experience, and contact.
- `css/studio.css`: the V6 homepage layout, colour accents, and original CSS artwork.
- `studio.js`: GSAP motion, challenge selection, featured screenshot selection, keyboard shortcuts, pause control, and reading progress.
- `style.css`: shared base and responsive navigation.
- `script.js`: menu, year, and case-study section links (also retains compatibility with the older gallery markup).
- `pages/`: four case studies.
- `css/case-study.css`, `css/motion.css`, `motion.js`: existing case-study presentation and motion.
- `assets/images/`: screenshots, favicon, and social cover.
- `assets/images/brands/`: six original-colour brand logos and their source links in `SOURCES.md`.
- `assets/documents/Cyril-Jose-Knifaharan-Resume.pdf`: your supplied résumé.
- `assets/vendor/gsap/`: locally bundled GSAP 3.15.0 core and ScrollTrigger, with original licence headers and attribution.

The locally bundled library enables coordinated entrances, scroll-linked illustration movement, staggered skill cards, and animated challenge artwork. Native scrolling is preserved. No CDN, external font, analytics, or API request is required to view the site.

## Accessibility and fallbacks

All content is readable without JavaScript. Without JavaScript, all four challenge panels are shown. With JavaScript, the selector buttons support Tab, Enter, Space, Left/Right arrows, Home, and End. Buttons keep focus when switching panels.

The screenshot collection is a straight, full-screen-image viewer with five project buttons, not a tilted horizontal scroller. The picker supports arrow keys, Home, End, Enter, and Space. Without JavaScript, all five screenshots are shown in sequence. There is no image zoom or image-opening action. Edit each figure and its corresponding picker button in `index.html` to update it.

The first two challenge illustrations use short, ordered transitions to reveal a workflow and a first product layout. They have no perpetual loops. Only the hero’s decorative orbit is clipped; the UX/UI shapes remain fully visible.

Motion respects the visitor’s reduced-motion preference, including changes made while the page is open. “Pause motion” reverts animations to their static layout. If the animation files are unavailable, the page remains usable and the challenge selector still works. Mobile artwork and layouts are adapted to smaller screens. There are no auto-playing background videos or scroll interception.

## Update GitHub Pages

Unzip the archive and open the inner `cyril-portfolio-v6` folder. Upload its **contents** to the root of your website repository, preserving folders:

`index.html`, `style.css`, `script.js`, `studio.js`, `motion.js`, `css/`, `pages/`, and `assets/`.

Include the entire `assets/vendor/gsap/` folder. Do not flatten folder contents into the repository root. No npm install or GitHub build workflow is needed. Keep a copy of your current site before replacing it, commit the update, and wait for GitHub Pages to deploy.

## Verification

Checked the homepage and four case studies at desktop, tablet, and mobile widths; image loading and internal links; challenge switching and keyboard focus; animation availability, pause/restart, and reduced-motion changes; and no-JavaScript/no-library fallbacks.
