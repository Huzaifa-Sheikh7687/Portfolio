# Huzaifa Sheikh — Portfolio

A fast, animated, light-themed developer portfolio built with **React 18 + Vite**, **Tailwind CSS** and **Framer Motion**.
It includes an **auto-publishing blog**: a GitHub Action writes one new Data Science / AI article every day,
commits it to this repository, and Vercel redeploys the site automatically.

**Live site:** https://huzaifa-sheikh-portfolio.vercel.app

---

## Features

- Single-page portfolio: Home, About, Skills, Experience, Certificates, Projects, Blogs, Education, Contact
- Active-section underline in the navbar, scroll progress bar, scroll-to-top button
- Blog slider + searchable archive grid, full-screen article reader with Markdown and copyable code blocks
- Shareable blog links (`/#blog-<slug>`)
- Contact form via EmailJS (no backend needed)
- SEO: Open Graph / Twitter cards, JSON-LD structured data, sitemap, robots.txt
- Daily AI-generated blog (Gemini API) published through GitHub Actions

## Tech stack

| Area | Tools |
|---|---|
| UI | React 18, Tailwind CSS 3, Framer Motion, react-icons |
| Build | Vite 5 |
| Blog content | `react-markdown` + `remark-gfm` |
| Forms | EmailJS (`@emailjs/browser`) |
| Automation | GitHub Actions + Python 3.12 + Google Gemini API |
| Hosting | Vercel |

## Project structure

```
.
├── .github/workflows/auto-blog.yml   # Daily blog automation
├── scripts/
│   ├── generate_blog.py              # Writes a new blog post + cover image + sitemap
│   └── generate_infographics.py      # One-off tool that created the first 4 cover images
├── public/                           # Static files (CV, images, sitemap, robots)
│   └── blog-images/                  # Auto-generated SVG covers
├── src/
│   ├── components/                   # One file per section + shared UI
│   ├── data/
│   │   ├── data.js                   # Personal info, skills, experience, projects, ...
│   │   └── blogs.json                # All blog posts (newest first) — updated by the bot
│   ├── hooks/useActiveSection.js     # Highlights the current section in the navbar
│   ├── App.jsx, main.jsx, index.css
├── index.html                        # Meta tags, fonts, JSON-LD
├── vite.config.js, tailwind.config.js, postcss.config.js
└── package.json
```

## Getting started

Requires **Node.js 18+**.

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build:

```bash
npm run build
npm run preview
```

## Editing content

All personal content lives in **`src/data/data.js`** (personal info, about, skills, experience, certificates,
education, projects, achievements). Edit that file and every section updates.

**CV:** replace `public/Huzaifa_Sheikh_ATS_CV.pdf` (keep the same name, or change `resumeUrl` in `data.js`).
The Hero and Contact sections show *View CV* and *Download CV* buttons.

## Contact form (EmailJS)

1. Create a free account at https://www.emailjs.com and add an Email Service + Template.
2. In `src/components/Contact.jsx` set `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`.

The EmailJS public key is designed to be public. The library is loaded only when someone submits the form.

---

## Auto-blog: how it works

Every day at **06:00 UTC (11:00 AM PKT)** — or whenever you click *Run workflow* — GitHub Actions runs
`scripts/generate_blog.py`:

1. Reads trending headlines from Hacker News (falls back to built-in topics).
2. Asks the Gemini API for one practical Data Science / ML / MLOps article, avoiding titles that already exist.
   The script asks Google which Flash models your key can use and tries the newest first, retrying on timeouts.
3. Renders an SVG cover image into `public/blog-images/<slug>.svg`.
4. Inserts the post at the top of `src/data/blogs.json` and regenerates `public/sitemap.xml`.
5. The workflow commits those files to `main` using **your** email, so the commit counts on your GitHub contribution graph.
6. Vercel sees the push and redeploys, and the post appears in the Blogs section.

