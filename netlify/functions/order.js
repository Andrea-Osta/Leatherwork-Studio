
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env;
  if(!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return { statusCode: 500, body: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID' };
  try{
    const data = JSON.parse(event.body || '{}');
    const text = [
      '🧵 Новая заявка',
      `Товар: ${data.productId||'-'}`,
      `Имя: ${data.name||'-'}`,
      `Контакт: ${data.contact||'-'}`,
      `Комментарий: ${data.message||'-'}`
    ].join('\n');

    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text })
    });

    if(!res.ok){
      const t = await res.text();
      return { statusCode: 500, body: 'Telegram error: ' + t };
    }
    return { statusCode: 200, body: 'OK' };
  }catch(e){
    return { statusCode: 500, body: 'Error: ' + e.message };
  }
};
