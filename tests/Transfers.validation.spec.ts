import { test, expect } from '@playwright/test';
 
const valido = {
  origin_account: 'CTA-100',
  destination_account: 'CTA-200',
  amount: 100,
  currency: 'ARS',
};
 
const casos = [
  { id: 'TC-VAL-01', nombre: 'sin monto', cambio: { amount: undefined }, status: 400 },
  { id: 'TC-VAL-02', nombre: 'monto como texto', cambio: { amount: '100' }, status: 400 },
  { id: 'TC-VAL-03', nombre: 'monto cero', cambio: { amount: 0 }, status: 400 },
  { id: 'TC-VAL-04', nombre: 'monto negativo', cambio: { amount: -5 }, status: 400 },
  { id: 'TC-VAL-05', nombre: 'monto con 3 decimales', cambio: { amount: 0.001 }, status: 400 },
  { id: 'TC-VAL-06', nombre: 'misma cuenta', cambio: { destination_account: 'CTA-100' }, status: 400 },
  { id: 'TC-VAL-07', nombre: 'moneda distinta', cambio: { currency: 'USD' }, status: 400 },
  { id: 'TC-VAL-08', nombre: 'cuenta inexistente', cambio: { destination_account: 'CTA-999' }, status: 404 },
];
 
test.describe('FINQA - Validaciones de transferencias', () => {
  test.beforeEach(async ({ request }) => {
    await request.post('/api/v1/test/reset');
  });
 
  for (const { id, nombre, cambio, status } of casos) {
    test(`${id}: rechaza ${nombre} sin mover saldos`, async ({ request }) => {
      const res = await request.post('/api/v1/transfers', {
        data: { ...valido, ...cambio, idempotency_key: id },
      });
      expect(res.status()).toBe(status);
 
      for (const [cuenta, saldo] of [['CTA-100', 100000], ['CTA-200', 50000]] as const) {
        const r = await request.get(`/api/v1/accounts/${cuenta}/balance`);
        expect((await r.json()).balance).toBe(saldo);
      }
    });
  }
});
 