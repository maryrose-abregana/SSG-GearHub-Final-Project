# SSG GearHub Admin Portal

The React frontend includes administrator sign-in, the overview dashboard, request management, request details, borrowing records with equipment release, equipment management, and feedback management.

## Run locally

From the repository root, install the frontend dependencies once:

```powershell
npm install --prefix Frontend/SSGGearHub
```

Start the frontend from the repository root:

```powershell
npm run dev
```

Preview mode is enabled by default for development and production builds. Enter any non-empty admin email or ID and password to open the dashboard. Preview data is sample-only and is not saved. Request review, equipment release, equipment management, feedback, penalty, and return actions update the in-memory preview only.

## Connect to the API

To test the backend integration, create `Frontend/SSGGearHub/.env.local` with:

```text
VITE_DEMO_MODE=false
```

Then start the API with its HTTPS development profile in one terminal:

```powershell
dotnet run --project .\Backend\ssg-gearhub-api\ssg-gearhub-api.csproj --launch-profile https
```

Restart `npm run dev` from the repository root. Vite proxies `/api` requests to `https://localhost:7009`. The API must be configured with a reachable database and JWT settings. Production builds always use the API.

API mode authenticates through the existing login endpoint and only allows accounts with the `Admin` role. The dashboard reads borrowing requests, equipment, penalties, and feedback from the admin API endpoints. Request Management and Request Details use the admin request list, equipment, approve, and reject endpoints. Borrowing Records uses the equipment release endpoint. Equipment Management uses the equipment create, update, and archive endpoints. Feedback Management can mark feedback as reviewed. The current API does not persist release condition/accessories/notes, equipment condition/repair counts, or feedback admin notes; those fields are preview-only. Student profile details that the API does not provide are shown as unavailable rather than fabricated.
