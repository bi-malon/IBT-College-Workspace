# 8-minute demonstration — rehearse twice, timed

| # | Show | Proves | Target time | Hesitated? |
|---|------|--------|------------|------------|
| 1 | `npm run seed`, then app starting | Runs from nothing | 0:45 | |
| 2 | Register, log in, decode the token (jwt.io) | Authentication (Day 61) | 1:00 | |
| 3 | Place an order; show the log line | Core flow + observability | 1:00 | |
| 4 | Dawit reads Almaz's order → 404 | Authorisation (Day 62) | 1:15 | |
| 5 | Upload renamed PHP file → 422 | Input not trusted (Day 64) | 1:00 | |
| 6 | Status change appears live in a browser | Real-time (Day 66) | 1:00 | |
| 7 | Confirmation file in `./tmp/mail` | Notifications off request path | 0:45 | |
| 8 | `npm run test:api` → exit 0 | All of it, repeatably | 1:15 | |

Be ready to answer:
- Why 404 and not 403?  (api-standard.md, Day 57)
- What happens if Redis dies?  (Day 68 decision)
- What is missing?  (GAPS.md)
- What would I change?  (read diffs of Days 55, 61, 66)

Where I hesitated (= what I don't yet understand well enough): ___

## Classmate swap — one page of findings
Followed their README without speaking. Things I had to guess: ___
