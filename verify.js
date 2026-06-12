const routes = ['/', '/profile', '/messages', '/capsules'];

async function verify() {
  for (const route of routes) {
    try {
      const res = await fetch('http://localhost:3000' + route);
      const html = await res.text();
      const match = html.match(/(bg-shelby-bg|text-shelby-text|bg-shelby-card|text-shelby-primary)/);
      console.log(`\n=== Route: ${route} ===`);
      console.log(`Status: ${res.status}`);
      if (match) {
        console.log('SUCCESS: Found Shelby UI styling in HTML!');
        console.log('Snippet:', html.substring(match.index - 50, match.index + 150).replace(/\n/g, ' '));
      } else {
        console.log('FAILED: No Shelby UI styling found.');
      }
    } catch(e) {
      console.error(`FAILED to fetch ${route}:`, e.message);
    }
  }
}

verify();
