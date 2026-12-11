# SSG GearHub Final Project Documentation

**Project status:** Submission draft; implementation and deployment validation remain incomplete  
**Review date:** December 10, 2026  
**Technology stack:** React 19, Vite, ASP.NET Core Minimal API (.NET 8), Entity Framework Core, SQL Server  
**Repository branch reviewed:** `frontend-integration`

> **Evidence note.** This document describes the repository source and artifacts inspected on the review date. No build, automated test, API call, application startup, or database query was performed for this documentation task. A feature marked implemented is present in source; it is not thereby proven to work end to end. The project team previously reported applying and verifying the QR migration in SQL Server, but that database state was not rechecked for this document.

## 1. Introduction

### 1.1 Project Background

SSG GearHub is a web application for managing equipment borrowing activities associated with the Supreme Student Government (SSG). The source code provides Student workflows for viewing equipment and submitting and monitoring borrowing requests, and administrative workflows for managing inventory, reviewing requests, recording release and return activity, and handling feedback and penalties.

The application is organized as a React frontend and an ASP.NET Core Minimal API backend. The backend uses Entity Framework Core (EF Core) with SQL Server as its configured relational database provider. The project purpose described here is based on the implemented domain and the draft supplied by the project team. The specific operational problems experienced by SSG have not been independently confirmed with stakeholders.

### 1.2 Problem Statement

Equipment borrowing requires coordination of inventory availability, request review, physical handover, due dates, returns, and related records. A digital system can provide a shared record of these activities and role-specific workflows.

The project is intended to support this process through equipment browsing, request processing, inventory management, and administrative monitoring. The extent to which it resolves existing SSG process problems has not been measured. **Before submission, the team should replace or supplement this statement with stakeholder-confirmed problems and evidence, if required by the instructor.**

### 1.3 Project Objectives

**General objective.** To develop a web-based system that supports the digital management of equipment, borrowing requests, and related administrative activities.

**Specific objectives.** The implemented source supports the following objectives to varying degrees:

1. Provide students with an interface for browsing available equipment.
2. Allow students to submit requests and view their request status.
3. Provide administrators with equipment management operations.
4. Support request approval and rejection.
5. Record physical equipment release and return workflows.
6. Support penalty and feedback workflows.
7. Provide application notifications and notification preferences.
8. Apply authentication and role checks to protected operations.
9. Provide backend QR handover credential issue, verification, and confirmation operations. The QR workflow is not integrated into the frontend as of this review.

These are software objectives, not measured outcome claims. The repository contains no validated before-and-after process data.

### 1.4 Scope of the Project

| Capability | Source status | Evidence and qualification |
|---|---|---|
| Student registration and login | Implemented in source | `UserEndpoints` and `UserService`; no independent runtime validation in this review. |
| Browse equipment and view details | Implemented in source | Student Browse and Equipment Details pages call the API. |
| Submit and monitor borrowing requests | Implemented in source | Student request endpoints and pages exist. |
| Admin request review, equipment, borrowing records, penalties, and feedback | Implemented in source, with limitations | Admin pages call corresponding endpoints; some fields are preview-only. |
| SSGStaff dashboard and authorized request/notification operations | Implemented in source | Staff dashboard exists and calls request, equipment, and notification endpoints. |
| Manual release and return workflows | Implemented in source | Shared release service and manual endpoint; return request and confirmation endpoints exist. |
| QR credential issuance, verification, and confirmation | Backend implemented; frontend incomplete | QR endpoints, DTOs, service, entity, configuration, and migration source exist; no QR frontend flow was found. |
| Production hosting and deployment | Not established | No deployment manifest or production deployment evidence was found. |
| Usability outcomes and stakeholder acceptance | Unverified | No usability results or acceptance evidence was found. |

The current API does not persist some interface fields, including release condition/accessories/notes, equipment condition/repair counts, and feedback administrator notes. The frontend README explicitly labels these limitations. They must not be presented as persisted features.

### 1.5 Target Users

| User role | Intended activities supported by source |
|---|---|
| Student | Register, sign in, browse equipment, submit and monitor borrowing requests, view notifications, and manage notification preferences. |
| Admin | Manage equipment; review requests; record manual release and return; manage penalties and feedback; create SSGStaff accounts. |
| SSGStaff | Access the staff dashboard and authorized request, handover, return, and notification operations. |

Role behavior is enforced in backend handlers, not merely by the frontend. Exact endpoint permissions vary by operation; for example, some feedback and penalty management routes are Admin-only, while borrowing request review and handover routes allow Admin and SSGStaff.

### 1.6 Project Limitations

