# Day 65 exercises

## 1. Status-changed notification — DONE in code
`orderStatusChanged` reuses the header/footer partials; key is `order-status:<id>:<STATUS>` (once per transition).
You still need to call it where your order status is updated (see docs/orders.service.snippet.ts).

## 2. Three transactional emails from my inbox (write one paragraph each)
| Email | Does well | I would cut |
|-------|-----------|-------------|
| 1. | | |
| 2. | | |
| 3. | | |

## 3. Channel table for a product that is not Addis Eats — a clinic (draft; defend or change it)
| Notification | Channel | Defence (against someone who disagrees) |
|--------------|---------|------------------------------------------|
| Appointment booked | Email + in-app | A record to keep; nothing to act on now. "Nobody reads email" — then it is also in-app, and it costs nothing. |
| Appointment tomorrow | SMS | Must act (attend/cancel) and phone may not have data. Cost is justified: a no-show wastes a doctor's slot, far above half a birr. |
| Doctor running 30 min late | SMS | Time-bound; email is read in hours or never. |
| Lab results ready | Email/SMS saying only "results are ready" + link behind login | Health data must never travel in the message itself. |
| Password reset | Email only | Must reach a verified address; one-time, 10-minute link. |
| Prescription refill reminder | In-app, SMS if user opts in | Preferences table: someone who doesn't want an SMS at 11pm will block the number. |

## 4. Real provider test (needs a domain you control)
- Provider chosen: ___   Domain verified: ___   SPF / DKIM / DMARC (p=none) added: ___
- Headers I found (Authentication-Results: spf=… dkim=… dmarc=…): ___
