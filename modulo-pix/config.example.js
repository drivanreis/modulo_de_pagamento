// ⚠️ NUNCA COMMITAR ESTE ARQUIVO COM DADOS REAIS
// Este é um arquivo de EXEMPLO. Copie para config.js e adicione seus dados

const CONFIG = {
  // Mercado Pago
  mercadoPago: {
    accessToken: 'YOUR_ACCESS_TOKEN_HERE',
    userId: 'YOUR_USER_ID_HERE',
    apiUrl: 'https://api.mercadopago.com/v1'
  },

  // URLs
  urls: {
    webhookUrl: 'https://seu-dominio.com/webhook/pix',
    successUrl: 'https://seu-dominio.com/sucesso',
    failureUrl: 'https://seu-dominio.com/erro'
  },

  // Debug
  debug: true
};

// Exporta para uso em Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