- The QR handover workflow exists in backend source but has no Student/Staff scanning and confirmation workflow in the frontend.
- The frontend README’s preview-mode and role descriptions do not fully match the current source. Preview mode is enabled by a development flag; the current app also supports the SSGStaff portal.
- Several visible administrative fields are preview-only and are not persisted by the API.
- This review did not build, test, start, or connect to the application. End-to-end behavior is therefore unverified here.
- The project has no verified production deployment configuration in the inspected repository.
- Stakeholder-validated requirements, usability results, instructor SIA criteria, and acceptance evidence were not supplied.

### 1.7 Review of Claims in the Supplied Draft

| Draft statement or implication | Repository review | Documentation treatment |
|---|---|---|
| The system centralizes borrowing and management activities. | The code implements related workflows, but no operational study or stakeholder confirmation was found. | Presented as the project’s purpose, not as a measured outcome. |
| Student, Admin, and SSGStaff capabilities are available. | Source contains corresponding pages and role-checked endpoints, but this review did not run them. | Described as implemented in source, with runtime validation qualified. |
| QR handover is part of the system. | QR credential endpoints/services exist in backend; no QR UI, scan, or frontend API caller was found. | Explicitly labeled backend-only and incomplete end to end. |
| Administrative operations persist all fields shown. | The frontend README and page controls identify several preview-only fields. | Those fields are disclosed as not persisted. |
| Preview mode is enabled by default and API mode is Admin-only. | Current source requires the development preview flag and supports an SSGStaff portal. | Identified as outdated/inconsistent README content; current ignored environment values were not inspected. |
| The system is fully tested, accepted, or production-ready. | No complete test report, stakeholder acceptance record, or production deployment evidence was found. | No such completion claim is made. |

## 2. Requirements Analysis and SWOT Analysis

### 2.1 Requirements Analysis

The requirements below are derived from the routes, role checks, UI pages, models, and services in the repository. They should be compared with the instructor’s approved requirements and stakeholder needs before being treated as the final requirements baseline.

| ID | Derived functional requirement | Source status |
|---|---|---|
| FR-01 | Students can register and authenticate. | Implemented in source; runtime unverified. |
| FR-02 | Students can view non-archived equipment and its availability. | Implemented in source; runtime unverified. |
| FR-03 | Students can submit borrowing requests and view their own requests. | Implemented in source; runtime unverified. |
| FR-04 | Admin and SSGStaff can review requests; approval checks stock and rejection records a reason. | Implemented in source; runtime unverified. |
| FR-05 | Authorized staff can record a manual physical release. | Implemented in source; some displayed condition/accessory/note fields are not persisted. |
| FR-06 | Students can request return; authorized staff can confirm return and update inventory. | Implemented in source; runtime unverified. |
| FR-07 | Admin can manage equipment, penalties, and feedback review. | Implemented in source; some UI fields are preview-only. |
| FR-08 | Students and authorized staff can use notification operations; students can manage preferences. | Implemented in source; runtime unverified. |
| FR-09 | Admin/SSGStaff can issue or refresh QR credentials, verify them, and confirm QR release under request eligibility rules. | Backend implemented; frontend incomplete; runtime behavior is not established by this review. |

| ID | Derived non-functional requirement | Source status |
|---|---|---|
| NFR-01 | Protected operations require authentication and role authorization. | Source controls are present; security testing not performed here. |
| NFR-02 | Stored passwords are hashed rather than stored as submitted plaintext. | PasswordHasher usage is present in source. |
| NFR-03 | Concurrent changes should be detected for rowversion-protected entities. | RowVersion mappings and concurrency handling are present. |
| NFR-04 | QR tokens should be short-lived, stored as hashes, and consumed with release atomically. | Implemented in backend source; full runtime verification remains incomplete. |
| NFR-05 | The system should be deployable with secure environment-specific configuration. | Not verified; deployment configuration and production secrets/database setup are not present as repository evidence. |
| NFR-06 | The system should be usable by its target users. | Not measured; no usability study results were found. |

### 2.2 SWOT Analysis

This SWOT is a repository-based project assessment, not a market study or stakeholder survey.

| Strengths | Weaknesses |
|---|---|
| Separate Student, Admin, and Staff interface areas are represented in the frontend. | QR handover is not connected to any frontend workflow. |
| Backend role checks, password hashing, JWT validation, rowversion fields, and EF relationships are present. | No end-to-end validation was performed for this document; some UI fields are preview-only. |
| Request approval/release/return and inventory operations are modeled in backend source. | Frontend README has outdated or inconsistent preview-mode and role statements. |
| QR backend uses short-lived random credentials and stores a hash rather than the raw token. | No production deployment manifest, project-wide README, repository ERD, or screenshot set was found. |

