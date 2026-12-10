# CLAUDE.md: youthactivityprofile.org (YAP Community Website)

Handoff brief from the "YAP" Claude Project (chat) to Claude Code. Keep this file in the repo root. The Project chat owns concept, strategy and copy; Claude Code owns the build. When something here changes, update it in both places.

## 1. What this site is
youthactivityprofile.org is the **front door and community of practice** for the Youth Activity Profile (YAP). It is the bridge between:
- the **YAP tool**, which lives inside Active Schools at https://yap.activeschoolsus.org, and
- the **wider community**: US researchers and collaborators, plus international partners who want to bring the YAP to their country.

The visitor path is **Learn → Join → Access**. The site never competes with the Active Schools platform: US schools are always routed there for access.

Owners: Greg Welk (Iowa State University, PAHP Lab) and Madhawa Perera (Ph.D. student, international partnerships). Contact: yap@iastate.edu

## 2. How it fits the bigger effort (three tracks)
| Track | Job |
|---|---|
| MPEES review paper | The concept and the case (assessment vs. measurement; research *with* schools; CSPAP applications) |
| Strategy | The structure: formalize the ISU–Active Schools affiliation; business model for research and international partners |
| **Website (this repo)** | **The bridge and the engagement engine**: used to engage and re-engage partners so that GoPE (Global Observatory for Physical Education network, doi:10.1123/jpah.2024-0170) and similar networks come to see it as a strategy |

## 3. Core messages (use consistently in the copy)
- **Assess *and* promote** physical activity: the tool also teaches students about their own activity.
- Tagline: **"Designed for Kids | Developed for Schools."**
- **Calibrated self-report:** the YAP is calibrated against accelerometry, giving group-level estimates for school time, out-of-school time and sedentary time.
- The 15 items: Q1–5 school-time PA, Q6–10 out-of-school PA, Q11–15 sedentary. Embedded behavioral surveys are based on the YPAP model (Welk, 1999).
- **Value at every level:** students (awareness), teachers (pedagogy), schools (CSPAP planning and evaluation), districts and public health (surveillance), researchers.
- **With schools, not just through them:** schools learn to use their own data to guide their own programming (e.g. SWITCH in Iowa).
- Use the word **"assessment"** of PA, not "measurement".
- Implementation takes 15–20 minutes; it can be used in single classes, single grades or the whole school. **Free for schools and districts engaged in Active Schools.**
- International: built-in **translation capabilities**, and the content management system can be customized for research and country use.

## 4. Site map
Top navigation: **Home · About · U.S. / Active Schools · International Applications · Research · Resources · Join the Community**

- **Home:** hero in the banner style ("The YOUth Activity Profile is all about YOU."); three buttons: *Use the YAP in U.S. Schools* / *Partner Internationally* / *Join the User Group*; a "How it works" strip (15 questions → calibrated estimates → student and group reports); value-by-level tiles; the 30-second video; next webinar and news.
- **About:** purpose; a short assessment-vs-measurement note; history timeline (YPAP model 1999 → youth PA assessment papers 2000/2008 → YAP calibration 2017 → online calibration JMPB 2021 → Active Schools integration → international translation, ISBNPA); team; ISU PAHP Lab.
- **U.S. / Active Schools** (renamed from U.S. Applications, Dec 10, 2026): five cards, each opening its own sub-page: the Active Schools partnership (links back to activeschoolsus.org); how to get access; CSPAP; guides and samples; **Active Schools Partners** → *Join the YAP Partnership* page (Champion = teachers/schools, Ambassador = districts, Partner = state partners/organizations/researchers; stages Exploring → Planning → Piloting → Implementing → Sustaining). A U.S. partnership map at `us/tracker/` stays hidden until Greg says it can go live. Original outline: step-by-step "How to get access" linking to yap.activeschoolsus.org; CSPAP use cases; SWITCH and other US examples; Implementation and Coordinator Guides; sample reports; paper copy; US collaborators list.
- **International Applications:** vision (a standardized, school-embedded tool for youth PA assessment and surveillance); what partners get (translated interface, a country project space, reports, support); onboarding pathway (1 Express interest → 2 Agreement → 3 Translation and adaptation → 4 Pilot → 5 Country page live); **Partner Countries directory** (a card or sub-page per country: lead institution, languages, status, publications); international flyer.
- **Research:** validity and calibration summary; items and survey modules; publications list; data and collaboration requests; how to cite.
- **Resources:** videos (site tour, login, activity opportunities form, YouTube), guides, flyers, sample reports, research user-group handout.
- **Join the Community:** three communities: YAP ActiveSchools User Community (Champions), YAP ActiveSchools Partner Community (Ambassadors and Partners), YAP International Community (international stages Exploring → Translating → Piloting → Implementing → Scaling; the U.S. is Scaling). Welcome emails Send As yap@iastate.edu (see docs/forms-setup.md). The Active Schools Smartsheet access form stays on the YAP page at Active Schools. Original outline: Smartsheet registration embed (fields: role, organization, country, interest = school use / research / country partnership); webinar series (upcoming and archive); opt-in member list.

