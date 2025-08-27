
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  const STRIPE_SECRET = process.env.STRIPE_SECRET;
  const PRICE = process.env.STRIPE_PRICE_DEFAULT; // e.g. price_123
  if(!STRIPE_SECRET || !PRICE) return { statusCode: 200, body: JSON.stringify({ ok:false }) };
  const { productId } = JSON.parse(event.body||'{}');
  try{
    const stripe = require('stripe')(STRIPE_SECRET);
    const session = await stripe.checkout.sessions.create({
      mode:'payment',
      line_items:[{ price: PRICE, quantity: 1 }],
      success_url: (event.headers.origin||'') + '/?paid=1',
      cancel_url: (event.headers.origin||'') + '/product.html?id='+encodeURIComponent(productId)
    });
    return { statusCode: 200, body: JSON.stringify({ url: session.url }) };
  }catch(e){
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
};