| Opportunities | Threats and risks |
|---|---|
| Complete the QR user interface, test plan, diagrams, setup guide, and a reproducible demo environment. | Handling Student identity and borrowing records creates privacy and access-control responsibilities. |
| Conduct stakeholder interviews and usability sessions, then use evidence to refine requirements. | Frontend bearer tokens are stored in `sessionStorage`, which is accessible to page JavaScript. |
| Establish a production deployment with managed secrets, database controls, HTTPS, and monitored backups. | Misconfigured production CORS, database configuration, or JWT signing key could prevent safe operation. |
| Confirm the instructor’s SIA checklist and align the report to it. | Unvalidated workflows or undocumented preview-only behavior could mislead users or evaluators. |

## 3. System Architecture and Business Process Diagrams

### 3.1 System Architecture

The frontend calls the backend through a shared API helper. In development, Vite proxies `/api` requests to the configured local ASP.NET Core HTTPS URL. The backend uses Minimal API endpoint groups, EF Core, and the SQL Server provider. A production frontend base URL or reverse proxy has not been established in repository deployment files.

```mermaid
flowchart LR
    S[Student browser UI]
    A[Admin browser UI]
    T[SSGStaff browser UI]
    F[React 19 frontend<br/>Vite]
    P[Vite development proxy<br/>/api]
    API[ASP.NET Core Minimal API<br/>.NET 8]
    AUTH[JWT authentication<br/>and role checks]
    SVC[Domain services<br/>User, QR, release, reminders]
    EF[Entity Framework Core]
    DB[(SQL Server)]
    QRUI[QR issue/scan UI<br/>not integrated]

    S --> F
    A --> F
    T --> F
    F --> P
    P --> API
    API --> AUTH
    API --> SVC
    SVC --> EF
    EF --> DB
    QRUI -. planned client integration .-> API
```

**Evidence:** [App.jsx](../Frontend/SSGGearHub/src/App.jsx), [api.js](../Frontend/SSGGearHub/src/api.js), [vite.config.js](../Frontend/SSGGearHub/vite.config.js), [Program.cs](../Backend/ssg-gearhub-api/Program.cs), [ApplicationDBContext.cs](../Backend/ssg-gearhub-api/Data/ApplicationDBContext.cs).

### 3.2 Borrowing and Return Process

```mermaid
flowchart TD
    S[Student browses equipment] --> Q[Submit borrowing request]
    Q --> P[Pending]
    P -->|Admin/SSGStaff approves| A{Enough available stock?}
    A -->|No| P
    A -->|Yes: decrement available stock| AP[Approved]
    P -->|Admin/SSGStaff rejects| RJ[Rejected with reason]
    AP --> MR[Manual release]
    AP --> QR[QR confirmation<br/>backend route only]
    MR --> B[Borrowed; handover recorded]
    QR --> B
    B --> RR[Student requests return]
    RR --> RQ[Return Requested]
    RQ -->|Admin/SSGStaff confirms return| RT[Returned; stock restored]
```

Source evidence: [BorrowingRequestEndpoints.cs](../Backend/ssg-gearhub-api/Endpoints/BorrowingRequestEndpoints.cs), [BorrowingRequestReleaseService.cs](../Backend/ssg-gearhub-api/Services/BorrowingRequestReleaseService.cs). Approval decreases `AvailableStock`; return confirmation increases it. Release itself does not perform a second stock decrement.

### 3.3 QR Handover Process

```mermaid
sequenceDiagram
    actor Student
    participant API as QR API
    participant DB as SQL Server
    actor Staff as Admin/SSGStaff

    Student->>API: Issue/refresh for own Approved request
    API->>DB: Serializable transaction; persist hash and 10-minute expiry
    DB-->>API: Save and commit succeed
    API-->>Student: Return raw token after commit
    Staff->>API: Verify token (read-only)
    API->>DB: Find hash; check expiry, status, handover, and use state
    API-->>Staff: Verification result
    Staff->>API: Confirm QR release (PATCH)
    API->>DB: ReadCommitted transaction; mark consumed and release request
    API->>DB: Commit
    API-->>Staff: Success only after commit
```

This diagram describes the backend source behavior. The corresponding QR pages, camera scanning, and student/staff interface integration are not present in the current frontend source.

## 4. Database Design and Security Measures

### 4.1 Database Overview and Evidence Scope

The SQL Server schema is represented by eight EF Core entity types and the migration/model-snapshot source. No separate repository ERD or standalone schema SQL file was found in the inspected project materials. The ERD and dictionary below are derived from the current entity definitions, `ApplicationDBContext`, the QR credential configuration, and migration snapshot. They describe intended source schema; they do not prove the live database currently has the same state. The team previously reported applying and checking the QR migration in SSMS, but that state was not independently queried for this document.

The dictionary uses SQL Server types and nullability from the current EF model/migration snapshot. “Default” means a database-side default constraint. C# property initializers are listed separately because they initialize application objects and do not, by themselves, create SQL Server defaults. `Required`/`Nullable` refers to the mapped column.

### 4.2 ERD and Relationships

