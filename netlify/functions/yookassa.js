
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  const SHOP_ID = process.env.YOOKASSA_SHOP_ID;
  const SECRET = process.env.YOOKASSA_SECRET_KEY;
  if(!SHOP_ID || !SECRET) return { statusCode: 200, body: JSON.stringify({ ok:false }) };
  try{
    const { productId } = JSON.parse(event.body||'{}');
    const idempotenceKey = (Math.random()+Date.now()).toString(36);
    const amount = { value: "100.00", currency: "RUB" }; // TODO: связать с products.json
    const desc = `Оплата заказа ${productId||''}`;
    const r = await fetch('https://api.yookassa.ru/v3/payments', {
      method:'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotence-Key': idempotenceKey,
        'Authorization': 'Basic ' + Buffer.from(SHOP_ID+':'+SECRET).toString('base64')
      },
      body: JSON.stringify({
        amount, description: desc,
        confirmation: { type:'redirect', return_url: (event.headers.origin || '') + '/' }
      })
    });
    const data = await r.json();
    const url = data?.confirmation?.confirmation_url;
    return { statusCode: 200, body: JSON.stringify({ url }) };
  }catch(e){
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
};
