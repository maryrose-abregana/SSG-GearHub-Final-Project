# SSG GearHub – Backend Audit Report

**Project:** SSG GearHub
**Backend:** ASP.NET Core Minimal API (.NET 8)
**Database:** SQL Server – SSGGearHubDb
**Audit date:** December 6, 2026
**Audit focus:** Backend authorization, workflow, and database integrity

---

## 1. Executive Summary

The backend build completed successfully, Swagger documentation was accessible, and the archive-return workflow was successfully tested using dedicated audit equipment.

The archive-return correction allows SSG Staff to confirm an equipment return even when the equipment has already been archived. The equipment remains archived, while its available stock is correctly restored.

A database unique index was also successfully implemented and verified on Penalties.RequestId to enforce the one-penalty-per-borrowing-request business rule.

## 2. Build and API Verification

| Test | Result |
|---|---|
| .NET 8 backend build | PASS |
| Swagger UI accessible | PASS |
| Swagger JSON accessible | PASS |
| API title | ssg-gearhub-api |
| Swagger version | 1.0 |

## 3. Archive-Return Workflow Correction

### Issue identified

The ConfirmReturn endpoint previously searched for equipment using both its EquipmentId and `!IsDeleted`.

This prevented staff from confirming a return if an administrator archived the equipment while a borrowing request was awaiting return confirmation.

### Correction implemented

The ConfirmReturn equipment lookup now searches by EquipmentId without excluding archived equipment.

The restrictions on archived equipment remain in place for:
- Creating new borrowing requests.
- Approving borrowing requests.

This allows existing borrowing transactions to finish without making archived equipment available for new borrowing.

### Functional test scenario

Dedicated test equipment:

| Field | Value |
|---|---|
| EquipmentId | AUDIT-ARCHIVE-RETURN-001 |
| Name | Archive Return Workflow Test |
| Category | Testing |
| TotalStock | 1 |
| Initial AvailableStock | 1 |

Test borrowing request:

| Field | Value |
|---|---|
| RequestId | b1d10c54-9a26-4f3c-bf65-a51988cd3e03 |
| Quantity | 1 |
| Intended borrowing date | 2026-12-07 |
| Expected return date | 2026-12-08 |

### Test execution and results

| Step | Action | Result |
|---|---|---|
| 1 | Admin created dedicated equipment | PASS |
| 2 | Student submitted borrowing request | PASS |
| 3 | SSG Staff approved request | PASS |
| 4 | SSG Staff released equipment | PASS |
| 5 | Student requested return | PASS |
| 6 | Admin archived equipment | PASS |
| 7 | SSG Staff confirmed return after archival | PASS |
| 8 | SQL Server stock and status verification | PASS |

### Final database verification

Equipment record:

| Column | Verified value |
|---|---|
| TotalStock | 1 |
| AvailableStock | 1 |
| IsDeleted | 1 |

Borrowing request:

| Column | Verified value |
|---|---|
| Status | Returned |
| AdminReturnConfirmed | 1 |

The API response also confirmed:
- `returnCondition`: Good
- `physicalHandoverRecorded`: True
- `receivedByAdminId`: populated
- `returnedAt`: populated

**Conclusion:** The archive-return workflow passed functional testing and database verification. Archived equipment can complete an outstanding return without being reactivated.

## 4. Other Audit Findings

The following observations were identified during the broader backend and database review.

### 4.1 Penalty uniqueness

The business rule is one penalty record per borrowing request, including after the penalty has been resolved.

**Correction implemented:**
- Added a unique index on `Penalties.RequestId` in Entity Framework Core configuration.
- Generated migration `20261205165200_AddUniquePenaltyRequestId`.
- Successfully applied the migration to SQL Server.
- Verified the actual database index using SQL Server system catalog queries.

**Verification result:**

| Property | Verified value |
|---|---|
| Index name | IX_Penalties_RequestId |
| Column | RequestId |
| IsUnique | 1 |
| Result | PASS |

The database now enforces the one-penalty-per-request rule, including protection against concurrent duplicate insertions.

### 4.2 Deprecated SQL Server data types

The following columns previously used the deprecated SQL Server `text` data type:
- `Penalties.Reason`
- `Feedbacks.Comments`

**Correction implemented:**
- Changed `Penalties.Reason` to `nvarchar(max)`, NOT NULL.
- Changed `Feedbacks.Comments` to `nvarchar(max)`, NULLABLE.
- Generated and applied migration `20261205170037_ChangeLegacyTextColumnsToNvarcharMax`.
- Verified the resulting SQL Server column types and nullability directly.
- Successfully rebuilt the .NET 8 backend after the changes.

**Verification result: PASS**

Existing records were preserved. No unrelated columns were modified by this migration.

### 4.3 CAM-001 Stock Discrepancy — Unresolved

The archived equipment record `CAM-001` has a `TotalStock` of 6 and an `AvailableStock` of 5, resulting in a one-unit discrepancy.

The investigation found:
- No borrowing request records associated with CAM-001.
- No separate inventory or stock movement history table.
- No SQL Server triggers attached to the Equipment table.
- Backend stock adjustments occur through equipment updates, borrowing approvals, and return confirmations.

The available database records do not establish the cause or timing of the discrepancy. Therefore, the original stock value was preserved, and no manual correction was performed.

**Recommendation:** Retain this finding as an unresolved historical data discrepancy. Consider implementing stock movement auditing in a future enhancement to track every inventory adjustment.

### 4.4 Return concurrency

The archive-return functional test passed for a normal single confirmation.

**Recommendation:** Consider a separate concurrency and transaction-integrity test to ensure simultaneous return confirmations cannot restore stock more than once.

## 5. Audit Scope Already Verified

Previous audit tests also covered:
- Role-based access to borrowing requests.
- Equipment access and Admin-only equipment management.
- Penalty endpoint authorization.
- Feedback endpoint authorization.
- Notification ownership and read status.
- Student-only notification preferences.
- User registration and login validation.
- Admin-only SSG Staff account creation.
- JWT account-status validation.
- Database foreign keys, unique indexes, and stock bounds.

These results are documented from the audit test session; they should not be interpreted as proof that every possible business scenario has been tested.

## 6. Database and Data Safety

- The archive-return correction did not require a database migration.
- Migration `20261205165200_AddUniquePenaltyRequestId` was successfully applied for penalty uniqueness enforcement.
- The dedicated audit equipment remains archived.
- The dedicated test borrowing request remains in Returned status.
- Existing borrowing records used for unrelated testing were not modified during the archive-return workflow.
- No unexplained historical stock discrepancy was automatically corrected.
- No duplicate penalty RequestId values existed before the unique index was applied.

## 7. Final Assessment

The archive-return correction is implemented, builds successfully, and passes the dedicated end-to-end functional test.

The penalty uniqueness improvement is also implemented, migrated, and verified directly in SQL Server.

Remaining recommendations include deprecated column type cleanup, investigation of the CAM-001 stock discrepancy, and concurrency testing.

---

**Report status:** Archive-return workflow and penalty uniqueness enforcement verified. Remaining audit recommendations are documented for future review.