## 5. Design system
- Background: **white or light gray (~#F5F5F7)**. Do NOT use the old yellow background.
- Purple/indigo **~#3A4FA3** for headings, nav and buttons; yellow **~#F2C81D** for highlights and callouts; charcoal (~#222) for body text. Sample exact values from the banner and wordmark files before finalizing.
- Bold geometric sans for display text (the banner uses a Futura/Gotham-like face; Montserrat or similar as a web fallback); a clean sans for body text.
- Banner motif: purple duotone photo, diagonal split, "YOU" in a yellow or purple block.
- U.S. and International pages share one template; International pages add a subtle globe motif.
- **Footer must keep the Active Schools footer and copyright line exactly as it appears on yap.activeschoolsus.org** (text still to be pasted in; placeholder for now). Also: "YAP was developed by the Physical Activity and Health Promotion Lab at Iowa State University."

## 6. Existing assets (on Greg's computer: Documents\Claude\YAP\Website)
- `YAP Profile Banners OLD/`: Teen, Kid, Middle and generic profile banners (JPG)
- `YAP Website OLD/YAP Website Graphics/Model Farm Mockup Images/`: purple wordmarks, favicon, photos, icons
- `YAP Website OLD/Design Documents - Model Farm/`: earlier site designs (v2a, V3A PDFs)
- `YAP Website OLD/Files for Posting/`: school flyer, sample group and individual reports, About banner
- `YAP Website OLD/*.docx`: old About and Affiliations copy
- Flyers: `YAP_School_US_Flyer_(New).pdf`, `YAP_School_International_Flyer_(New).pdf`
- Guides: YAP Coordinators Guide, YAP Implementation Guide (2022), YAP paper copy, Research User Group Handout (.docx)
- Videos: `YAP_30sVideoOne_v2a.mp4`, plus `YAP Videos OLD/` (site tour, login, activity form, full video, YouTube channel doc). **Host video on YouTube and embed it; don't commit MP4s to the repo.**

## 7. Guardrails
- **No link to the FNPA / myfnpa.org.** Borrow only the user-group mechanics (join form, member lists, webinars, references).
- The international vision is public on this site but is **not** part of the Active Schools strategic plan discussions. Don't describe it as an Active Schools initiative.
- Don't claim a formal ISU–Active Schools agreement on the site; that is still being formalized. Describe it as a partnership.
- Only list international partners Greg has approved for public listing.

## 8. Suggested build approach (confirm with Greg)
- Static site (plain HTML/CSS, or a simple generator such as Eleventy/Astro) in a GitHub repo, deployed via GitHub Pages or Netlify, with the youthactivityprofile.org DNS pointed at it.
- Keep content in Markdown/data files (e.g. `data/partners.yml`, `data/publications.yml`, `data/webinars.yml`) so new partner countries and papers are one-line additions.
- Mobile-first, accessible (WCAG AA contrast: check yellow on white), fast; with translation in mind (avoid text baked into images).

## 9. Open items
1. Exact Active Schools footer and copyright text.
2. Hosting and registrar for youthactivityprofile.org; GitHub repo name and owner.
3. Smartsheet form URL.
4. Approved public list of international partners.
5. Who maintains the site (Madhawa?) and the webinar schedule.
