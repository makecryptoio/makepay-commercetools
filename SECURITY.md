# Security Policy

Report suspected vulnerabilities privately to security@makepay.io.

- Store MakePay keys in the service secret manager.
- Protect the API Extension endpoint with commercetools HTTP destination
  authentication.
- Verify MakePay webhooks before updating payment state.
- Keep synchronous API Extension work fast to avoid slowing the commercetools
  write path.

