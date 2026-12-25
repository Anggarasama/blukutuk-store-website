const fs = require('node:fs');
const path = require('node:path');
const template = fs.readFileSync(path.join(process.cwd(),'blukutuk3-store.html'),'utf8');
const match = template.match(/<script id="catalog-copy" type="application\/json">([^<]+)<\/script>/);
const notes = match ? JSON.parse(match[1]) : {};
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
module.exports = function productPage(req,res){
  const slug = req.query.productSlug;
  res.setHeader('Content-Type','text/html; charset=utf-8');
  const pages = {"produk":["Katalog Produk Digital | Blukutuk Store","Cari aplikasi premium, paket data, layanan media sosial dan panel Pterodactyl. Bandingkan harga, cek stok, dan pilih varian di Blukutuk Store."],"bantuan":["Pusat Bantuan | Blukutuk Store","Hubungi tim Blukutuk Store lewat WhatsApp untuk melaporkan kendala teknis situs atau meminta bantuan terkait produk dan pesanan."]};
  const menu = typeof slug==='string' && Object.hasOwn(pages,slug);
  if(!menu && (typeof slug !== 'string' || !Object.hasOwn(notes,slug))){
    res.setHeader('Cache-Control','no-store');
    return res.status(200).send(template);
  }
  const [heading,description,tip] = menu ? [slug==='produk'?'Katalog Blukutuk Store':'Pusat Bantuan', escape(pages[slug][1])] : notes[slug].map(escape);
  const title = menu ? escape(pages[slug][0]) : heading+' | Blukutuk Store';
  const url = 'https://www.blukutukstore.biz.id/'+slug;
  const intro = menu ? '<main id="app" class="wrap"><section class="card"><h1 class="store-heading">'+heading+'</h1><p>'+description+'</p><p>'+(slug==='produk'?Object.entries(notes).filter(([key])=>/^[a-z0-9-]+$/.test(key)).map(([key,n])=>'<a href="/'+key+'">'+escape(n[0])+'</a>').join(' · '):'<a href="/#faq">Pertanyaan yang sering ditanyakan</a>')+'</p></section></main>' : '<main id="app" class="wrap"><section class="card" data-product-intro><h1 class="store-heading">'+heading+'</h1><details class="product-more" data-slug="'+slug+'"><summary>Ringkasan dan tips memilih</summary><div class="product-more-body"><p>'+description+'</p><aside class="buying-note"><strong>Tips memilih</strong><p>'+tip+'</p></aside><a href="/panduan/belanja.html">Panduan belanja dan FAQ</a> · <a href="/produk">Katalog</a></div></details><p role="status">Memuat pilihan dan stok terbaru…</p></section></main>';
  const html=template.replace(/<title>[^<]*<\/title>/,()=>'<title>'+title+'</title>')
    .replace(/<link rel="canonical" href="[^"]*">/,()=>'<link rel="canonical" href="'+url+'">')
    .replace(/(<meta (?:name|property)="(description|og:title|og:description|og:url|twitter:title|twitter:description)" content=")[^"]*"/g,(_,prefix,key)=>prefix+(key==='og:url'?url:key.endsWith('title')?title:description)+'"')
    .replace(/<main id="app" class="wrap">[\s\S]*?<\/main>/,()=>intro);
  res.setHeader('Cache-Control','public, max-age=0, s-maxage=3600, stale-while-revalidate=600');
  res.status(200).send(html);
};
