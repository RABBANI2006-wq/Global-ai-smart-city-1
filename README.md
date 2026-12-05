# Global AI Smart City Platform (MERN microservices)

Browser -> Gateway :4000 -> Data service :5001 (Express, Socket.IO, Redis, MongoDB) and Chat service :5002 (Express, optional Claude API). React client on :5173.

## Run with Docker
    docker compose up
Open http://localhost:5173

## Run locally (Node 20+; Redis and MongoDB are optional, both fall back gracefully)
    npm run install:all
    npm run dev

## How it works
- Data service simulates live metrics for 9 cities every 2 s (traffic, AQI, grid load, transit, temperature). Replace tick() with real feeds.
- Every update is cached in Redis (15 s TTL, city:<id> and cities:all). REST reads hit the cache first and return X-Cache: HIT or MISS. Without Redis it uses an in-memory cache.
- Updates and incidents are pushed to the browser over Socket.IO, proxied through the gateway. Incidents are stored in MongoDB.
- The chatbot answers from the live snapshot with rules. Set ANTHROPIC_API_KEY to get free-form answers from Claude.
