# Incident Response Plan

This repository-level plan requires named company owners, contacts, provider account access and legal review before launch. Preserve evidence and record times in IST/UTC.

## First response

1. Incident lead opens a restricted incident record; classify severity and affected systems. Preserve relevant Vercel, Supabase, payment and identity logs before retention expires.
2. Contain narrowly: disable affected route/deployment, revoke compromised account/session, restrict exposed bucket/key or isolate affected service. Avoid destructive cleanup before evidence capture.
3. Notify engineering, security, finance/privacy owner and relevant service provider using verified contacts. Counsel determines contractual/statutory notifications and affected-user communication.
4. Rotate only implicated credentials through an approved deployment plan; deploy replacement secrets, verify service, then revoke old keys. Do not paste secrets into incident logs.
5. Recover from a verified clean deployment/backup; validate integrity and access controls, reconcile financial/order events, and monitor for recurrence.

## Scenarios

- Website compromise: preserve deployment/build logs, disable affected paths, revoke deployment credentials, inspect changes, redeploy known-good revision.
- Database exposure: restrict network/key access, preserve audit evidence, identify tables/rows and time window, rotate credentials, restore only if integrity warrants, assess notification duties.
- Payment fraud: pause affected payment path, preserve provider event/settlement records, reconcile order/payment IDs and amounts, involve finance and Razorpay; do not manually mark transactions paid.
- Account takeover: revoke sessions, reset credentials, protect MFA recovery, inspect admin/seller actions and notify affected account owner as advised.
- Ransomware/data theft: isolate impacted hosts, preserve forensic images/logs, protect backup credentials, engage incident response provider and counsel.
- Credential leakage: identify key scope and access period, preserve source evidence, rotate by provider procedure, search logs/history for use, avoid automatic production rotation without owner coordination.
- Service outage: use status/health dashboards, preserve logs, fail over only to tested recovery path, communicate verified impact and reconcile queued webhooks after restoration.

## India reporting and readiness

Counsel/security owner must validate current CERT-In applicability, reportable incident categories, reporting channel, evidence retention and the specified six-hour reporting clock for applicable incidents. Assign a named 24x7 decision maker and maintain provider/customer/regulator contacts before launch. Conduct tabletop exercises and a backup restoration rehearsal; neither is evidenced as completed.
