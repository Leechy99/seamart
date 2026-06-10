import * as http from 'http';

export async function bootstrapApp(): Promise<void> {
  // HTTP server + dashboard will be implemented in Task 6
  const port = parseInt(process.env.PORT || '3000', 10);

  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', app: 'xiaolongxia' }));
  });

  server.listen(port, () => {
    console.log(`小龙虾电商版 running at http://localhost:${port}`);
  });
}
