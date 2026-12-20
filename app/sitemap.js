import { execFileSync } from 'node:child_process';

/* Every indexable page. Noindex pages stay out: /connect, /thank-you, /card, /card/[token], /r/[code].
   lastModified is the date of the last commit that touched the page's own files, read from git when
   the sitemap is built (force-static: it is prerendered at build time, where git exists). It is left
   out when git can't say: no git, or a shallow clone whose cut-off commit is the answer (the real date
   could be older; that commit shows no parents). Live prices change without a commit, so the home,
   booking and packages pages say weekly. */
export const dynamic = 'force-static';

const BASE = 'https://bufferbros.org';
const PAGES = [
  // path, priority, changeFrequency, the files that make the page
  ['', 1, 'weekly', ['app/page.js', 'components/home']],
  ['/booking', 0.9, 'weekly', ['app/booking', 'components/BookingClient.jsx', 'components/booking']],
  ['/packages', 0.9, 'weekly', ['app/packages', 'components/PackagesClient.jsx']],
  ['/marco-island', 0.8, 'monthly', ['app/marco-island', 'components/AreaPage.jsx']],
  ['/naples', 0.8, 'monthly', ['app/naples', 'components/AreaPage.jsx']],
  ['/boats', 0.8, 'monthly', ['app/boats', 'components/BoatInquiry.jsx']],
  ['/about', 0.7, 'monthly', ['app/about']],
  ['/portfolio', 0.6, 'monthly', ['app/portfolio']],
  ['/terms', 0.2, 'yearly', ['app/terms']],
  ['/privacy', 0.2, 'yearly', ['app/privacy']],
];

function lastCommit(files) {
  try {
    const [, date, parent] = execFileSync('git', ['log', '-1', '--format=%H %cI %P', '--', ...files], { encoding: 'utf8' }).trim().split(' ');
    return date && parent ? new Date(date) : undefined;
  } catch {
    return undefined;
  }
}

export default function sitemap() {
  return PAGES.map(([path, priority, changeFrequency, files]) => ({
    url: `${BASE}${path}`,
    lastModified: lastCommit(files),
    changeFrequency,
    priority,
  }));
}