```mermaid
erDiagram
    USERS ||--o{ BORROWING_REQUESTS : owns
    EQUIPMENT ||--o{ BORROWING_REQUESTS : requested_for
    USERS o|--o{ BORROWING_REQUESTS : released_by
    USERS o|--o{ BORROWING_REQUESTS : reviewed_by
    USERS o|--o{ BORROWING_REQUESTS : received_by
    BORROWING_REQUESTS ||--o| BORROWING_REQUEST_QR_CREDENTIALS : has_credential
    USERS ||--o{ PENALTIES : subject
    BORROWING_REQUESTS ||--o| PENALTIES : associated_request
    USERS o|--o{ PENALTIES : assessed_by
    USERS o|--o{ PENALTIES : resolved_by
    USERS ||--o{ FEEDBACKS : submits
    BORROWING_REQUESTS ||--o| FEEDBACKS : associated_request
    USERS o|--o{ FEEDBACKS : reviewed_by
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o| NOTIFICATION_PREFERENCES : configures
```

Each edge corresponds to a configured foreign key. Nullable actor foreign keys are optional on the dependent row. One-to-one relationships use unique foreign keys: QR credential `RequestId`, Feedback `RequestId`, and NotificationPreference `UserId`. Penalty `RequestId` is also unique, limiting the model to at most one penalty per request. Configured foreign keys use `DeleteBehavior.Restrict`. Indexes are inventoried below. This is a source-derived diagram, not live-database reverse engineering.

### 4.3 Data Dictionary

**PK** = primary key; **FK** = foreign key; **UQ** = unique index; **IX** = ordinary (non-unique) index. Unless specified, a property has no database default. SQL Server `rowversion` is a generated concurrency value, not a date/time value.

#### 4.3.1 `Users`

| Property | SQL Server type | Nullability | Key / index / relationship | Database default |
|---|---|---|---|---|
| `UserId` | `uniqueidentifier` | Required | PK | None |
| `Role` | `nvarchar(20)` | Required | — | None |
| `StudentId` | `nvarchar(20)` | Nullable | Filtered UQ where `[StudentId] IS NOT NULL` | None |
| `FullName` | `nvarchar(255)` | Required | — | None |
| `CourseSection` | `nvarchar(100)` | Nullable | — | None |
| `Email` | `nvarchar(255)` | Required | UQ | None |
| `PasswordHash` | `nvarchar(255)` | Required | — | None |
| `AccountStatus` | `nvarchar(20)` | Required | — | None |
| `CreatedAt` | `datetime2` | Required | — | None |
| `UpdatedAt` | `datetime2` | Required | — | None |

#### 4.3.2 `Equipment`

| Property | SQL Server type | Nullability | Key / index / relationship | Database default |
|---|---|---|---|---|
| `EquipmentId` | `nvarchar(50)` | Required | PK | None |
| `Name` | `nvarchar(250)` | Required | — | None |
| `Category` | `nvarchar(100)` | Required | — | None |
| `Owner` | `nvarchar(255)` | Nullable | — | None |
| `TotalStock` | `int` | Required | — | None |
| `AvailableStock` | `int` | Required | — | None |
| `Description` | `nvarchar(max)` | Nullable | — | None |
| `ImageUrl` | `nvarchar(max)` | Nullable | — | None |
| `CreatedAt` | `datetime2` | Required | — | None |
| `UpdatedAt` | `datetime2` | Required | — | None |
| `IsDeleted` | `bit` | Required | — | `false` SQL Server default constraint |
| `RowVersion` | `rowversion` | Required | SQL Server-generated concurrency value | Automatically generated; no fixed default |

#### 4.3.3 `BorrowingRequests`

| Property | SQL Server type | Nullability | Key / index / relationship | Database default |
|---|---|---|---|---|
| `RequestId` | `nvarchar(50)` | Required | PK | None |
| `UserId` | `uniqueidentifier` | Required | FK → `Users.UserId`; IX | None |
| `EquipmentId` | `nvarchar(50)` | Required | FK → `Equipment.EquipmentId`; IX | None |
| `Quantity` | `int` | Required | — | None |
| `IntendedBorrowingDate` | `date` | Required | — | None |
| `ExpectedReturnDate` | `date` | Required | — | None |
| `ActualReturnDate` | `date` | Nullable | — | None |
| `Purpose` | `nvarchar(max)` | Required | — | None |
| `Status` | `nvarchar(30)` | Required | — | None |
| `RejectionReason` | `nvarchar(max)` | Nullable | — | None |
| `AgreementAccepted` | `bit` | Required | — | None |
| `AgreementAcceptedAt` | `datetime2` | Nullable | — | None |
| `PhysicalHandoverRecorded` | `bit` | Required | — | None |
| `ReleasedByAdminId` | `uniqueidentifier` | Nullable | FK → `Users.UserId`; IX | None |
| `ReleasedAt` | `datetime2` | Nullable | — | None |
| `ReleaseMethod` | `nvarchar(max)` | Nullable | — | None |
| `ReviewedByAdminId` | `uniqueidentifier` | Nullable | FK → `Users.UserId`; IX | None |
| `ReviewedAt` | `datetime2` | Nullable | — | None |
| `AdminReturnConfirmed` | `bit` | Required | — | None |
| `ReturnRequestedAt` | `datetime2` | Nullable | — | None |
| `ReturnCondition` | `nvarchar(50)` | Nullable | — | None |
| `InspectionNotes` | `nvarchar(max)` | Nullable | — | None |
| `ReceivedByAdminId` | `uniqueidentifier` | Nullable | FK → `Users.UserId`; IX | None |
| `ReturnedAt` | `datetime2` | Nullable | — | None |
| `SubmittedAt` | `datetime2` | Required | — | None |
| `UpdatedAt` | `datetime2` | Required | — | None |
| `RowVersion` | `rowversion` | Required | SQL Server-generated concurrency value | Automatically generated; no fixed default |

