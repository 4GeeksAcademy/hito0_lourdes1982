# Brasaland Public Website

Status: in development. Task 3.1 remains pending; see the verification record below.

This project contains the public landing page and contact forms for Brasaland.

## Pages and behavior

- `index.html` is the public landing page.
- `application.html` contains the customer contact form and the company form, with Commercial and Employment routes.
- `validation.js` handles client-side form behavior and validation. Form data is not transmitted to or stored on a server. A success message only confirms local validation.
- `styles.css` is optional and should be used only for styles that are not adequately covered by Tailwind utilities.

## Technology and quality target

- Semantic HTML5.
- Tailwind CSS v4 through its browser CDN; no build process is planned.
- Vanilla JavaScript for dynamic form behavior and client-side validation.
- WCAG 2.2 Level AA is the accessibility evaluation target, not a claim of certified conformance.
- Schema.org `Organization` structured data, using confirmed company information only.

The Tailwind CDN requires an internet connection in the browser.

## Task status

| Tasks   | Status   | Notes                                                                                                                    |
| ------- | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| 0.1-0.2 | Complete | Scope and decisions approved; root README status corrected.                                                              |
| 1.1-1.2 | Complete | Accessibility skill and this website guide are documented.                                                               |
| 2.1-2.5 | Complete | Landing page, forms, validation, responsive review, and SEO checks completed.                                            |
| 3.1     | Pending  | Partial browser checks passed, but successful submission, network isolation, and reset were not verified in the browser. |
| 3.2-3.5 | Complete | Accessibility audit, responsive states, image/links, and SEO reviewed with the limits below.                             |
| 4.1-4.4 | Complete | Website docs, local run, public Codespaces access, and root README updates checked.                                      |

## Verification record

- **Forms and browser behavior:** Chromium confirmed landing-to-form navigation, visible validation errors, and switching between Customer, Commercial, and Employment. Inactive route controls are hidden and disabled, and route changes are announced. A JavaScript simulation also exercised local success behavior. The browser test did not reach a successful submit, so the success state, absence of network requests during submission, and reset behavior remain unverified in a real browser.
- **Responsive layout:** Landing and Customer, Commercial, and Employment form states were checked at 320, 768, and 1440 CSS pixels. All 12 cases had no horizontal overflow and no links or active controls outside the viewport. Captures at mobile, tablet, and desktop sizes were visually reviewed. A 200% root-font-size approximation at a 640-pixel viewport also had no horizontal overflow; this is not a browser zoom test.
- **Accessibility:** Both pages have Spanish document language, one main landmark and one H1, a working skip link, and visible keyboard focus. Keyboard traversal found 13 landing and 14 form-page stops with visible focus. Invalid fields expose associated error text and focus moves to the error summary; keyboard route changes are announced, and inactive controls leave the tab order. Sampled solid-background text pairs had no contrast failures (45 landing samples and 37 form-page samples); white text over every pixel of the hero image plus its dark overlay had a measured minimum contrast of 4.79:1.
- **Image and links:** The image loaded with descriptive alternative text and a visible illustration notice, author, source link, and CC BY 2.0 link. Internal anchors and page links resolved. The external source and license URLs were checked for their recorded destinations, but their live availability was not separately tested.
- **SEO:** Both pages returned HTTP 200 and have Spanish language metadata, distinct titles and descriptions, and viewport metadata. The landing JSON-LD parsed as Schema.org `Organization`; the founding date, location, and service areas were checked against `BRIEFING.md`. No fictional contact details are included.
- **Local and public access:** The local server returned HTTP 200 for `/` and `/application.html`. Codespaces port 3000 was Public; the public URLs below returned HTTP 200. Requests for `/BRIEFING.md`, `/AGENTS.md`, and `/memory-bank/projectbrief.md` returned HTTP 404. `/README.md` returned this website's README. These were sample checks, not an exhaustive audit of every repository path.
- **Static validation:** `node --check` passed for `validation.js`; `git diff --check` passed. No persistent automated test suite or project dependency was added for these checks.

## Known limitations

- **Task 3.1 is pending.** The ad hoc Playwright check stopped when a text locator matched both the visible customer success message and a hidden company success message. The browser did not verify a valid submit, that submission emits no network request, or form reset. The JavaScript simulation and source inspection do not substitute for those browser checks. No further iteration was performed.
- Playwright checks were ad hoc scripts run in the official Playwright Docker image, not a maintained regression suite. Some checks were based on DOM state and do not replace assistive-technology testing.
- The accessibility audit targets WCAG 2.2 AA but is not a certification or a declaration of conformance. No screen-reader testing was performed. The 200% text-size check was an approximation, not browser zoom.
- Contrast sampling covered the rendered solid-background text and the hero image overlay described above; it was not an exhaustive evaluation of every state, browser, or display condition.

## Run locally

From the repository root, run:

```bash
npx http-server uis/website -p 3000 -a 0.0.0.0
```

Open the forwarded port 3000 in Codespaces. This command serves only `uis/website/`, not the repository root. `npx` may need internet access to obtain `http-server` if it is not already available locally.

The landing page is served at `/` and the forms page at `/application.html`.

## Image credits

- `assets/grill-burgers.jpg`: "Hamburguesas grill.jpg" by Carlos Lopez (Hermosillo, Mexico), from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Hamburguesas_grill.jpg), licensed under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). The image is used as an illustration and does not depict a Brasaland restaurant. The downloaded 1920px thumbnail is unmodified.

## Public Codespaces access

Port 3000 was **Public** when these checks were performed. The following URLs were verified externally for this Codespace; they depend on the Codespace and port remaining available:

- Landing page: https://verbose-chainsaw-77pvwwjvw47vh7x7-3000.app.github.dev/
- Forms: https://verbose-chainsaw-77pvwwjvw47vh7x7-3000.app.github.dev/application.html
