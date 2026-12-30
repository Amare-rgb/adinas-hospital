const http = require('http');
function get(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: 'localhost', port, path: '/', timeout: 3000 }, (res) => {
      let d = '';
      res.on('data', (c) => d += c);
      res.on('end', () => resolve({ port, status: res.statusCode, len: d.length }));
    });
    req.on('error', (e) => resolve({ port, err: e.message }));
    req.on('timeout', () => { req.destroy(); resolve({ port, err: 'timeout' }); });
  });
}
(async () => {
  console.log(await get(3000));
  console.log(await get(3001));
})();