#### 4.3.4 `BorrowingRequestQrCredentials`

| Property | SQL Server type | Nullability | Key / index / relationship | Database default |
|---|---|---|---|---|
| `CredentialId` | `uniqueidentifier` | Required | PK | None |
| `RequestId` | `nvarchar(50)` | Required | FK → `BorrowingRequests.RequestId`; UQ | None |
| `TokenHash` | `nvarchar(64)` | Required | UQ | None |
| `GeneratedAtUtc` | `datetime2` | Required | — | None |
| `ExpiresAtUtc` | `datetime2` | Required | — | None |
| `ConsumedAtUtc` | `datetime2` | Nullable | — | None |
| `InvalidatedAtUtc` | `datetime2` | Nullable | — | None |
| `RowVersion` | `rowversion` | Required | SQL Server-generated concurrency value | Automatically generated; no fixed default |

#### 4.3.5 `Penalties`

| Property | SQL Server type | Nullability | Key / index / relationship | Database default |
|---|---|---|---|---|
| `PenaltyId` | `uniqueidentifier` | Required | PK | None |
| `UserId` | `uniqueidentifier` | Required | FK → `Users.UserId`; IX | None |
| `RequestId` | `nvarchar(50)` | Required | FK → `BorrowingRequests.RequestId`; UQ | None |
| `Reason` | `nvarchar(max)` | Required | — | None |
| `Amount` | `decimal(10,2)` | Required | — | None |
| `Status` | `nvarchar(30)` | Required | — | None |
| `AssessedDate` | `date` | Required | — | None |
| `AssessedByAdminId` | `uniqueidentifier` | Nullable | FK → `Users.UserId`; IX | None |
| `ResolvedDate` | `date` | Nullable | — | None |
| `ResolvedByAdminId` | `uniqueidentifier` | Nullable | FK → `Users.UserId`; IX | None |

#### 4.3.6 `Feedbacks`

| Property | SQL Server type | Nullability | Key / index / relationship | Database default |
|---|---|---|---|---|
| `FeedbackId` | `uniqueidentifier` | Required | PK | None |
| `RequestId` | `nvarchar(50)` | Required | FK → `BorrowingRequests.RequestId`; UQ | None |
| `UserId` | `uniqueidentifier` | Required | FK → `Users.UserId`; IX | None |
| `BorrowingExperienceRating` | `int` | Required | — | None |
| `EquipmentRating` | `int` | Required | — | None |
| `Comments` | `nvarchar(max)` | Nullable | — | None |
| `Status` | `nvarchar(20)` | Required | — | None |
| `ReviewedByAdminId` | `uniqueidentifier` | Nullable | FK → `Users.UserId`; IX | None |
| `ReviewedAt` | `datetime2` | Nullable | — | None |
| `CreatedAt` | `datetime2` | Required | — | None |

#### 4.3.7 `Notifications`

| Property | SQL Server type | Nullability | Key / index / relationship | Database default |
|---|---|---|---|---|
| `NotificationId` | `uniqueidentifier` | Required | PK | None |
| `UserId` | `uniqueidentifier` | Required | FK → `Users.UserId`; IX | None |
| `NotificationType` | `nvarchar(50)` | Required | — | None |
| `Title` | `nvarchar(255)` | Required | — | None |
| `Message` | `nvarchar(max)` | Required | — | None |
| `IsRead` | `bit` | Required | — | None |
| `CreatedAt` | `datetime2` | Required | — | None |

#### 4.3.8 `NotificationPreferences`

| Property | SQL Server type | Nullability | Key / index / relationship | Database default |
|---|---|---|---|---|
| `PreferenceId` | `uniqueidentifier` | Required | PK | None |
| `UserId` | `uniqueidentifier` | Required | FK → `Users.UserId`; UQ | None |
| `NotifyRequests` | `bit` | Required | — | None |
| `NotifyReminders` | `bit` | Required | — | None |
| `NotifyPenalties` | `bit` | Required | — | None |

