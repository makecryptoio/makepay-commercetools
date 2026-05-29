# Setup

## 1. Deploy Service

```bash
npm start
```

Configure MakePay keys and return URL.

## 2. Add Payment Custom Fields

Create or update a Payment custom type with:

- `makepayPaymentLinkUrl`
- `makepayPaymentLinkUid`

## 3. Configure API Extension

Create an API Extension for `Payments` on create/update:

```text
https://your-service.example.com/commercetools/extensions/payments
```

Use commercetools HTTP destination authentication.

## 4. Configure MakePay Webhook

```text
https://your-service.example.com/makepay/webhooks
```

