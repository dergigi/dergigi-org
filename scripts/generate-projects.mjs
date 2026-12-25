import { readFile, writeFile } from 'node:fs/promises';

// Share the homepage's head, navigation, and footer without loading its app-specific JS.
const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const catalog = JSON.parse(await readFile(new URL('../data/projects.json', import.meta.url), 'utf8'));
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
let head = home.match(/<head>[\s\S]*?<\/head>/)[0]
  .replaceAll('dergigi — Small apps for a new world', 'More projects — dergigi')
  .replaceAll('https://dergigi.org/"', 'https://dergigi.org/projects"')
  .replaceAll('Small apps for a new world. Explore Feather, Goop, Boris, and ants — independent, open-source apps by dergigi, built on Nostr.', 'More apps, services, and games by Gigi: Castr.me, GM Gallery, njump.to, VibeLine, Fly Pingu Fly, Unicorn vs Snakes, and Pegasus.')
  .replaceAll('Feather, Goop, Boris, and ants. Small apps for a new world.', 'Explore more apps, services, and games by Gigi.');
const header = home.match(/<header[\s\S]*?<\/header>/)[0]
  .replace('href="#"', 'href="/"')
  .replace('class="nav-active" ', '')
  .replaceAll('href="#projects"', 'href="/#projects"')
  .replaceAll('href="#podcast"', 'href="/#podcast"')
  .replaceAll('href="#about"', 'href="/#about"');
const footer = home.match(/<footer[\s\S]*?<\/footer>/)[0].replace('href="#"', 'href="/"');
function artwork(key) {
  if (key === 'tape') return `<div class="cassette"><i></i><i></i></div>`;
  if (key === 'cast') return `<svg viewBox="0 0 100 100">
    <circle cx="50" cy="42" r="9" fill="currentColor"/>
    <path d="M37 87l7-25q6-5 12 0l7 25" fill="currentColor"/>
    <path d="M34 59a23 23 0 1 1 32 0 M24 70a38 38 0 1 1 52 0"/>
  </svg>`;
  if (key === 'jump') return `<svg viewBox="0 0 100 100">
    <ellipse cx="50" cy="50" rx="20" ry="38" transform="rotate(32 50 50)"/>
    <path d="M8 50h76m-14-14 14 14-14 14"/>
  </svg>`;
  return `<img src="/images/projects/${escape(key)}.png" alt="" />`;
}

const sections = catalog.map(category => `
    <section class="directory-section" id="${escape(category.id)}" aria-labelledby="${escape(category.id)}-title">
      <h2 id="${escape(category.id)}-title">${escape(category.title)}</h2>
      <ul class="directory-list">
        ${category.projects.map(project => `<li class="showcase-${escape(project.art)}">
          <div class="project-art" aria-hidden="true">${artwork(project.art)}</div>
          <div class="project-caption">
            <h3><a href="${escape(project.url)}">${escape(project.name)}</a></h3>
            <p>${escape(project.description)}</p>
          </div>
        </li>`).join('\n        ')}
      </ul>
    </section>`).join('\n');
await writeFile(new URL('../projects.html', import.meta.url), `<!doctype html>
<html lang="en">
${head}
<body class="directory-page">
  <a class="skip" href="#directory">Skip to projects</a>
  ${header}
  <main class="wrap" id="directory">
    <div class="directory-intro">
      <h1>More projects</h1>
      <nav class="directory-index" aria-label="Project categories">
        ${catalog.map(c => `<a href="#${escape(c.id)}">${escape(c.title)}</a>`).join('\n        ')}
      </nav>
    </div>
    ${sections}
  </main>
  ${footer}
</body>
</html>
`);
console.log(`Generated /projects with ${catalog.reduce((n, c) => n + c.projects.length, 0)} projects in ${catalog.length} categories.`);