If Gemini fails or the key is missing, the script exits with an error and the run shows a red ❌ in the Actions tab.

### One-time setup

1. **Gemini API key** (free): https://aistudio.google.com/apikey
2. In the repo go to **Settings → Secrets and variables → Actions → New repository secret** and add:

   | Secret | Value |
   |---|---|
   | `GEMINI_API_KEY` | your Gemini API key |
   | `GIT_EMAIL` | the email verified on your GitHub account (optional; falls back to your GitHub noreply email) |

3. **Settings → Actions → General → Workflow permissions** → choose **Read and write permissions**.
4. Make sure the repo is connected to Vercel (Vercel project → Settings → Git) with `main` as the production branch.
5. Test it: **Actions → Daily AI Blog Generator → Run workflow**.

> Commits only show as green squares when the repo is on your personal account, the commit is on the default
> branch, and the commit email is verified on your GitHub account (Settings → Emails).

### Change the schedule

Edit the cron line in `.github/workflows/auto-blog.yml` (times are UTC):

```yaml
- cron: '0 6 * * *'        # once a day
# - cron: '0 6,18 * * *'   # twice a day
```

### Blog post format (`src/data/blogs.json`)

```json
{
  "id": "1700000000",
  "slug": "kebab-case-slug",
  "title": "…",
  "excerpt": "…",
  "category": "Data Science",
  "tags": ["Pandas", "Polars"],
  "date": "November 11, 2026",
  "readTime": "6 min read",
  "coverImage": "/blog-images/kebab-case-slug.svg",
  "author": { "name": "Huzaifa Sheikh", "role": "Data Analyst & AI Engineer", "avatar": "…" },
  "seo": { "metaTitle": "…", "metaDescription": "…", "keywords": "…" },
  "content": "Markdown body"
}
```

You can also add or edit posts by hand — just keep the newest post first.

### Run the generator locally

```bash
export GEMINI_API_KEY="your-key"          # PowerShell: $env:GEMINI_API_KEY="your-key"
python scripts/generate_blog.py
```

Behind an antivirus/proxy that breaks HTTPS certificates? Set `ALLOW_INSECURE_SSL=1` for local runs only.
After a bot run, `git pull origin main` to bring the new post into your local copy.

### Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Run is red, log says `404 Not Found` for a model | Model name retired. The script auto-picks available models; re-run, or check https://ai.google.dev/gemini-api/docs/models |
| `429` | Free-tier quota or rate limit reached. Wait and re-run |
| `GEMINI_API_KEY not set` | Add the secret (see setup above) |
| Push rejected / permission error | Enable **Read and write permissions** for workflows |
| Commit exists but no green square | `GIT_EMAIL` is not verified on your GitHub account |
| Commit exists but site not updated | Check Vercel → Deployments; confirm the Git integration is connected |

---

## Performance notes

- Heavy libraries are split into separate chunks (React, Framer Motion), and the blog reader
  (`react-markdown`) loads in the background after the page is idle.
- EmailJS loads only when the contact form is submitted.
- The Tawk.to chat widget loads after first interaction (or 5 s), not during page load.
- Hero image is served as WebP (`profile-pic.webp`) with the PNG as fallback.
- Blog cover images use lazy loading; the particle background pauses when off-screen or in a hidden tab.
- Google Fonts load without blocking first paint.

## Social preview images

| File | Used for |
|---|---|
| `public/og-image.jpg` (1200×630) | Main link preview (Facebook, LinkedIn, Twitter/X, WhatsApp) |
| `public/profile-pic-og.jpg` (600×600, small) | Square fallback so WhatsApp always shows a preview |
| `public/profile-pic.png` | Referenced in the Person JSON-LD and as the Hero image fallback |

Keep these filenames — they are referenced in `index.html`.

## Deploying

This is a static Vite app. On Vercel: import the repo, framework preset **Vite**, build command `npm run build`,
output directory `dist`. Every push to `main` (including the daily bot commit) triggers a new deployment.