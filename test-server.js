const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const app = next({ dev: true });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  server.listen(3000, (err) => {
    if (err) throw err;
    console.log('> Ready on http://localhost:3000');
    
    const routes = ['/', '/profile', '/messages', '/capsules'];
    
    async function testRoutes() {
      for (const route of routes) {
        console.log(`\n> Testing route: ${route}`);
        try {
          const res = await fetch(`http://localhost:3000${route}`);
          console.log(`> Status: ${res.status}`);
          const text = await res.text();
          console.log(`> Length: ${text.length} bytes`);
          if (res.status !== 200) {
             console.error(`> ERROR: Route failed with status ${res.status}`);
          } else if (text.includes('Error:') || text.includes('Exception')) {
             console.error(`> WARNING: Possible server exception detected in HTML.`);
          }
        } catch (e) {
          console.error(`> Fetch Error on ${route}:`, e.message);
        }
      }
      server.close();
      process.exit(0);
    }
    
    testRoutes();
  });
});
