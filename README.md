# youthactivityprofile.org

The community website for the Youth Activity Profile (YAP). Built the same way as
MoveYourWayIA.org: plain HTML and CSS, no build step, hosted free on GitHub Pages.
`CLAUDE.md` is the project brief (concept, copy rules, design system, guardrails).

## What's in this folder

| Path | What it is |
|---|---|
| `index.html` | **Home** page (built) |
| `about/`, `us/`, `international/`, `research/`, `resources/`, `join/` | The other six pages (tabs). Pages still marked "Coming soon" are outlines. |
| `us/active-schools/`, `us/get-access/`, `us/cspap/`, `us/guides/` | The sub-pages opened by the cards on the U.S. / Active Schools tab. |
| `us/join/` | **Join the YAP Partnership** (Champion / Ambassador / Partner, five stages). Linked from the Active Schools Partners card. |
| `us/tracker/` | **YAP Partnership map. Hidden:** not in the menu or linked anywhere, and search engines are asked to skip it. Add `?demo` to the address to preview it with made-up entries. |
| `files/` | PDFs: guides, sample reports, paper copy, flyers. |
| `docs/forms-setup.md` | How to build the two join forms, the welcome emails (Send As yap@iastate.edu) and the map's auto-update. |
| `tools/partner_records.py` | Used by Claude: merges international form responses into the partner spreadsheet and rebuilds the Approval Record. |
| `assets/css/site.css` | All styles. Brand colors are at the top (`EDIT HERE`). |
| `assets/js/site.js` | Small script: mobile menu, YouTube embed, and the lists from `data/`. |
| `assets/js/partner-map.js` | The partner-country map on the International page (reads `data/partners.js`; replaces the R/Quarto map). |
| `assets/img/` | Wordmark, Home hero photo (the photo half of `YAP Banners NEW/YAP Banner - Concept.png`; the words are live text), globe motif. |
| `data/*.js` | Lists that change often: webinars, news, partner countries, publications, the five adoption stages (`stages.js`) and the form links (`forms.js`). See `data/README.md`. |
| `data/us-partnership.csv` | Schools, districts and partners on the YAP Partnership map. Updated automatically by the GitHub Action from the join form. |
| `.github/` | The Action that updates the partnership map (same idea as the MoveYourWayIA pledge map). |
| `favicon.png` | Browser tab icon. |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are. |

## Preview on your computer

Double-click `index.html`. It opens in your browser and every page link works.
(Fonts load from Google Fonts when you're online.)

## Common edits

Open the file in VS Code and use Find (Ctrl+F):

- **Change wording:** search for the current text and type over it.
- **Add a webinar, news item, partner country or paper:** open the matching file in `data/`, copy a line, change the values.
- **Change the Home video:** it plays the full YAP video from the YAP YouTube channel (ID `eDmUuRfV4kA`). To swap in another (e.g. the 30-second video once it is uploaded), in `index.html` search for `data-youtube-id=` and paste the new video ID between the quotes. Never commit MP4 files.
- **Change the menu or footer:** they are repeated on every page. In VS Code use **Edit → Replace in Files** (Ctrl+Shift+H) so all seven pages change together.

## Editing card text (the "Site Content" folders)

On Greg's computer, `Documents\Claude\YAP\Website\Site Content\` has one folder per tab and one Word file per card.
Edit a file, save it, and tell Claude which ones changed. Claude copies the text into the pages.

## Showing the partnership map

When there is enough on it: in `us/index.html`, in the Active Schools Partners card, add a second button
`<a class="btn btn-outline" href="../us/tracker/index.html">See the map</a>`, and in `us/tracker/index.html` delete the
`<meta name="robots" ...>` line and the "Preview" banner line.

## Rules (from CLAUDE.md)

- No link to the FNPA / myfnpa.org.
- U.S. schools are always sent to https://yap.activeschoolsus.org for access.
- Describe Active Schools as a *partnership*; don't claim a formal agreement.
- Don't describe the international work as an Active Schools initiative.
- Only list international partners Greg has approved.
- Keep the footer copyright block exactly as on yap.activeschoolsus.org.

## Going live (same steps as MoveYourWayIA.org)

1. **Check with ISU** whether a site outside `iastate.edu` needs approval, and how ISU names and logos may be used.
2. **Register the domain** `youthactivityprofile.org` under a shared lab account (yap@iastate.edu), with auto-renew and WHOIS privacy on.
3. **GitHub Pages:** in the repository go to **Settings → Pages**, Source **Deploy from a branch**, branch `main`, folder `/ (root)`. The site appears at `https://<account>.github.io/<repository>/` in about a minute.
4. **Custom domain:** in **Settings → Pages → Custom domain** enter `youthactivityprofile.org` (GitHub adds a `CNAME` file). At the registrar add four A records for `@` (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a CNAME `www` → `<account>.github.io`. Remove any parking records.
5. **HTTPS:** tick **Enforce HTTPS** once it's offered, then test every page on a phone and a computer.

## Open items

- [ ] Hosting/registrar and GitHub repository owner.
- [ ] Smartsheet user-group form: the Join page links the form from the earlier research-site draft. Confirm or replace it.
- [ ] YouTube ID for the 30-second video.
- [ ] First real webinar date (`data/webinars.js` has a placeholder).
- [ ] Approved public list of international partners.
- [ ] Who maintains the site (Madhawa?).
