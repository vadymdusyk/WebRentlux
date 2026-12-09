# WebRentlux
Project for an academic discipline

## Tailwind CSS

Install the development dependencies with `npm install`, then run `npm run build:css` to regenerate the static utility stylesheet. The build scans both HTML pages and the JavaScript files for classes.

## Production deployment

The `Deploy to Vercel` GitHub Actions workflow runs on pushes to `main`. It installs dependencies, builds the static CSS, creates a Vercel production build, and deploys the prebuilt artifact.

Add `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` as repository Actions secrets before enabling a production run. Never commit their values.
