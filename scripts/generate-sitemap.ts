import fs from 'fs';
import path from 'path';
import { getDynamicSitemapXml } from '../src/lib/sitemap';

async function run() {
  console.log('[TK SITEMAP] Generating dynamic sitemap.xml from artist data...');
  const xml = await getDynamicSitemapXml();

  // 1. Write to public/sitemap.xml
  const publicPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
  fs.writeFileSync(publicPath, xml, 'utf-8');
  console.log(`[TK SITEMAP] Updated: ${publicPath}`);

  // 2. Write to dist/sitemap.xml if dist directory exists
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    const distPath = path.resolve(distDir, 'sitemap.xml');
    fs.writeFileSync(distPath, xml, 'utf-8');
    console.log(`[TK SITEMAP] Updated: ${distPath}`);
  }

  console.log('[TK SITEMAP] Successfully regenerated sitemap.xml!');
}

run().catch((err) => {
  console.error('[TK SITEMAP ERROR]', err);
  process.exit(1);
});
