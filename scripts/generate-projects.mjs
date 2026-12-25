import { readFile, writeFile } from 'node:fs/promises';

// Share the homepage's head, navigation, and footer without loading its app-specific JS.
const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const catalog = JSON.parse(await readFile(new URL('../data/projects.json', import.meta.url), 'utf8'));
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
let head = home.match(/<head>[\s\S]*?<\/head>/)[0]
  .replaceAll('dergigi — Small apps for a new world', 'More projects — dergigi')
  .replaceAll('https://dergigi.org/"', 'https://dergigi.org/projects"')
  .replaceAll('Small apps for a new world. Explore Feather, Goop, Boris, and ants — independent, open-source apps by dergigi.', 'Observatory for Syncthing, FishyFishy, a voice memo tool, little Nostr projects, and three games you can play in your browser.')
  .replaceAll('Feather, Goop, Boris, and ants. Small apps for a new world.', 'Observatory for Syncthing, FishyFishy, a voice memo tool, little Nostr projects, and three games you can play in your browser.');
const header = home.match(/<header[\s\S]*?<\/header>/)[0]
  .replace('href="#"', 'href="/"')
  .replace('class="nav-active" ', '')
  .replaceAll('href="#projects"', 'href="/#projects"')
  .replaceAll('href="#podcast"', 'href="/#podcast"')
  .replaceAll('href="#about"', 'href="/#about"');
const footer = home.match(/<footer[\s\S]*?<\/footer>/)[0].replace('href="#"', 'href="/"');
function artwork(key) {
  if (key === 'fishyfishy') return '<img src="/images/fishyfishy-reef.svg" alt="" />';
  if (key === 'observatory') return '<img src="/images/observatory-demo.png" alt="" />';
  if (key === 'terminal') return `<svg viewBox="0 0 300 210">
    <g transform="rotate(-6 150 105)">
      <rect x="30" y="33" width="240" height="144" rx="14" fill="#101825" stroke="#77d7bf" stroke-width="3"/>
      <path d="M50 54h1m14 0h1m14 0h1" stroke="#77d7bf" stroke-width="7" stroke-linecap="round"/>
      <text x="54" y="127" font-family="monospace" font-size="34" fill="#dcfff6"><tspan fill="#77d7bf">$</tspan> nihao</text>
      <path d="M210 130h20" stroke="#77d7bf" stroke-width="5"/>
    </g>
  </svg>`;
  if (key === 'letter') return `<svg viewBox="0 0 300 210">
    <g transform="rotate(8 150 105)">
      <path fill="#9875de" d="M37 78 150 8l113 70v112H37z"/>
      <rect x="57" y="35" width="186" height="140" rx="6" fill="#fff9ee"/>
      <path d="M81 63h68M81 78h135M81 93h110" stroke="#9983c5" stroke-width="5" stroke-linecap="round"/>
      <path fill="#c6a9ff" d="M37 78l113 69 113-69v112H37z"/>
      <path fill="#e1cfff" d="M37 190l113-70 113 70z"/>
      <circle cx="150" cy="134" r="20" fill="#6835ad"/>
      <path fill="#fff9ee" d="M150 145c-29-20-6-27 0-16 6-11 29-4 0 16"/>
    </g>
  </svg>`;
  if (key === 'tape') return `<div class="cassette"><i></i><i></i></div>`;
  if (key === 'cast') return `<svg viewBox="0 0 100 100">
    <circle cx="50" cy="42" r="9" fill="currentColor"/>
    <path d="M37 87l7-25q6-5 12 0l7 25" fill="currentColor"/>
    <path d="M34 59a23 23 0 1 1 32 0 M24 70a38 38 0 1 1 52 0"/>
  </svg>`;
  if (key === 'naan') return `<svg viewBox="0 0 100 100">
    <rect x="10" y="12" width="72" height="17" rx="4"/>
    <path d="M16 29v48h23m37-48v9M36 41h18"/>
    <circle cx="62" cy="64" r="19"/>
    <path d="m76 78 14 14"/>
  </svg>`;
  if (key === 'jump') return `<img src="/images/projects/04-fork.svg" alt="" />`;
  return `<img src="/images/projects/${escape(key)}.png" alt="" />`;
}

function appLinks(project) {
  if (!project.links) return '';
  const links = { [project.primary]: project.url, ...project.links };
  return `<div class="app-links">${Object.entries(links).map(([label, url]) =>
    `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`
  ).join('')}</div>`;
}

const sections = catalog.map(category => `
    <section class="directory-section" id="${escape(category.id)}" aria-labelledby="${escape(category.id)}-title">
      <h2 id="${escape(category.id)}-title">${escape(category.title)}</h2>
      <p class="directory-lead">${escape(category.description)}</p>
      <ul class="directory-list">
        ${category.projects.map(project => `<li class="showcase-${escape(project.art)}">
          <div class="project-art" aria-hidden="true">${artwork(project.art)}</div>
          <div class="project-caption">
            <h3>${project.icon ? `<img src="/images/${escape(project.icon)}" alt="" width="40" height="40" />` : ''}<a href="${escape(project.url)}">${escape(project.name)}</a></h3>
            <p>${escape(project.description)}</p>
            ${appLinks(project)}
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
      <p>I like to go for walks. Sometimes I come home with a pocket full of voice memos. Sometimes my daughter has an idea for a game. That’s how you end up with a transcription tool and a ski-jumping penguin on the same page.</p>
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
