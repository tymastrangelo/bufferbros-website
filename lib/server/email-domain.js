/* True only when DNS says for certain that an address's domain can't get mail: it doesn't exist, or it says it
   takes none. A slow or failed lookup counts as fine, so it never holds up a real request. Only the part after
   the @ is looked up. */
async function dns(name, type) {
  const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, {
    headers: { accept: 'application/dns-json' },
    signal: AbortSignal.timeout(2000),
  });
  if (!res.ok) throw new Error(`dns ${res.status}`);
  return res.json();
}

export async function emailDomainDead(email) {
  const domain = email.split('@')[1];
  try {
    const mx = await dns(domain, 'MX');
    if (mx.Status === 3) return true; // no such domain
    if (mx.Status !== 0) return false;
    const hosts = (mx.Answer || []).filter((a) => a.type === 15).map((a) => a.data.trim());
    if (hosts.length) return hosts.every((h) => /^\d+\s+\.$/.test(h)); // "0 ." = takes no mail
    const found = await Promise.all(['A', 'AAAA'].map((t) => dns(domain, t))); // no MX: mail goes to the host itself
    return found.every((f) => f.Status === 0 && !f.Answer?.length);
  } catch {
    return false;
  }
}
