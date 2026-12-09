import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import fs from 'fs';

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

const SOCKET_PATH = '/tmp/next.sock';
const PORT = parseInt(process.env.PORT || '3000', 10);

app.prepare().then(() => {
  // 1. Remove old socket if exists
  if (fs.existsSync(SOCKET_PATH)) {
    try {
      fs.unlinkSync(SOCKET_PATH);
    } catch {}
  }

  // 2. Create HTTP server for unix socket
  const unixServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  unixServer.listen(SOCKET_PATH, () => {
    fs.chmodSync(SOCKET_PATH, '0777');
    console.log(`> Next.js listening on unix socket: ${SOCKET_PATH}`);
  });

  // 3. Create HTTP server for TCP port 3000
  const tcpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  tcpServer.on('error', (err) => {
    console.log(`TCP port ${PORT} binding note: ${err.message}`);
  });

  try {
    tcpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`> Next.js listening on http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.log(`TCP listen catch: ${err.message}`);
  }
});
