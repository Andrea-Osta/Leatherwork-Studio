
exports.handler = async (event) => {
  const CP_PUBLIC_ID = process.env.CP_PUBLIC_ID;
  const CP_SECRET = process.env.CP_SECRET;
  if(!CP_PUBLIC_ID || !CP_SECRET) return { statusCode: 200, body: JSON.stringify({ ok:false }) };
  return { statusCode: 200, body: JSON.stringify({ cpWidget: true }) };
};
