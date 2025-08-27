
exports.handler = async (event) => {
  const host = event.headers["x-forwarded-host"] || event.headers.host || "";
  const proto = (event.headers["x-forwarded-proto"] || "https");
  const base = `${proto}://${host}`;
  try{
    const resp = await fetch(`${base}/products.json`, {headers:{'cache-control':'no-cache'}});
    const data = await resp.json();
    const items = (Array.isArray(data) ? data : (data.items || data.products || []));
    const urls = items
      .filter(p=>p && p.id && p.published !== false)
      .map(p=>`  <url><loc>${base}/product.html?id=${encodeURIComponent(p.id)}</loc></url>`)
      .join("\n");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${base}/</loc></url>\n${urls}\n</urlset>`;
    return { statusCode: 200, headers: { "Content-Type": "application/xml" }, body: xml };
  }catch(e){
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${base}/</loc></url>\n</urlset>`;
    return { statusCode: 200, headers: { "Content-Type": "application/xml" }, body: xml };
  }
};
