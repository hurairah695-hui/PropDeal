# PropDeal

Node.js + Express + SQLite + Socket.IO.

## Deploy on Railway
1. Push this folder to a GitHub repository.
2. Railway: New Project > GitHub repo > pick it.
3. Service Settings > Networking > Generate Domain.

Optional, to keep data across redeploys: attach a Volume to the service (mount path `/data`). No variables needed.

## Run locally (Node 22.13+)
    npm install
    npm test
    npm start

## Demo logins (public - for coursework/demo only)
admin@example.com / Admin@1234 · buyer@example.com / Buyer@1234 · seller@example.com / Seller@1234

## Concepts
Sockets: server.js (FAQ) · Threads: features.js · Tests: app.test.js · REST: /api/faqs, /api/reports/monthly
