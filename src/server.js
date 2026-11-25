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
  const { origin_account, destination_account, amount, currency, idempotency_key } = req.body;

  if (!idempotency_key) {
    return res.status(400).json({ error: 'idempotency_key es obligatoria' });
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

  if (!origin || !dest) return res.status(404).json({ error: 'Cuenta inválida' });
  if (amount <= 0) return res.status(400).json({ error: 'Monto inválido' });
  if (origin.balance < amount) return res.status(422).json({ error: 'Fondos insuficientes' });

  origin.balance -= amount;
  dest.balance += amount;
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
