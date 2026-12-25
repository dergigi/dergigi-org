import { readFile, writeFile } from 'node:fs/promises';

// Share the homepage's head, navigation, and footer without loading its app-specific JS.
const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const catalog = JSON.parse(await readFile(new URL('../data/projects.json', import.meta.url), 'utf8'));
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
let head = home.match(/<head>[\s\S]*?<\/head>/)[0]
  .replaceAll('dergigi — Small apps for a new world', 'More projects — dergigi')
  .replaceAll('https://dergigi.org/"', 'https://dergigi.org/projects"')
  .replaceAll('Small apps for a new world. Explore Feather, Goop, Boris, and ants — independent, open-source apps by dergigi, built on Nostr.', 'More apps and games by Gigi: Castr.me, GM Gallery, njump.to, VibeLine, Fly Pingu Fly, Unicorn vs Snakes, and Pegasus.')
  .replaceAll('Feather, Goop, Boris, and ants. Small apps for a new world.', 'Explore more apps and games by Gigi, beyond the homepage showcase.');
const header = home.match(/<header[\s\S]*?<\/header>/)[0]
  .replace('href="#"', 'href="/"')
  .replace('class="nav-active" ', '')
  .replaceAll('href="#projects"', 'href="/#projects"')
  .replaceAll('href="#podcast"', 'href="/#podcast"')
  .replaceAll('href="#about"', 'href="/#about"');
const footer = home.match(/<footer[\s\S]*?<\/footer>/)[0].replace('href="#"', 'href="/"');
const sections = catalog.map(category => `
    <section class="directory-section" id="${escape(category.id)}" aria-labelledby="${escape(category.id)}-title">
      <div class="directory-section-heading">
        <h2 id="${escape(category.id)}-title">${escape(category.title)}</h2>
        <p>${escape(category.description)}</p>
      </div>
      <ul class="directory-list">
        ${category.projects.map(project => `<li>
          <h3><a href="${escape(project.url)}">${escape(project.name)}</a></h3>
          <p>${escape(project.description)}</p>
          ${project.note ? `<p class="directory-note">${escape(project.note)}</p>` : ''}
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
      <p>More apps and games I’ve built, beyond the homepage showcase.</p>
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
