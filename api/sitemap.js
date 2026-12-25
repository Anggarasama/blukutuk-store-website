// Same public catalog and URL normalization as the storefront.
const origin = 'https://www.blukutukstore.biz.id';
const slug = name => String(name || '').toLowerCase().normalize('NFKD')
  .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
module.exports = async function sitemap(req,res) {
  try {
    const response = await fetch('https://blukutuk-store-admin.vercel.app/api/public/catalog', {signal:AbortSignal.timeout(7500)});
    if (!response.ok) throw Error('catalog');
    const { products } = await response.json();
    const paths = new Set(['/', '/produk', '/bantuan', '/panduan/belanja.html']);
    const visible = x => x && x.enabled !== false && x.enabled !== 0;
    for (const p of products) {
      if (!visible(p) || !p.variants?.some(visible) || [true,1,'1'].includes(p.maintenance)) continue;
      const id=slug(p.name), category=slug(p.group?.label || 'Produk');
      if (!id) continue;
      paths.add('/'+id);
      if(category) paths.add('/kategori-'+category);
    }
    if (paths.size<=4) throw Error('empty');
    const xml = [...paths].map(path=>'<url><loc>'+origin+path+'</loc></url>').join('\n');
    res.setHeader('Cache-Control','public, max-age=60, s-maxage=900, stale-while-revalidate=3600');
    res.setHeader('Content-Type','application/xml; charset=utf-8');
    res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+xml+'\n</urlset>');
  } catch {
    res.setHeader('Retry-After','300');
    res.status(503).send('Catalog temporarily unavailable');
  }
};
