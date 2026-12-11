# SSG GearHub

SSG GearHub is a web application for managing student equipment borrowing. Students can browse equipment and manage borrowing requests; Admin and SSG Staff users use the staff portal to review and handle requests. The repository contains a React/Vite frontend and an ASP.NET Core 8 API backed by SQL Server.

## Prerequisites

- Windows with PowerShell (commands below use PowerShell)
- .NET 8 SDK
- Node.js and npm
- SQL Server (local or remote) and permission to create/use the application database
- Git

## Backend setup and run

From the repository root, configure the backend environment variables described below. Restore and run the API:

```powershell
dotnet restore .\Backend\ssg-gearhub-api\ssg-gearhub-api.csproj
dotnet run --project .\Backend\ssg-gearhub-api\ssg-gearhub-api.csproj --launch-profile https
```

The HTTPS profile listens at `https://localhost:7009` and `http://localhost:5169`. Development Swagger UI is available at `https://localhost:7009/swagger`.

## SQL Server configuration and migrations

The API uses the `ConnectionStrings:DefaultConnection` setting. Set it as the environment variable `ConnectionStrings__DefaultConnection`, using your own SQL Server instance and database. For Windows Integrated Authentication, a connection string has this form:

```text
Server=<YOUR_SQL_SERVER_INSTANCE>;Database=SSGGearHubDb;Trusted_Connection=True;TrustServerCertificate=True;
```

For SQL authentication, use a secure local secret store or environment variables and never commit credentials. Configure `Jwt__SecretKey`, `Jwt__Issuer`, and `Jwt__Audience` as well. `Jwt__ExpiryMinutes` is optional (the API defaults to 60 minutes). Do not place real secrets in this repository.

In PowerShell, set the values for the current terminal before starting the API (replace every placeholder privately):

```powershell
$env:ConnectionStrings__DefaultConnection = "Server=<YOUR_SQL_SERVER_INSTANCE>;Database=SSGGearHubDb;Trusted_Connection=True;TrustServerCertificate=True;"
$env:Jwt__SecretKey = "<PRIVATE_RANDOM_SECRET_KEY>"
$env:Jwt__Issuer = "<YOUR_JWT_ISSUER>"
$env:Jwt__Audience = "<YOUR_JWT_AUDIENCE>"
```

Apply the checked-in Entity Framework migrations to the configured database. Install the EF CLI if needed, then run:

```powershell
dotnet tool install --global dotnet-ef --version 8.0.22
dotnet ef database update --project .\Backend\ssg-gearhub-api\ssg-gearhub-api.csproj
```

The migrations create/update the schema; they do not provision login accounts. Use the existing test accounts in the instructor-provided database. Do not create or change accounts for this setup.

## Frontend installation and run

In a second terminal from the repository root, install dependencies and start Vite:

```powershell
npm install --prefix .\Frontend\SSGGearHub
npm run dev
```

If you need to change frontend settings, create or edit `Frontend/SSGGearHub/.env.local` using the placeholder names and values shown in `.env.example`. Keep any existing local environment file and its private values intact.

Vite prints the local URL, normally `http://localhost:5173`. The development proxy forwards `/api` requests to the HTTPS API at `https://localhost:7009`. Keep the API running in its terminal. Set `VITE_DEMO_MODE=false` to use the real API. Preview/demo mode is available only during development when `VITE_DEMO_MODE=true`; it uses sample in-memory data and does not authenticate against the database. Production builds use the API. `VITE_API_BASE_URL` is optional and defaults to the Vite proxy; set it only when calling an API at a different base URL.

## Environment variables

| Variable | Used by | Required | Purpose |
| --- | --- | --- | --- |
| `ConnectionStrings__DefaultConnection` | Backend | Yes | SQL Server connection string for `DefaultConnection` |
| `Jwt__SecretKey` | Backend | Yes | Private signing key for API tokens |
| `Jwt__Issuer` | Backend | Yes | Expected token issuer |
| `Jwt__Audience` | Backend | Yes | Expected token audience |
| `Jwt__ExpiryMinutes` | Backend | No | Token lifetime in minutes; defaults to 60 |
| `VITE_DEMO_MODE` | Frontend | No | Set to `true` for development preview data; use `false` for API mode |
| `VITE_API_BASE_URL` | Frontend | No | API base URL; blank uses the Vite `/api` proxy |

The frontend template is [Frontend/SSGGearHub/.env.example](Frontend/SSGGearHub/.env.example). Backend settings are supplied to ASP.NET Core through environment variables or a private user-secrets store. Never commit actual passwords, database credentials, account details, or JWT secrets.

## Login portals and existing test accounts

Start both the API and frontend in API mode, then use the existing accounts and credentials supplied privately by the instructor. This repository intentionally does not publish usernames, passwords, or personal account information.

- **Student:** open `http://localhost:5173/login`. Sign in with an existing account whose role is `Student`.
- **Admin:** open `http://localhost:5173/admin-login`. Sign in with an existing account whose role is `Admin`.
- **SSG Staff:** open `http://localhost:5173/admin-login` (the shared staff sign-in portal). Sign in with an existing account whose role is `SSGStaff`; the API routes the account to the staff dashboard.

Use each account only in its matching portal. Preview mode is not a substitute for these database-backed logins.

## GitHub repository

Repository: [maryrose-abregana/SSG-GearHub-Final-Project](https://github.com/maryrose-abregana/SSG-GearHub-Final-Project)

## Instructor handoff

Provide privately to the instructor the existing test-account login identifiers and passwords for each available role, plus any non-local SQL Server connection details needed to access the prepared database. Do not add those values to this README, `.env.example`, or a public commit. The instructor must also supply private JWT signing configuration if they run the API outside a local development setup.
