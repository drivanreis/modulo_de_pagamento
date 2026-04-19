/**
 * Módulo de Recebimento PIX
 * 
 * Uso:
 * const pix = new ModuloPix({
 *   accessToken: 'seu_token_mercado_pago',
 *   userId: 'seu_user_id'
 * });
 * 
 * pix.criarCobranca({
 *   uuid: '550e8400-e29b-41d4-a716-446655440000',
 *   valor: 99.90
 * }).then(response => {
 *   console.log('QR Code:', response.qr_code);
 * });
 */

class ModuloPix {
  constructor(config) {
    if (!config.accessToken) {
      throw new Error('accessToken é obrigatório');
    }
    
    this.accessToken = config.accessToken;
    this.userId = config.userId;
    this.apiUrl = 'https://api.mercadopago.com/v1';
    this.pagamentos = new Map(); // Armazenamento temporário
  }

  /**
   * Cria uma cobrança PIX e retorna o QR Code
   * @param {Object} dados - { uuid, valor }
   * @returns {Promise<Object>} - { uuid, valor, qr_code, status, created_at }
   */
  async criarCobranca(dados) {
    const { uuid, valor } = dados;

    // Validações
    if (!uuid || !valor) {
      throw new Error('UUID e valor são obrigatórios');
    }

    if (typeof valor !== 'number' || valor <= 0) {
      throw new Error('Valor deve ser um número positivo');
    }

    // Verifica se UUID já existe
    if (this.pagamentos.has(uuid)) {
      throw new Error(`UUID ${uuid} já foi registrado`);
    }

    try {
      // Chama API do Mercado Pago para criar a cobrança
      const response = await fetch(`${this.apiUrl}/payments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          transaction_amount: valor,
          description: `Cobrança PIX - ${uuid}`,
          payment_method_id: 'pix',
          payer: {
            email: 'pagador@example.com'
          },
          external_reference: uuid,
          notification_url: `${window.location.origin}/webhook/pix`
        })
      });

      if (!response.ok) {
        throw new Error(`Erro na API: ${response.status}`);
      }

      const payment = await response.json();

      // Armazena localmente
      const cobranca = {
        uuid,
        valor,
        payment_id: payment.id,
        qr_code: payment.point_of_interaction?.transaction_data?.qr_code,
        status: 'waiting_payment',
        created_at: new Date().toISOString(),
        paid_at: null
      };

      this.pagamentos.set(uuid, cobranca);

      return cobranca;

    } catch (error) {
      console.error('Erro ao criar cobrança PIX:', error);
      throw error;
    }
  }

  /**
   * Consulta o status de uma cobrança
   * @param {string} uuid - UUID da cobrança
   * @returns {Object} - Dados da cobrança
   */
  obterCobranca(uuid) {
    if (!this.pagamentos.has(uuid)) {
      throw new Error(`Cobrança ${uuid} não encontrada`);
    }

    return this.pagamentos.get(uuid);
  }

  /**
   * Webhook: Recebe confirmação de pagamento do Mercado Pago
   * @param {Object} dados - Dados do webhook
   */
  procesarWebhook(dados) {
    const { action, data } = dados;

    if (action !== 'payment.created' && action !== 'payment.updated') {
      return { success: false, message: 'Ação não reconhecida' };
    }

    const paymentId = data?.id;

    // Busca a cobrança pelo payment_id
    for (let [uuid, cobranca] of this.pagamentos.entries()) {
      if (cobranca.payment_id === paymentId) {
        
        // Verifica se foi pago
        if (dados.status === 'approved') {
          cobranca.status = 'paid';
          cobranca.paid_at = new Date().toISOString();
          
          console.log(`✅ Pagamento confirmado: ${uuid}`);
          return { 
            success: true, 
            uuid, 
            message: 'Pagamento confirmado'
          };
        }
      }
    }

    return { success: false, message: 'Cobrança não encontrada' };
  }

  /**
   * Lista todas as cobrançs (para debug)
   */
  listarCobrancas() {
    return Array.from(this.pagamentos.values());
  }
}

// Exporta para uso em Node.js ou como módulo
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ModuloPix;
}
