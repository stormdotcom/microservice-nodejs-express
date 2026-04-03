/**
 * Removes Prisma generate output so `prisma generate` can replace query_engine DLL on Windows (EPERM).
 * Clients live under repo root `.prisma-clients/` (not under `src/`) to avoid extra file watchers.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const apps = [
  'user-service',
  'order-service',
  'package-service',
  'campaign-service',
  'dealer-service',
];

const clientsRoot = path.join(root, '.prisma-clients');
try {
  fs.rmSync(clientsRoot, { recursive: true, force: true });
  process.stdout.write(`removed ${path.relative(root, clientsRoot)}\n`);
} catch (err) {
  if (err.code !== 'ENOENT') {
    process.stderr.write(`${clientsRoot}: ${err.message}\n`);
    if (err.code === 'EPERM' || err.code === 'EBUSY') {
      process.stderr.write(
        'Hint: stop all dev servers (npm run dev:* / node) so nothing loads query_engine-windows.dll.node, then retry.\n'
      );
    }
    process.exitCode = 1;
  }
}

for (const app of apps) {
  const legacy = path.join(root, 'apps', app, 'src', 'generated');
  try {
    fs.rmSync(legacy, { recursive: true, force: true });
    process.stdout.write(`removed legacy ${path.relative(root, legacy)}\n`);
  } catch (err) {
    if (err.code !== 'ENOENT' && err.code !== 'EPERM') {
      process.stderr.write(`${legacy}: ${err.message}\n`);
      process.exitCode = 1;
    }
  }
}
