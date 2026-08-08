# ProfitRX Landing Page

Static ProfitRX landing page built with Vite and vanilla HTML, CSS, and JavaScript.

## Local development

```bash
npm install
npm run dev
```

Create the production build with:

```bash
npm run build
```

## Lead email and conversion tracking

Follow `TRACKING_SETUP.md` to deploy the included Google Apps Script email handler and configure the two confirmed Google Ads conversions in Google Tag Manager. The production Apps Script `/exec` URL is connected directly in `main.js`.

## Media files to add

Add optimized WebP images to `public/images/` using the filenames already referenced in `index.html`:

- `case-study/ag-case-study-opener.webp`
- `case-study/google-ads-before.webp`
- `case-study/google-business-profile-restored.webp`
- `case-study/landing-hero.webp`
- `case-study/landing-form.webp`
- `case-study/landing-trust.webp`
- `case-study/landing-projects.webp`
- `case-study/google-ads-improvements.webp`
- `case-study/google-ads-results.webp`
- `case-study/gohighlevel-pipeline.webp`
- `founder/shoaib-hassan.webp`
- `video/a-g-vsl-poster.webp`

Add the case-study video and captions to `public/videos/`:

- `a-g-case-study-vsl.mp4`
- `a-g-case-study-vsl-en.vtt`

Keep the existing image dimensions and descriptive alternative text in `index.html`, or update both if replacement assets use different aspect ratios.