### 4.4 Index and Constraint Inventory

| Table | Index or constraint | Definition |
|---|---|---|
| `Users` | PK | `UserId` |
| `Users` | UQ | `Email` |
| `Users` | Filtered UQ | `StudentId` where `[StudentId] IS NOT NULL` |
| `BorrowingRequests` | PK | `RequestId` |
| `BorrowingRequests` | IX | `UserId`, `EquipmentId`, `ReleasedByAdminId`, `ReviewedByAdminId`, `ReceivedByAdminId` |
| `BorrowingRequestQrCredentials` | PK | `CredentialId` |
| `BorrowingRequestQrCredentials` | UQ | `RequestId`, `TokenHash` |
| `Penalties` | PK | `PenaltyId` |
| `Penalties` | UQ | `RequestId` |
| `Penalties` | IX | `UserId`, `AssessedByAdminId`, `ResolvedByAdminId` |
| `Feedbacks` | PK | `FeedbackId` |
| `Feedbacks` | UQ | `RequestId` |
| `Feedbacks` | IX | `UserId`, `ReviewedByAdminId` |
| `Notifications` | PK | `NotificationId` |
| `Notifications` | IX | `UserId` |
| `NotificationPreferences` | PK | `PreferenceId` |
| `NotificationPreferences` | UQ | `UserId` |
| `Equipment` | PK | `EquipmentId` |

No additional database check constraints are asserted. Model validation attributes such as rating and quantity ranges are not evidence of SQL Server `CHECK` constraints.

### 4.5 Defaults, Initializers, and RowVersion

The migration source defines a SQL Server default of `false` for `Equipment.IsDeleted`. Other listed scalar properties have no database default in the current schema source.

C# initializers initialize application objects; they do not, by themselves, create database defaults. The inspected models initialize strings to `string.Empty` in several entities; initialize `Equipment.IsDeleted`, `BorrowingRequest.AgreementAccepted`, `BorrowingRequest.PhysicalHandoverRecorded`, and `Notification.IsRead` to `false`; initialize the three notification preference flags to `true`; and initialize rowversion byte arrays to `Array.Empty<byte>()`. These differ from SQL `DEFAULT` constraints. The borrowing-request booleans, notification read flag, and preference flags have no database default in the migration/model snapshot.

The rowversion migration scaffold may contain an empty-byte-array value as migration metadata when adding a rowversion column to existing rows. SQL Server does not store that as a user-selected default: `rowversion` is generated and advanced automatically by SQL Server as rows are inserted or updated. The model maps these properties as required concurrency tokens. Runtime values and live-schema behavior were not checked for this document.

### 4.6 Migration and Schema Status

The repository contains the initial migration and subsequent migrations for equipment archive state, notification Unicode, penalty uniqueness, legacy text-column types, rowversion concurrency, and QR handover credentials. The QR migration source adds nullable `ReleaseMethod` without a backfill and creates the QR credential table, indexes, rowversion, and restrictive request relationship. See [Migrations](../Backend/ssg-gearhub-api/Migrations) and [ApplicationDbContextModelSnapshot.cs](../Backend/ssg-gearhub-api/Migrations/ApplicationDbContextModelSnapshot.cs).

The team previously reported applying and verifying the QR migration through SQL Server Management Studio. This document does not independently verify migration history, database identity, or current schema. The working tree contains uncommitted migration and snapshot changes; review and preserve them before packaging or submission.

### 4.7 Security Measures Implemented in Source

- **Authentication:** JWT bearer authentication validates signature, issuer, audience, expiration, and account-active status. The project's `Program.cs` requires a JWT signing key from configuration. No secret value is reproduced here.
- **Authorization:** Protected operations require authentication and apply role checks such as Student, Admin, and SSGStaff. Some management functions are Admin-only.
- **Password storage:** `UserService` uses ASP.NET Core Identity's `PasswordHasher<User>` to hash and verify passwords.
- **SQL parameterization:** Services and endpoint handlers construct database queries with EF Core LINQ expressions. EF Core translates values in these expression trees to parameterized SQL commands. No raw SQL execution in the audited service/endpoint query paths is asserted. This is source-level evidence; SQL command logging or runtime tracing was not performed.
- **QR credential protection:** The backend generates 32 random bytes, returns a Base64URL token, stores a SHA-256 hash, checks canonical token encoding, compares hashes in fixed time, clears temporary byte arrays, and sets a ten-minute expiry. The raw token is returned only after the issue transaction commits.
- **Replay and atomicity controls:** Verification is read-only. QR confirmation consumes the credential and records physical release within the same transaction. Request/credential rowversions detect concurrent changes; SQL Server deadlock error 1205 has a focused conflict response and safe rollback attempt.
- **Inventory integrity:** Approval checks and decrements available stock inside a transaction; return confirmation restores stock. Release does not decrement it again.
- **Configuration and transport:** HTTPS redirection is enabled. CORS currently names the local frontend development origin; production origins and hosting settings remain to be configured.

