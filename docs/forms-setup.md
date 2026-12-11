# Join forms, welcome emails and the partnership map: setup guide

This works the same way as the MoveYourWayIA pledge forms and tracker map:

```
Microsoft Form  →  Power Automate flow  →  welcome email "Send As" yap@iastate.edu
                                        →  alert email to the YAP team
                                        →  (only if they said yes to the map) GitHub → map updates itself
```

There are two forms. Build each one in Microsoft Forms with the ISU account that owns yap@iastate.edu,
then paste its share link into `data/forms.js`.

---

## Form 1: Join the YAP Partnership (U.S.)

Title: **Join the YAP Partnership**
Description: *A no-obligation first step for U.S. schools, districts and partners. Tell us where you are, and the YAP team at Iowa State University will follow up.*

| # | Question (start the title exactly like this) | Type | Choices / notes |
|---|---|---|---|
| 1 | Your name | Text, required | |
| 2 | Your email | Text, required | Restriction: email |
| 3 | How are you joining? | Choice, required | **Teacher or school (YAP Champion)** · **District (YAP Ambassador)** · **State partner, organization or researcher (YAP Partner)** |
| 4 | Your role or title | Text | e.g. PE teacher, district PE coordinator, professor |
| 5 | School, district or organization name | Text, required | Exactly as it should appear on the map |
| 6 | District (if a school) | Text | |
| 7 | City | Text, required | |
| 8 | State | Choice (drop-down), required | The 50 states, DC and Puerto Rico |
| 9 | Grade levels | Choice, multiple | Elementary · Middle · High school · Other |
| 10 | Which stage best describes you today? | Choice, required | **Exploring** – learning about the YAP · **Planning** – enrolled in Active Schools and planning · **Piloting** – trying it with a class, grade or school · **Implementing** – using it across the planned classes or schools · **Sustaining** – using it every year to guide programming |
| 11 | Are you enrolled in Active Schools? | Choice | Yes · No · Not sure |
| 12 | May we recognize your school, district or organization on the YAP Partnership map? | Choice, required | Yes · No |
| 13 | May we show your name as the contact on the map? | Choice | Yes · No (only shows if Q12 is Yes; never your email) |
| 14 | Join the YAP Community of Practice? | Choice, required | Yes · No · *Champions and Ambassadors join the YAP ActiveSchools User Community; Partners join the YAP ActiveSchools Partner Community* |
| 15 | How did you hear about the YAP? | Text | |
| 16 | Anything else we should know? | Long text | |

Changing a stage later: the person fills in the form again with the same school name. The map updates that
school instead of adding a second one.

## Form 2: Join the YAP International Community

Title: **Join the YAP International Community**
Description: *For researchers and institutions who would like to bring the Youth Activity Profile to their country. No obligation: the YAP team will follow up personally.*

These questions match the columns of `YAP Partner Countries.xlsx`, so responses can be merged straight in.

| # | Question (start the title exactly like this) | Type | Choices / notes | Spreadsheet column |
|---|---|---|---|---|
| 1 | Your name | Text, required | | Lead contact |
| 2 | Your email | Text, required | | Contact email (internal only) |
| 3 | Institution or organization | Text, required | | Lead institution |
| 4 | Country | Text, required | Common English name | Country |
| 5 | Language(s) used in your schools | Text | | Language(s) |
| 6 | Which stage best describes your country today? | Choice, required | **Exploring** · **Translating** · **Piloting** · **Implementing** · **Scaling** | Status |
| 7 | Publications using the YAP (optional) | Long text | Citations or DOIs | Publications |
| 8 | May we list your country on the YAP partner map? | Choice, required | Yes · No | Partner agreed to be listed |
| 9 | What may we show on the map? | Choice, multiple | Country on the map · Institution · My name as contact | Show on map / institution / contact name |
| 10 | Join the YAP International Community? | Choice, required | Yes · No | Joined International Community |
| 11 | Anything else we should know? | Long text | | Notes |

The partner's "yes" is not the same as approval: a country goes on the public map only after Greg sets
**Approved for public listing = Yes** in the spreadsheet.

### Updating the spreadsheet and the Approval Record

