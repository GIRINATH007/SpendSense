const fs = require('fs');
const key = JSON.parse(fs.readFileSync('C:/Users/T K GIRINATH/.cursor/mcp.json', 'utf8')).mcpServers.stitch.headers['X-Goog-Api-Key'];
const pid = 'projects/16250819576043688';

async function call(name, args) {
  const body = { jsonrpc: '2.0', id: Date.now(), method: 'tools/call', params: { name, arguments: args } };
  const r = await fetch('https://stitch.googleapis.com/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  return JSON.parse(j.result?.content?.[0]?.text || '{}');
}

(async () => {
  const projects = await call('list_projects', {});
  fs.writeFileSync('stitch-projects.json', JSON.stringify(projects, null, 2));

  const screens = await call('list_screens', { projectId: pid });
  const results = [];
  for (const s of screens.screens || []) {
    if (!s.htmlCode?.downloadUrl) {
      results.push({ title: s.title, name: s.name, skip: true });
      continue;
    }
    const html = await (await fetch(s.htmlCode.downloadUrl)).text();
    const colors = [...new Set([...html.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0]))];
    const darkColors = colors.filter((c) => {
      const r = parseInt(c.slice(1, 3), 16);
      const g = parseInt(c.slice(3, 5), 16);
      const b = parseInt(c.slice(5, 7), 16);
      return (r + g + b) / 3 < 80;
    });
    results.push({ title: s.title, name: s.name, darkColors: darkColors.slice(0, 8), sample: colors.slice(0, 12) });
  }
  fs.writeFileSync('stitch-screen-colors.json', JSON.stringify(results, null, 2));
  console.log('done', results.length);
})();
