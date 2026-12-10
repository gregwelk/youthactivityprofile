# youthactivityprofile.org

The community website for the Youth Activity Profile (YAP). Built the same way as
MoveYourWayIA.org: plain HTML and CSS, no build step, hosted free on GitHub Pages.
`CLAUDE.md` is the project brief (concept, copy rules, design system, guardrails).

## What's in this folder

| Path | What it is |
|---|---|
| `index.html` | **Home** page (built) |
| `about/`, `us/`, `international/`, `research/`, `resources/`, `join/` | The other six pages. Each `index.html` is a placeholder with the planned outline. |
| `assets/css/site.css` | All styles. Brand colors are at the top (`EDIT HERE`). |
| `assets/js/site.js` | Small script: mobile menu, YouTube embed, and the lists from `data/`. |
| `assets/js/partner-map.js` | The partner-country map on the International page (reads `data/partners.js`; replaces the R/Quarto map). |
| `assets/img/` | Wordmark, hero photo (cropped from the Kid profile banner), globe motif. |
| `data/*.js` | Lists that change often: webinars, news, partner countries, publications. See `data/README.md`. |
| `favicon.png` | Browser tab icon. |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are. |

## Preview on your computer

Double-click `index.html`. It opens in your browser and every page link works.
(Fonts load from Google Fonts when you're online.)

## Common edits

Open the file in VS Code and use Find (Ctrl+F):

- **Change wording:** search for the current text and type over it.
- **Add a webinar, news item, partner country or paper:** open the matching file in `data/`, copy a line, change the values.
- **Show the 30-second video:** upload `YAP_30sVideoOne_v2a.mp4` to the YAP YouTube channel, then in `index.html` search for `data-youtube-id=""` and paste the video ID between the quotes. Never commit MP4 files.
- **Change the menu or footer:** they are repeated on every page. In VS Code use **Edit → Replace in Files** (Ctrl+Shift+H) so all seven pages change together.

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
