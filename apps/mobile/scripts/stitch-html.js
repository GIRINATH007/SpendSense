const fs = require('fs');
const key = JSON.parse(fs.readFileSync('C:/Users/T K GIRINATH/.cursor/mcp.json', 'utf8')).mcpServers.stitch.headers['X-Goog-Api-Key'];
const sid = process.argv[2];
const pid = 'projects/16250819576043688';

async function call(name, args) {
  const body = { jsonrpc: '2.0', id: Date.now(), method: 'tools/call', params: { name, arguments: args } };
  const r = await fetch('https://stitch.googleapis.com/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key },
    body: JSON.stringify(body),
  });
  return JSON.parse((await r.json()).result?.content?.[0]?.text);
}

(async () => {
  const screens = await call('list_screens', { projectId: pid });
  const s = screens.screens.find((x) => x.name.includes(sid));
  if (!s?.htmlCode?.downloadUrl) {
    console.log('not found', sid);
    return;
  }
  const html = await (await fetch(s.htmlCode.downloadUrl)).text();
  fs.writeFileSync('stitch-sample.html', html);
  console.log('saved', s.title, html.length);
})();
