import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('FINQA - Control de Idempotencia y Concurrencia en Transferencias', () => {
  
  test.beforeEach(async ({ request }) => {
    await request.post(`${BASE_URL}/api/v1/test/reset`);
  });

  test('TC-IDEM-01: Dos peticiones secuenciales con misma key devuelven 201 y 409', async ({ request }) => {
    const payload = {
      origin_account: 'CTA-100',
      destination_account: 'CTA-200',
      amount: 25000.00,
      currency: 'ARS',
      idempotency_key: 'req-seq-001'
    };

    const res1 = await request.post(`${BASE_URL}/api/v1/transfers`, { data: payload });
    expect(res1.status()).toBe(201);

    const res2 = await request.post(`${BASE_URL}/api/v1/transfers`, { data: payload });
    expect(res2.status()).toBe(409);

    const balanceRes = await request.get(`${BASE_URL}/api/v1/accounts/CTA-100/balance`);
    const { balance } = await balanceRes.json();
    expect(balance).toBe(75000.00);
  });

  test('TC-IDEM-02: Doble clic simultáneo (Race Condition) debe debitar una sola vez', async ({ request }) => {
    const payload = {
      origin_account: 'CTA-100',
      destination_account: 'CTA-200',
      amount: 25000.00,
      currency: 'ARS',
      idempotency_key: 'req-concurrent-999'
    };

    const [res1, res2] = await Promise.all([
      request.post(`${BASE_URL}/api/v1/transfers`, { data: payload }),
      request.post(`${BASE_URL}/api/v1/transfers`, { data: payload })
    ]);

    const statuses = [res1.status(), res2.status()].sort();
    expect(statuses).toEqual([201, 409]);

    const balanceRes = await request.get(`${BASE_URL}/api/v1/accounts/CTA-100/balance`);
    const { balance } = await balanceRes.json();
    expect(balance).toBe(75000.00);
  });

  test('TC-IDEM-03: Si falla por fondos insuficientes, la misma key se puede reintentar', async ({ request }) => {
    const payload = {
      origin_account: 'CTA-200',
      destination_account: 'CTA-100',
      amount: 60000,
      currency: 'ARS',
      idempotency_key: 'req-retry-001'
    };

    const sinFondos = await request.post(`${BASE_URL}/api/v1/transfers`, { data: payload });
    expect(sinFondos.status()).toBe(422);

    // Ingresan fondos a CTA-200 y se reintenta el mismo pedido
    const fondeo = await request.post(`${BASE_URL}/api/v1/transfers`, {
      data: { ...payload, origin_account: 'CTA-100', destination_account: 'CTA-200', amount: 20000, idempotency_key: 'req-fondeo-001' }
    });
    expect(fondeo.status()).toBe(201);

    const reintento = await request.post(`${BASE_URL}/api/v1/transfers`, { data: payload });
    expect(reintento.status()).toBe(201);

    const balanceRes = await request.get(`${BASE_URL}/api/v1/accounts/CTA-200/balance`);
    const { balance } = await balanceRes.json();
    expect(balance).toBe(10000);
  });
});