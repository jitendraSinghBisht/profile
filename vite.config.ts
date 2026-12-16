import { defineConfig, type Plugin } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import {
  profile,
  experience,
  skills,
  seriousProjects,
  funProjects,
  education,
  achievements,
  stats,
} from './src/data/profile'

// ── Escape helper for injected text ──────────────────────────────────────────
const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

// ─────────────────────────────────────────────────────────────────────────────
// Build-time pre-render.
// The app is a client-rendered SPA, so crawlers that don't execute JS would
// otherwise see an empty <div id="root">. This plugin injects a semantic,
// crawlable HTML snapshot of the profile into #root at build time. React's
// createRoot() replaces it on mount, so real users get the full interactive
// experience while search engines and no-JS clients get real content.
// Runs during `vite build` only — the dev server is untouched.
// ─────────────────────────────────────────────────────────────────────────────
function seoPrerender(): Plugin {
  const allProjects = [...seriousProjects, ...funProjects]

  const snapshot = `
    <div id="seo-prerender" style="max-width:820px;margin:0 auto;padding:48px 24px;color:#e2e8f0;background:#0a0f1e;font-family:Inter,system-ui,sans-serif;line-height:1.6">
      <header>
        <h1 style="font-size:2rem;margin:0 0 .25rem">${esc(profile.name)}</h1>
        <p style="margin:0;color:#94a3b8">${esc(profile.role)} · ${esc(profile.company)} · ${esc(profile.location)}</p>
      </header>
      <main>
        <section>
          <h2>About</h2>
          <p>${esc(profile.pitch.serious)}</p>
        </section>
        <section>
          <h2>Experience</h2>
          ${experience
            .map(
              (e) => `
          <article>
            <h3>${esc(e.role)} — ${esc(e.company)}</h3>
            <p style="color:#94a3b8">${esc(e.location)} · ${esc(e.period)}</p>
            <ul>${e.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
          </article>`,
            )
            .join('')}
        </section>
        <section>
          <h2>Skills</h2>
          <ul>${Object.entries(skills)
            .map(([group, items]) => `<li><strong>${esc(group)}:</strong> ${items.map(esc).join(', ')}</li>`)
            .join('')}</ul>
        </section>
        <section>
          <h2>Projects</h2>
          <ul>${allProjects
            .map(
              (p) =>
                `<li><a href="${esc(p.url)}" rel="noopener">${esc(p.title)}</a> — ${esc(p.blurb)} <em>(${p.tech.map(esc).join(', ')})</em></li>`,
            )
            .join('')}</ul>
        </section>
        <section>
          <h2>Education</h2>
          <ul>${education.map((ed) => `<li>${esc(ed.degree)}, ${esc(ed.school)} (${esc(ed.period)})</li>`).join('')}</ul>
        </section>
        <section>
          <h2>Achievements</h2>
          <ul>${achievements.map((a) => `<li>${esc(a.title)} — ${esc(a.detail)}</li>`).join('')}</ul>
        </section>
        <section>
          <h2>Contact</h2>
          <ul>
            <li><a href="${esc(profile.links.github)}" rel="noopener">GitHub</a></li>
            <li><a href="${esc(profile.links.linkedin)}" rel="noopener">LinkedIn</a></li>
            <li><a href="${esc(profile.links.email)}">Email</a></li>
          </ul>
        </section>
      </main>
    </div>`
    .replace(/\n\s*/g, '')

  return {
    name: 'seo-prerender',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace('<div id="root"></div>', `<div id="root">${snapshot}</div>`)
    },
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Agent discovery files, generated from src/data/profile.ts so they never drift:
//   /llms.txt               — Markdown summary of the site for LLMs (llmstxt.org)
//   /.well-known/ard.json   — Agentic Resource Discovery manifest
// Emitted as real files at build time (so the host serves them instead of the
// SPA fallback page) and served by the dev server too.
// ─────────────────────────────────────────────────────────────────────────────
const SITE = 'https://jitendrasinghbisht.in'

function buildLlmsTxt(): string {
  const allProjects = [...seriousProjects, ...funProjects]
  return [
    `# ${profile.name}`,
    '',
    `> ${profile.pitch.serious}`,
    '',
    `${profile.name} is a ${profile.role} at ${profile.company}, based in ${profile.location}. This is their personal portfolio site.`,
    '',
    '## Profile',
    '',
    `- [Portfolio](${SITE}/): Interactive portfolio with a professional and a creative mode`,
    `- [Resume (PDF)](${SITE}${profile.resumeUrl}): Full resume`,
    `- [GitHub](${profile.links.github}): Source code and projects`,
    `- [LinkedIn](${profile.links.linkedin}): Professional profile`,
    `- [Email](${profile.links.email}): ${profile.email}`,
    '',
    '## Highlights',
    '',
    ...stats.map((s) => `- ${s.prefix ?? ''}${s.value}${s.suffix ?? ''} — ${s.label}`),
    '',
    '## Experience',
    '',
    ...experience.flatMap((e) => [
      `### ${e.role} — ${e.company} (${e.period}, ${e.location})`,
      '',
      ...e.highlights.map((h) => `- ${h}`),
      '',
    ]),
    '## Skills',
    '',
    ...Object.entries(skills).map(([group, items]) => `- ${group}: ${items.join(', ')}`),
    '',
    '## Projects',
    '',
    ...allProjects.map((p) => `- [${p.title}](${p.url}): ${p.blurb} (${p.tech.join(', ')})`),
    '',
    '## Education',
    '',
    ...education.map((ed) => `- ${ed.degree}, ${ed.school} (${ed.period})`),
    '',
    '## Achievements',
    '',
    ...achievements.map((a) => `- ${a.title} — ${a.detail}`),
    '',
  ].join('\n')
}

function buildArdManifest(): string {
  const id = (name: string) => `urn:air:jitendrasinghbisht.in:portfolio:${name}`
  const manifest = {
    specVersion: '0.9',
    host: {
      displayName: `${profile.name} — Portfolio`,
      identifier: 'jitendrasinghbisht.in',
      documentationUrl: `${SITE}/llms.txt`,
      logoUrl: `${SITE}/icon-512.png`,
    },
    entries: [
      {
        identifier: id('llms-txt'),
        displayName: `${profile.name} — llms.txt`,
        type: 'text/markdown',
        url: `${SITE}/llms.txt`,
        description: `Markdown summary of ${profile.name}'s experience, skills, projects and contact links for AI agents.`,
        representativeQueries: [
          `Who is ${profile.name}?`,
          `What is ${profile.name}'s work experience?`,
          `What projects has ${profile.name} built?`,
        ],
        tags: ['portfolio', 'resume', 'software-engineer', 'go', 'aws'],
      },
      {
        identifier: id('website'),
        displayName: `${profile.name} — Portfolio website`,
        type: 'text/html',
        url: `${SITE}/`,
        description: `Interactive portfolio of ${profile.name}, ${profile.role} building distributed backends in Go on AWS.`,
        representativeQueries: [
          `Show ${profile.name}'s portfolio`,
          `How can I contact ${profile.name}?`,
        ],
        tags: ['portfolio', 'website'],
      },
      {
        identifier: id('resume'),
        displayName: `${profile.name} — Resume`,
        type: 'application/pdf',
        url: `${SITE}${profile.resumeUrl}`,
        description: `Downloadable PDF resume of ${profile.name}.`,
        representativeQueries: [
          `Download ${profile.name}'s resume`,
          `Get ${profile.name}'s CV as PDF`,
        ],
        tags: ['resume', 'cv'],
      },
    ],
  }
  return JSON.stringify(manifest, null, 2) + '\n'
}

function agentDiscovery(): Plugin {
  const files: Record<string, { type: string; body: () => string }> = {
    'llms.txt': { type: 'text/markdown; charset=utf-8', body: buildLlmsTxt },
    '.well-known/ard.json': { type: 'application/json; charset=utf-8', body: buildArdManifest },
  }
  return {
    name: 'agent-discovery',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = files[((req as { url?: string }).url ?? '').split('?')[0].replace(/^\//, '')]
        if (!file) return next()
        res.setHeader('Content-Type', file.type)
        res.end(file.body())
      })
    },
    generateBundle() {
      for (const [fileName, file] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source: file.body() })
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), seoPrerender(), agentDiscovery()],
})
