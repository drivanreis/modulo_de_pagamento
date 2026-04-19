# Módulo de Recebimento PIX

Módulo simples e plugável para receber pagamentos via PIX usando Mercado Pago.

## 📁 Estrutura

```
modulo-pix/
├── pix.js              # Classe principal - ModuloPix
├── index.html          # Página de teste
├── config.example.js   # Configurações (copie para config.js)
└── README.md           # Este arquivo
```

## 🚀 Como Usar

### 1. Configurar Credenciais

Copie `config.example.js` para `config.js` e adicione suas credenciais do Mercado Pago:

```javascript
const CONFIG = {
  mercadoPago: {
    accessToken: 'sk_live_xxxxx',  // Sua chave secreta
    userId: 'seu_user_id'
  },
  urls: {
    webhookUrl: 'https://seu-dominio.com/webhook/pix'
  }
};
```

### 2. Incluir o Módulo

```html
<script src="modulo-pix/pix.js"></script>
```

### 3. Inicializar

```javascript
const pix = new ModuloPix({
  accessToken: 'sk_live_xxxxx',
  userId: 'seu_user_id'
});
```

### 4. Criar Cobrança

```javascript
const cobranca = await pix.criarCobranca({
  uuid: '550e8400-e29b-41d4-a716-446655440000',
  valor: 99.90
});

console.log(cobranca.qr_code); // QR Code PIX
```

### 5. Processar Webhook

Quando o PIX for pago, o Mercado Pago envia um webhook:

```javascript
app.post('/webhook/pix', (req, res) => {
  const resultado = pix.procesarWebhook(req.body);
  
  if (resultado.success) {
    console.log(`Pagamento confirmado: ${resultado.uuid}`);
    // Liberar acesso aqui
  }
  
  res.json({ success: true });
});
```

---

## 📝 API Completa

### `new ModuloPix(config)`

Cria instância do módulo.

```javascript
new ModuloPix({
  accessToken: string,  // Obrigatório: Token do Mercado Pago
  userId: string        // Obrigatório: User ID do Mercado Pago
})
```

### `criarCobranca(dados)`

Cria uma cobrança PIX e retorna o QR Code.

```javascript
const cobranca = await pix.criarCobranca({
  uuid: string,    // Obrigatório: UUID único da cobrança
  valor: number    // Obrigatório: Valor em reais
});

// Retorna:
{
  uuid: '550e8400-e29b-41d4-a716-446655440000',
  valor: 99.90,
  payment_id: 123456789,
  qr_code: 'data:image/png;base64,...',
  status: 'waiting_payment',
  created_at: '2026-04-10T14:30:00.000Z',
  paid_at: null
}
```

### `obterCobranca(uuid)`

Obtém informações de uma cobrança.

```javascript
const cobranca = pix.obterCobranca('550e8400-e29b-41d4-a716-446655440000');
```

### `procesarWebhook(dados)`

Processa webhook do Mercado Pago e atualiza status.

```javascript
const resultado = pix.procesarWebhook({
  action: 'payment.updated',
  status: 'approved',
  data: { id: 123456789 }
});

// Retorna:
{
  success: true,
  uuid: '550e8400-e29b-41d4-a716-446655440000',
  message: 'Pagamento confirmado'
}
```

### `listarCobrancas()`

Lista todas as cobrançs registradas (debug).

```javascript
const todasAsCobrancas = pix.listarCobrancas();
```

---

## 🧪 Teste Local

Abra `index.html` em um navegador para testar.

> **Nota:** Sem credenciais reais do Mercado Pago, o QR Code não será gerado.

---

## 🔐 Segurança

- ⚠️ Nunca commite `config.js` com dados reais
- ✅ Use `config.example.js` como template
- ✅ Valide UUIDs antes de usar
- ✅ Valide webhooks usando token de segurança

---

## 📅 Próximos Passos

- [ ] Integração real com Mercado Pago
- [ ] Tratamento robusto de erros
- [ ] Logs e monitoramento
- [ ] Testes com CPF/CNPJ
- [ ] Rate limiting
- [ ] Cache de QR Codes

---

## 📞 Suporte

Documentação: Ver `ata-dev/2026-04-10.md`
