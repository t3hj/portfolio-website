# Tehj Patel — Software Engineering Portfolio

[View the portfolio](https://t3hj.github.io/portfolio-website/)

A static HTML, CSS and JavaScript portfolio for graduate and junior software
engineering applications. It presents project evidence, implementation decisions,
current limitations, professional experience and a downloadable CV.

## Start here

- **Local Lens:** final-year civic reporting project, built with Streamlit,
  Python, Supabase and optional vision analysis.
- **RoboThink Register:** operational staff software with React, TypeScript,
  Supabase and tested attendance/progression rules.
- **Sillage:** a free fragrance tracker and journal — 2,097 scents across 192 brands, 560 guides on 599 pages and 134 bottle photos (1 Jan 2027), with offline support.
- **ForgeFlow:** repository-analysis prototype; incomplete pipeline connections
  are explicitly labelled.
- **Sentinel (paused):** deterministic security-operations simulation with controlled,
  human-approved remediation; not a live AI analyst.

## Preview locally

No npm dependencies, build step or credentials are required for the main website.

```sh
git clone https://github.com/t3hj/portfolio-website.git
cd portfolio-website
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://localhost:4173`. On Windows, use `python` instead of `python3` if needed.
A local HTTP server supports demo assets and fetch requests more reliably than
opening HTML with a `file:` URL.

## Checks

```sh
node --test tests/site.test.js
```

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Main portfolio: work, about, skills, experience, education and contact |
| `styles/home.css`, `styles/layout.css` | Main page styling and responsive layouts |
| `scripts/main.js` | Project filters, carousel, disclosure controls and interactions |
| `scripts/github-stats.js` | Public GitHub statistics with a fallback state |
| `about.html`, `projects.html`, `skills.html`, `contact.html` | Plain redirect stubs to the matching homepage sections; they hold no content of their own |
| `guestbook.html` | Doodle guestbook; entries are submitted through GitHub and moderated |
| `assets/projects/` | Project captures, provenance notes and screenshot manifest |
| `demos/` | Browser demos; see the attribution and adaptation notes there |
| `Tehj_Patel_CV.pdf` | CV PDF (Dec 2026) — download links pulled 1 Jan 2027; needs regenerating against the checked claims before it is linked or sent again; do not send it as current |

## Review before publishing

1. Check desktop and phone layouts, keyboard navigation and reduced-motion behaviour.
2. Exercise each project filter, carousel arrows and the Other Projects disclosure.
3. Check local links, screenshots and the CV download. Keep LinkedIn URLs consistent.
4. Verify each demo's access label: public, account required, staff-only or prototype.
5. Keep claims aligned with repository code. Do not imply model integration,
   cross-device sync or production readiness where only a prototype exists.
6. Use only consented images or synthetic data. Staff/student records and private
   collection backups must never appear in screenshots.
7. Update the screenshot manifest when replacing a capture, preserving attribution.

Contact is email and social links on the homepage; there is no contact form.
Public GitHub stats and externally hosted fonts/icons require network access.

## Deployment

The live website is served by GitHub Pages. Changes on a review branch are
proposals; merging to the publishing branch can update the live site. Review the
pull request before merging. No deployment command is needed for local preview.

## License

See [LICENSE](LICENSE) for the website licence. Demo and third-party asset licences
are documented separately in [demos](demos/README.md) and
[project screenshots](assets/projects/README.md).
