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

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), seoPrerender()],
})