1. In Microsoft Forms open the form → **Responses** → **Open results in Excel** (or download).
2. Save that file into `Documents\Claude\YAP\Website\Partner tracking\` and tell Claude "new international responses".
3. Claude runs `tools/partner_records.py`, which adds the new countries to `YAP Partner Countries.xlsx`,
   rebuilds `YAP Partner Countries - Approval Record.docx` (one box per country, for verification), and updates
   `data/partners.js` with the countries you have approved.
4. You review the Word file, tick **Approved for public listing** for the countries that can go public, and say so.

---

## The welcome emails (Power Automate)

Make one flow per form: **Power Automate → Create → Automated cloud flow → "When a new response is submitted" (Microsoft Forms)**.

1. **Get response details** (Microsoft Forms) for the same form.
2. **Send an email from a shared mailbox (V2)** (Office 365 Outlook). Mailbox address: `yap@iastate.edu`.
   To: the "Your email" answer. You need *Send As* permission on yap@iastate.edu (ask ISU IT if the action is refused;
   it is the same permission you use for moveyourway@iastate.edu).
   Use a **Condition**: the role answer **does not contain** `Partner` → True sends the User Community message (Champions and Ambassadors), False sends the Partner Community message.
3. **Send an email from a shared mailbox (V2)** to the YAP team (yap@iastate.edu): subject
   `New YAP member: <name> (<role>, <state or country>)`, with all the answers in the body.
4. Form 1 only: **Condition**: "May we recognize …" is equal to `Yes` → **HTTP** (or copy the GitHub step from the
   MoveYourWay pledge flow) that sends this to GitHub:
   - Method `POST`, URI `https://api.github.com/repos/gregwelk/youthactivityprofile/dispatches`
   - Headers: `Accept: application/vnd.github+json`, `Authorization: Bearer <fine-grained token with Contents: read and write on this repository only>`
   - Body (only public fields; never the email):
     ```json
     {
       "event_type": "yap-join",
       "client_payload": {
         "name": "<School, district or organization name>",
         "role": "<How are you joining?>",
         "city": "<City>",
         "state": "<State>",
         "stage": "<Which stage …>",
         "show_on_map": "<May we recognize …>",
         "show_contact": "<May we show your name …>",
         "contact": "<Your name>"
       }
     }
     ```
   The GitHub Action **Update YAP Partnership map** then adds or updates the line in `data/us-partnership.csv`.
   It drops the contact name unless `show_contact` is Yes, and skips the whole entry unless `show_on_map` is Yes.
   You can also add, change or remove an entry by hand: GitHub → **Actions → Update YAP Partnership map → Run workflow**.

### Message: YAP ActiveSchools User Community (Champions and Ambassadors)

> **Subject:** Welcome to the YAP Partnership, YAP Champion!
>
> Hi <name>,
>
> Thank you for joining the YAP Partnership as a **YAP Champion**. You are now part of the **YAP ActiveSchools User Community**, a group of teachers and schools using the Youth Activity Profile to assess *and* promote physical activity.
>
> What happens next: someone from our team will be in touch to share information and help with next steps. If your school is ready to start, you can request access at https://yap.activeschoolsus.org. The YAP is free for schools engaged in Active Schools (https://www.activeschoolsus.org).
>
> Guides, sample reports and videos: https://youthactivityprofile.org/us/guides/
>
> Thank you for helping students learn about their own activity.
> The YAP Team, Physical Activity and Health Promotion Lab, Iowa State University
> yap@iastate.edu

### Message: YAP ActiveSchools Partner Community (Partners)

> **Subject:** Welcome to the YAP Partnership
>
> Hi <name>,
>
> Thank you for joining the YAP Partnership as a **<YAP Ambassador / YAP Partner>**. You are now part of the **YAP ActiveSchools Partner Community**: districts, state partners, organizations and researchers who support schools in using the Youth Activity Profile.
>
> What happens next: someone from our team will contact you personally to learn about your goals (for example a district hub, state-level summaries, or a research collaboration) and to plan next steps. Joining carries no obligation.
>
> More about the partnership with Active Schools: https://youthactivityprofile.org/us/active-schools/
>
> The YAP Team, Physical Activity and Health Promotion Lab, Iowa State University
> yap@iastate.edu

### Message: YAP International Community

> **Subject:** Welcome to the YAP International Community
>
> Hi <name>,
>
> Thank you for your interest in bringing the Youth Activity Profile to <country>. You are now part of the **YAP International Community**, a network of researchers and institutions working toward a standardized, school-embedded way to assess and promote youth physical activity.
>
> The YAP has built-in translation, and its content management system can be customized for research and country use. Someone from our team will contact you personally to talk about where you are today (exploring, translating, piloting, implementing or scaling) and what support would help.
>
> Your country will appear on the partner map only with your permission and after we confirm the details with you.
>
> The YAP Team, Physical Activity and Health Promotion Lab, Iowa State University
> yap@iastate.edu

---

## Turning things on

| Step | Where | What |
|---|---|---|
| 1 | Microsoft Forms | Build Form 1 and Form 2 from the tables above. |
| 2 | `data/forms.js` | Paste each form's share link between the quotes. The buttons switch from "email us" to the form. |
| 3 | Power Automate | Build the two flows (welcome email, team alert, and for Form 1 the GitHub step). |
| 4 | GitHub | Make a fine-grained token (Contents: read and write, this repository only) for the flow's GitHub step. |
| 5 | Test | Submit Form 1 once with a test school and "Yes" to the map. Check the Actions tab, then the map at `/us/tracker/`. Remove the test entry with **Run workflow → remove**. |
| 6 | Going public | When you are ready, link the map from the Active Schools Partners card on the U.S. page (see README). |
