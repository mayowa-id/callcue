# Payment processing

Payment providers are integrated through dedicated service modules. Webhook events update transaction statuses. Idempotency keys prevent duplicate transaction processing. Failed provider requests use bounded retries with backoff.
