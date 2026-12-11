# Personal Finance API

Local-only Express and MongoDB backend for one finance profile. There is no sign-up or login. The API listens on `127.0.0.1` and the Vite development server proxies requests to it.

## Run locally

1. Install MongoDB locally or create a MongoDB Atlas database.
2. In this directory, install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI`.
4. Start the API with `npm run dev`. It listens on port `5000` by default.
5. In another terminal, run the frontend with `npm run dev` from `frontend/`.

This backend has no authentication and is intended for local, single-user use. Do not expose it to the internet or a shared network.

For browser deployments, set `CORS_ORIGINS` in the backend environment to the comma-separated frontend origins allowed to call the API, without trailing slashes (for example, `https://your-frontend.vercel.app`). CORS does not protect the unauthenticated API from direct access.

## API

- `GET /` confirms the API is running and lists its main endpoints.
- `GET /api/finance` returns the single profile, transactions, budgets, and preferences.
- `POST /api/finance/transactions` and `DELETE /api/finance/transactions/:id` manage transactions.
- `PUT /api/finance/budgets` saves category limits.
- `PATCH /api/finance/preferences` updates the display name and currency.
- `DELETE /api/finance/reset` restores the sample transactions and default budgets.
- `GET /api/health` checks API availability.

The backend creates the profile and sample transactions on its first start. It stores finance transactions in a dedicated `single_user_transactions` MongoDB collection.
