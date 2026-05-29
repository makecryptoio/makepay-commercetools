import { createMakePayPaymentLink } from './makepay.js';

export function buildPaymentLinkPayload(env, payment, override = {}) {
  const amount = payment.amountPlanned || payment.amount || {};
  const centAmount = amount.centAmount ?? override.centAmount ?? 0;
  const fractionDigits = amount.fractionDigits ?? 2;
  const decimalAmount = (Number(centAmount) / 10 ** fractionDigits).toFixed(fractionDigits);

  return {
    title: override.title || `commercetools payment ${payment.id || ''}`.trim(),
    amount: override.amount || decimalAmount,
    currency: override.currency || amount.currencyCode || 'USD',
    returnUrl: override.returnUrl || env.MAKEPAY_RETURN_URL,
    successUrl: override.successUrl || env.MAKEPAY_RETURN_URL,
    failureUrl: override.failureUrl || env.MAKEPAY_RETURN_URL,
    metadata: {
      source: 'commercetools',
      paymentId: payment.id,
      paymentKey: payment.key,
      projectKey: override.projectKey,
    },
  };
}

export async function handlePaymentExtension(env, extensionPayload, fetchImpl = fetch) {
  const resource = extensionPayload.resource?.obj || extensionPayload.resource || {};
  const payload = buildPaymentLinkPayload(env, resource, {
    projectKey: extensionPayload.projectKey,
  });
  const paymentLink = await createMakePayPaymentLink(env, payload, fetchImpl);

  return {
    actions: [
      { action: 'setInterfaceId', interfaceId: paymentLink.uid },
      { action: 'setCustomField', name: 'makepayPaymentLinkUrl', value: paymentLink.url },
      { action: 'setCustomField', name: 'makepayPaymentLinkUid', value: paymentLink.uid },
    ],
  };
}

export const supportedResourceTypes = ['Payments'];

