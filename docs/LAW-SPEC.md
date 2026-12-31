# LAW-SPEC: France Residential Security Deposit Caps & 10% Late Penalty (Loi du 6 juillet 1989) (`fr-depot-garantie`)

## 1. Metadata & Effective Window
- **App Slug**: `fr-depot-garantie`
- **Jurisdiction**: France (FR — Service-Public.fr / Légifrance)
- **Statute / Scheme**: Loi n° 89-462 du 6 juillet 1989 Art. 22 — Max Deposit 1 Month (Unfurnished / Vide), 2 Months (Furnished / Meublé), €0 (Bail Mobilité); Return Deadline 1 Month (Conforming Exit Inventory) or 2 Months (Damages); Statutory Late Return Penalty 10% of Monthly Rent (Hors Charges) per Commenced Late Month
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); exact integer cents (`1 EUR = 100 cents`), rounded half-up to 2 decimal places (`HALF_UP`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Service-Public.fr (Direction de l'information légale et administrative) | Dépôt de garantie dans un bail d'habitation (1 mois vide / 2 mois meublé / 0 € bail mobilité; restitution 1 ou 2 mois; pénalité 10 % du loyer HC par mois entamé) | https://www.service-public.fr/particuliers/vosdroits/F31269 |
| S2 | Légifrance | Loi n° 89-462 du 6 juillet 1989 — Article 22 (Dépôt de garantie, provision 20 % copropriété & majoration 10 %) | https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000031009745 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `leaseType` | enum | `vide` \| `meuble` \| `bail_mobilite` | `vide` | `vide`: max 1m HC; `meuble`: max 2m HC; `bail_mobilite`: `€0`. |
| `monthlyRentHorsChargesEur` | money (EUR) | `0.01` .. `100000.00` (`> 0`) | `1000.00` | Monthly base rent excluding utilities/charges (*loyer hors charges*). |
| `depositPaidEur` | money (EUR) | `0.00` .. `200000.00` (`>= 0`) | `1000.00` | Actual security deposit paid (used for cap-breach detection, 20% copropriété holdback ceiling, and total claimable amount; does not alter `maxDepositEur`, `returnDeadlineMonths`, or `latePenaltyEur`). |
| `exitInventoryConforming` | boolean | `true` \| `false` | `true` | `true` -> `1 month` return deadline; `false` -> `2 months` return deadline. |
| `lateMonthsCommenced` | integer | `0` .. `120` (`>= 0`) | `0` | Number of commenced months (*mois entamés*) past the statutory deadline. |

### 3.2 Core Statutory Constants (Loi du 6 juillet 1989 Art. 22, S1, S2)
1. **Max Security Deposit**: `1 × rentHC` (vide), `2 × rentHC` (meublé), `0` (bail mobilité).
2. **Return Deadline**: **`1 month`** (conforming exit *état des lieux*) or **`2 months`** (non-conforming / deductions).
3. **Late Return Penalty**: **`10%`** of `monthlyRentHorsChargesEur` per commenced late month (provided tenant supplied new address).
4. **Copropriété Provisional Holdback Cap (Art. 22 al. 5)**: up to **`20%`** of the security deposit pending annual condominium accounts.

### 3.3 Exact Calculation Algorithm
```text
maxDepositEur = (leaseType == 'bail_mobilite') ? 0 : round2(monthlyRentHorsChargesEur * ((leaseType == 'meuble') ? 2 : 1))
depositExcessEur = max(0, depositPaidEur - maxDepositEur)
isCapBreached = (depositPaidEur > maxDepositEur)
returnDeadlineMonths = exitInventoryConforming ? 1 : 2
monthlyPenaltyEur = round2(monthlyRentHorsChargesEur * 0.10)
latePenaltyEur = round2(monthlyRentHorsChargesEur * 0.10 * lateMonthsCommenced)
totalClaimableEur = depositPaidEur + latePenaltyEur
coproMaxHoldbackEur = round2(depositPaidEur * 0.20)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Unfurnished / vide €1,000 HC -> max deposit €1,000.00; conforming exit -> 1 month deadline)**: `leaseType=vide, monthlyRentHorsChargesEur=1000, exitInventoryConforming=true -> maxDepositEur=1000, returnDeadlineMonths=1` (S1).
2. **Case 2 (Furnished / meublé €1,200 HC -> max deposit €2,400.00; non-conforming exit -> 2 months deadline)**: `leaseType=meuble, monthlyRentHorsChargesEur=1200, exitInventoryConforming=false -> maxDepositEur=2400, returnDeadlineMonths=2` (S1).
3. **Case 3 (Bail mobilité €1,000 HC -> €0.00 deposit permitted)**: `leaseType=bail_mobilite, monthlyRentHorsChargesEur=1000 -> maxDepositEur=0` (S1).
4. **Case 4 (Late return penalty: €1,000 HC rent, 3 commenced late months -> 3 × 10% × €1,000 = €300.00 penalty)**: `monthlyRentHorsChargesEur=1000, lateMonthsCommenced=3 -> latePenaltyEur=300` (S1, S2).
5. **Case 5 (On-time return -> 0 late months -> €0.00 penalty)**: `monthlyRentHorsChargesEur=1500, lateMonthsCommenced=0 -> latePenaltyEur=0` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified France Loi du 6 juillet 1989 Art. 22 deposit caps (1m vide, 2m meublé, 0 bail mobilité), 1m/2m return deadlines, and 10%/mo late penalty across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B5 FR | `implementation-bug` | MISMATCH (HIGH): app.js matches 1m/2m deadlines and 10% late penalty (Cases 4-5), but omits leaseType selection and statutory deposit caps (Cases 1-3 fail). | S1, S2 |
| 2026-12-31 | T1-URGENT #22 v1.2 Upgrade | `verified-enacted-in-force` | Upgraded to calculator-kit v1.2 single-source-of-truth descriptor implementing leaseType (vide/meuble/bail_mobilite), statutory deposit caps, cap-breach check, 1m/2m return deadlines, 10%/mo late penalty, and 20% copropriété holdback ceiling across 34 independent Oracles; promoted to R0-VERIFIED. | S1, S2 |
