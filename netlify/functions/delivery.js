
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  const { city='', zip='', weight=300 } = JSON.parse(event.body||'{}');
  const w = parseInt(weight||300,10);
  let price = 300;
  if(w>500) price+=150;
  if(w>1000) price+=250;
  const text = `Оценка доставки до ${city||'вашего города'}: ~${price} р., срок 2–6 дней.`;
  return { statusCode: 200, body: JSON.stringify({ text }) };
};
