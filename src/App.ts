import * as http from 'http';

let _server: http.Server | null = null;

export async function bootstrapApp(): Promise<http.Server> {
  const port = parseInt(process.env.PORT || '3000', 10);

  _server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', app: 'xiaolongxia' }));
  });

  _server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Try setting PORT env variable to a different port.`);
    } else {
      console.error('Server error:', err);
    }
    process.exit(1);
  });

  return new Promise((resolve) => {
    _server!.listen(port, () => {
      console.log(`xiaolongxia running at http://localhost:${port}`);
      resolve(_server!);
    });
  });
}

export function getServer(): http.Server | null {
  return _server;
}
