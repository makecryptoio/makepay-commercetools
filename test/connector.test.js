import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { buildPaymentLinkPayload, handlePaymentExtension } from '../src/commercetools.js';
import { verifyMakePayWebhook } from '../src/makepay.js';

const env = {
  MAKEPAY_KEY_ID: 'key_id',
  MAKEPAY_KEY_SECRET: 'key_secret',
  MAKEPAY_RETURN_URL: 'https://shop.example.com/return',
};

test('builds MakePay payload from commercetools Payment amount', () => {
  const payload = buildPaymentLinkPayload(env, {
    id: 'payment-1',
    key: 'pay-key',
    amountPlanned: { centAmount: 1299, fractionDigits: 2, currencyCode: 'EUR' },
  });
  assert.equal(payload.amount, '12.99');
  assert.equal(payload.currency, 'EUR');
  assert.equal(payload.metadata.source, 'commercetools');
});

test('returns Payment update actions for API Extension', async () => {
  const result = await handlePaymentExtension(env, {
    projectKey: 'project',
    resource: {
      obj: {
        id: 'payment-1',
        amountPlanned: { centAmount: 5000, fractionDigits: 2, currencyCode: 'USD' },
      },
    },
  }, async (url, options) => {
    assert.match(url, /payment-links/);
    assert.equal(options.headers['X-MakeCrypto-Key-Id'], 'key_id');
    return {
      ok: true,
      status: 200,
      text: async () => '{"paymentLink":{"uid":"plink_123","url":"https://pay.example/plink_123"}}',
    };
  });

  assert.deepEqual(result.actions, [
    { action: 'setInterfaceId', interfaceId: 'plink_123' },
    { action: 'setCustomField', name: 'makepayPaymentLinkUrl', value: 'https://pay.example/plink_123' },
    { action: 'setCustomField', name: 'makepayPaymentLinkUid', value: 'plink_123' },
  ]);
});

test('verifies MakePay webhook signatures', () => {
  const rawBody = '{"type":"payment.succeeded"}';
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac('sha256', 'webhook_secret').update(`${timestamp}.${rawBody}`).digest('hex');
  assert.equal(verifyMakePayWebhook(rawBody, `t=${timestamp},v1=${signature}`, 'webhook_secret', timestamp), true);
  assert.equal(verifyMakePayWebhook(rawBody, `t=${timestamp},v1=${signature}`, 'wrong_secret', timestamp), false);
});

