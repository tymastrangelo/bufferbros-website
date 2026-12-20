// Post-deploy: bump and push every Wallet pass so design changes reach phones. Never fails a deploy.
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

let secret = process.env.WALLET_AUTH_SECRET;
if (!secret) {
  try { secret = readFileSync(join(homedir(), '.bufferbros-wallet', 'auth.secret'), 'utf8').trim(); } catch {}
}
if (!secret) {
  console.log('wallet: no WALLET_AUTH_SECRET, skipping pass refresh');
  process.exit(0);
}
try {
  const res = await fetch('https://bufferbros.org/api/wallet/notify', {
    method: 'POST',
    headers: { authorization: `Bearer ${secret}`, 'content-type': 'application/json' },
    body: JSON.stringify({ all: true, bump: true }),
  });
  console.log('wallet: notify', res.status, await res.text());
} catch (err) {
  console.log('wallet: notify failed', err.message);
}
