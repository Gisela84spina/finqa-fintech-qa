const express = require('express');
const app = express();
app.use(express.json());

let accounts = {
  'CTA-100': { balance: 100000.00, currency: 'ARS' },
  'CTA-200': { balance: 50000.00, currency: 'ARS' }
};
const processedKeys = new Set();

const FIX_RACE_CONDITION = process.env.FIX_BUG === 'true';

app.get('/api/v1/accounts/:id/balance', (req, res) => {
  const acc = accounts[req.params.id];
  if (!acc) return res.status(404).json({ error: 'Cuenta no encontrada' });
  res.json({ account: req.params.id, balance: acc.balance, currency: acc.currency });
});

app.post('/api/v1/transfers', async (req, res) => {
  const { origin_account, destination_account, amount, currency, idempotency_key } = req.body || {};

  if (!idempotency_key) {
    return res.status(400).json({ error: 'idempotency_key es obligatoria' });
  }

  // Validaciones de entrada: van antes de tocar la clave de idempotencia
  if (typeof amount !== 'number' || amount <= 0 || !/^\d+(\.\d{1,2})?$/.test(String(amount))) {
    return res.status(400).json({ error: 'Monto inválido: número positivo con hasta 2 decimales' });
  }
  if (origin_account === destination_account) {
    return res.status(400).json({ error: 'Las cuentas de origen y destino deben ser distintas' });
  }
  if (!Object.hasOwn(accounts, origin_account) || !Object.hasOwn(accounts, destination_account)) {
    return res.status(404).json({ error: 'Cuenta inválida' });
  }
  if (currency !== accounts[origin_account].currency || currency !== accounts[destination_account].currency) {
    return res.status(400).json({ error: 'Moneda inválida para estas cuentas' });
  }

  if (!FIX_RACE_CONDITION) {
    if (processedKeys.has(idempotency_key)) {
      return res.status(409).json({ error: 'Operación duplicada (409 Conflict)' });
    }
    await new Promise(resolve => setTimeout(resolve, 50));
  } else {
    if (processedKeys.has(idempotency_key)) {
      return res.status(409).json({ error: 'Operación duplicada (409 Conflict)' });
    }
    processedKeys.add(idempotency_key);
  }

  const origin = accounts[origin_account];
  const dest = accounts[destination_account];

  if (origin.balance < amount) {
    processedKeys.delete(idempotency_key); // no hubo movimiento: la clave se libera para reintentar
    return res.status(422).json({ error: 'Fondos insuficientes' });
  }

  // Redondeo a centavos para no arrastrar errores de punto flotante
  origin.balance = Math.round((origin.balance - amount) * 100) / 100;
  dest.balance = Math.round((dest.balance + amount) * 100) / 100;
  processedKeys.add(idempotency_key);

  res.status(201).json({
    status: 'COMPLETED',
    idempotency_key,
    new_origin_balance: origin.balance
  });
});

app.post('/api/v1/test/reset', (req, res) => {
  accounts['CTA-100'].balance = 100000.00;
  accounts['CTA-200'].balance = 50000.00;
  processedKeys.clear();
  res.sendStatus(200);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Fintech Mock API corriendo en puerto ${PORT} (FIX_BUG=${FIX_RACE_CONDITION})`));