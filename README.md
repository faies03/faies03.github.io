# Muhammed Faies P P — Portfolio

A static portfolio built with Astro, TypeScript, and Tailwind CSS.

## Local development

Use Node.js 22. From the repository root, install the locked dependencies and start Astro:

```sh
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321). To check and preview the production build, stop the development server and run:

```sh
npm run check
npm run build
npm run preview
```

The production build is written to `dist/`.

## Update the content

- Edit `src/data/profile.ts` for the bio, contact links, skills, experience, and education.
- To add a headshot, put the image in `public/` and set `headshot` in the profile to its root-relative URL (for example, `/headshot.webp`). The portrait appears between the two lines of the homepage heading. Remove `headshot` to display just the name.
- Set `links.resume` to the URL of an updated public PDF to show the résumé link. A PDF in `public/` can use a root-relative URL.
- Edit the Markdown files in `src/content/projects/` for project details. Set optional `findings`, `visuals` (each with `src`, `alt`, and optional `caption`), `datasetUrl`, `repositoryUrl`, or `demoUrl` as verified material becomes available.
- When verified flight data is available, add the Plotly chart and its data-backed takeaway to the flight case study. Scope the chart script to that page and include the takeaway as readable text.

## Deploy to GitHub Pages

1. In [faies03/faies03.github.io](https://github.com/faies03/faies03.github.io), go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
2. Commit the source, `package-lock.json`, and `.github/workflows/deploy.yml`, then push to `main`. The workflow builds the site and publishes the static output. You can also run **Deploy to GitHub Pages** manually from the **Actions** tab.
3. Check the workflow result in **Actions**, then open [faies03.github.io](https://faies03.github.io).

This is a GitHub user site served from the domain root. Astro sets `site` to `https://faies03.github.io` and leaves `base` unset.

## Deploy to Vercel

Import the repository in Vercel, select the **Astro** framework preset and Node.js **22.x**, then deploy. If you override the defaults, use `npm run build` as the build command and `dist` as the output directory. The site needs no environment variables or server adapter.
