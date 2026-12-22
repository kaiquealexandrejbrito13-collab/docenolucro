// URL e chave publicável podem ficar no código; a chave secreta, nunca
export default (req, res) => res.json({
  url: 'https://qgggmdqqjsgrsdpdnbhp.supabase.co',
  key: 'sb_publishable_mir_guPkbTTnwtO3OvfEYw_G2t-slTX',
  checkout: process.env.CHECKOUT_URL || ''
});
