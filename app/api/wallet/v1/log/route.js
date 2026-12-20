export const dynamic = 'force-dynamic';

// PassKit web service: devices report web-service errors here. Workers logs only, capped.
export async function POST(request) {
  const logs = (await request.json().catch(() => null))?.logs;
  if (Array.isArray(logs)) for (const line of logs.slice(0, 20)) console.log('wallet device:', String(line).slice(0, 500));
  return new Response(null, { status: 200 });
}