These are source controls, not a security certification. The frontend stores bearer tokens in `sessionStorage`, which remains readable by JavaScript executing on the page. A production security review should assess token storage, XSS protections, key rotation, account lifecycle, logging, backup/restore, and privacy/retention controls. Microsoft's JWT guidance describes validation and secure token handling considerations (Microsoft, n.d.-a).

## 5. UI/UX Design and Usability Testing

### 5.1 Implemented Interface Areas

The current frontend source includes a landing page; Student login, signup, home, equipment browsing/details, requests, notifications, profile, and notification preferences; an Admin login/dashboard and management pages; and a separate SSGStaff dashboard. It uses React components, page-level CSS, shared application styles, and a shared icon component. The application switches views using `App.jsx` state rather than a URL-based router.

The repository contains a logo and equipment illustrations. No Figma file reference, exported mockup, screen capture set, or usability study results were found in the inspected repository. The visual assets are not evidence of user acceptance or accessibility compliance.

### 5.2 API Integration Status

The shared API client calls `/api` routes, adds bearer authorization when a token is supplied, and parses response/error bodies. Vite has a development proxy to the local API. Student pages call equipment, request, notification, and preference endpoints. Admin and Staff pages call management endpoints.

No frontend call to the QR issue, verify, or confirmation routes was found. QR is therefore not an end-to-end UI feature yet. The frontend README also documents some preview-only fields; those should be shown as non-persistent in any demonstration.

### 5.3 Reported QR Runtime Checks

The project team previously reported these focused QR checks: malformed token verification returned HTTP 400; unauthenticated verification returned 401; Student verification and SSGStaff issuance returned 403; and SSGStaff verification of a valid fresh token returned 200. The team also reported a point-in-time database observation in which the request remained Approved, handover was not recorded, the credential was not consumed or invalidated, and the QR credential was active with a ten-minute validity period.

These are team-reported results from prior testing, not tests repeated or independently verified during this documentation review. The previous raw QR token is unavailable, so rejection of the old token after refresh has not been demonstrated. Physical QR confirmation has not been performed. Attach sanitized test evidence and date/operator details if these results are included in the submitted evidence package.

### 5.4 Usability Testing

No genuine participant observations, task completion results, timing data, satisfaction scores, or accessibility audit were found. No usability results are asserted in this report.

**Evidence to add after testing:** `[Insert approved usability protocol, participant count and recruitment description, anonymized task results, observed issues, and resulting changes. Do not insert invented or reconstructed measurements.]`

Suggested tasks for a future study include browsing and locating an item, submitting a request, checking its status, reviewing a request as staff, and recording a return. QR tasks should be included only after frontend integration and safe test data are available.

## 6. Emerging Technology Integration and Justification

### 6.1 QR-Based Handover Credential

The backend implements a short-lived QR handover credential workflow. Its token is generated from cryptographically random bytes, represented in canonical Base64URL form, stored as a SHA-256 hash, and limited to ten minutes. Staff verification reads without releasing equipment; final confirmation consumes the credential and records release in the same transaction. This can support a digitally verifiable handover process, but the source does not establish that it reduces processing time or errors.

The QR feature is not fully integrated: no QR image generation, camera scanning, or Student/Staff QR workflow was found in the frontend. The current implementation therefore supports the backend credential protocol, not a complete user-facing QR experience.

### 6.2 Other Emerging Technologies

No source evidence was found for AI/ML, IoT device integration, blockchain, or predictive analytics. These technologies are not claimed as project features. QR codes and JWT are used as implementation mechanisms; their presence alone should not be described as proof of an emerging-technology contribution without the instructor’s criteria.

### 6.3 Instructor SIA Checklist

The supplied documentation outline refers to an SIA checklist, but no definition, criteria, or checklist artifact was present in the repository or supplied draft. The acronym is not expanded here to avoid guessing.

**Required evidence:** `[Insert the instructor’s exact SIA checklist and a criterion-by-criterion response supported by the project. Mark non-applicable items with the instructor-approved rationale.]`

## 7. Ethics, Risk Assessment, and Digital Trust

### 7.1 Ethical and Privacy Considerations

The data model includes account and Student identity fields, and the application maintains borrowing, penalty, feedback, and notification records. Access should therefore be limited to the role and purpose required for each workflow. The source implements role checks and active-account validation, but this audit found no project privacy notice, data-retention schedule, consent process, or documented user-data request procedure. No legal-compliance conclusion is made.

Project demonstrations and usability sessions should use synthetic accounts and records. Real Student identifiers, names, contact details, credentials, or tokens should not appear in screenshots, reports, logs, or shared test artifacts.

### 7.2 Risk Register

| Risk | Source/evidence | Current control or limitation | Recommended treatment |
|---|---|---|---|
| Unauthorized access to Student or borrowing records | User and request entities contain identity and activity data. | JWT validation and backend role checks exist. | Review each route’s role and ownership checks; test access control with synthetic accounts. |
| Browser token exposure if page script is compromised | Frontend stores bearer tokens in `sessionStorage` (`App.jsx`). | Session-scoped storage and API bearer headers are implemented. | Review XSS protections and consider a backend-for-frontend/secure-cookie design for production. |
| QR replay or leaked QR token | QR issue/verify/confirm service and endpoints. | Hashed storage, expiry, fixed-time comparison, one-use consumption, and atomic release are in source. QR UI and full lifecycle testing remain incomplete. | Integrate the UI; test refresh, expiry, replay, concurrency, and failure behavior with isolated test data. |
| Concurrent inventory or request updates | Rowversion fields and transaction logic. | Concurrency checks and transaction handling exist. | Exercise race conditions in an isolated database and retain test results. |
| Production misconfiguration | Local launch profile, local Vite proxy, local-only CORS origin; JWT secret is required from configuration. | Development configuration exists. | Set managed production secrets, API origin, CORS, TLS, database access, logging, backups, and recovery procedures. |
| Misleading project claims | Frontend README has preview-mode/role inconsistencies; preview-only fields are present. | Current report identifies known limitations. | Correct README and demo labels; distinguish simulated behavior from persisted behavior. |
| Unclear data retention and account lifecycle | No retention or deletion policy found in inspected source/docs. | Not verified. | Agree retention, account deactivation, access review, and incident response with project stakeholders. |

### 7.3 Digital Trust

The system’s trustworthiness depends on accurate status and stock records, understandable role boundaries, secure handling of authentication and QR credentials, and clear communication about what is persisted. The source includes concurrency and access controls, but trust claims should remain limited until independent tests, deployment review, and stakeholder acceptance are documented.

## 8. References and Appendices

### 8.1 References

Microsoft. (n.d.-a). *Configure JWT bearer authentication in ASP.NET Core*. Microsoft Learn. https://learn.microsoft.com/en-us/aspnet/core/security/authentication/configure-jwt-bearer-authentication?view=aspnetcore-8.0

Microsoft. (n.d.-b). *Migrations overview (EF Core)*. Microsoft Learn. https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/?tabs=dotnet-core-cli

React. (n.d.). *Quick start*. https://react.dev/learn

Vite. (n.d.). *Getting started*. https://vite.dev/guide/

> Add only stakeholder, policy, and academic sources actually consulted by the team. Verify the final APA 7 metadata and ensure every in-text citation has a matching reference. The references above support framework descriptions; they do not establish project functionality.

### 8.2 Appendix A: Source Evidence Map

| Topic | Primary repository evidence |
|---|---|
| Frontend navigation/session/API client | `Frontend/SSGGearHub/src/App.jsx`; `src/api.js`; `src/services/authApi.js` |
| Student workflows | `Frontend/SSGGearHub/src/pages/student/` |
| Admin and Staff workflows | `Frontend/SSGGearHub/src/pages/admin/`; `src/pages/staff/StaffDashboard.jsx` |
| Authentication and middleware | `Backend/ssg-gearhub-api/Program.cs`; `Services/Users/UserService.cs`; `Endpoints/UserEndpoints.cs` |
| Borrowing, approval, release, and return | `Endpoints/BorrowingRequestEndpoints.cs`; `Services/BorrowingRequestReleaseService.cs` |
| QR handover | `Endpoints/BorrowingRequestQrEndpoints.cs`; `Services/BorrowingRequestQrService.cs`; QR DTOs, model, configuration, and migration |
| Database entities and relationships | `Models/`; `Data/ApplicationDBContext.cs`; `Data/Configurations/` |
| Existing migration sequence | `Backend/ssg-gearhub-api/Migrations/` |
| Preview-mode and persistence limitations | `Frontend/SSGGearHub/README.md`; relevant Admin page source |
| Concurrency harness | `Backend/ConcurrencyTestTools/GearHubConcurrencyRunner/README.md` and runner source; scoped to its documented isolated test database |

### 8.3 Appendix B: Materials to Attach Before Submission

- `[Instructor-approved requirements and SIA checklist]`
- `[Stakeholder interview/approval evidence, if required]`
- `[Verified ERD export based on the intended database schema]`
- `[System architecture and business-process diagram exports, if required]`
- `[Current application screenshots using synthetic data]`
- `[Test plan and actual test results, including QR lifecycle and role tests]`
- `[Usability protocol and genuine results, if required]`
- `[Deployment evidence or clearly scoped local demonstration instructions]`
- `[APA 7 references for all external sources actually used]`

