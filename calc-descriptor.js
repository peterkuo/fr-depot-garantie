'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "fr-depot-garantie",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "FR",
    "jurisdiction": "France (Service-Public.fr / Légifrance)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Loi n° 89-462 du 6 juillet 1989 — Article 22 (Service-Public.fr / Légifrance)",
    "officialUrl": "https://www.service-public.fr/particuliers/vosdroits/F31269",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Paris",
    "sources": [
      "Service-Public.fr (F31269) — Dépôt de garantie dans un bail d'habitation : plafond légal 1 mois hors charges (vide), 2 mois hors charges (meublé), 0 € interdit (bail mobilité); délai de restitution 1 mois (état des lieux conforme) ou 2 mois (non conforme); majoration légale 10 % du loyer mensuel HC par mois de retard commencé.",
      "Légifrance — Loi n° 89-462 du 6 juillet 1989, Article 22 : plafond du dépôt de garantie, provision copropriété plafonnée à 20 % jusqu'à l'arrêté annuel des comptes, et majoration de 10 % du loyer mensuel en principal par période mensuelle commencée en retard."
    ],
    "exclusions": [
      "The 10% monthly late penalty does not apply if the tenant failed to provide a forwarding address to the landlord (Art. 22 al. 7).",
      "Does not adjudicate disputed repair deductions (retenues pour dégradations) or commercial / seasonal leases outside Loi n° 89-462."
    ],
    "assumptions": [
      "All EUR amounts are computed in exact integer cents (1 EUR = 100 cents) and rounded half-up (HALF_UP) to 2 decimal places.",
      "Late penalty assumes the tenant communicated their new address upon key handover and no valid exception applies."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "fr-depot-garantie-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "fr2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "leaseType",
      "type": "enum",
      "options": [
        "vide",
        "meuble",
        "bail_mobilite"
      ],
      "default": "vide",
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyRentHorsChargesEur",
      "type": "money",
      "min": "1",
      "max": "10000000",
      "default": "1000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "depositPaidEur",
      "type": "money",
      "min": "0",
      "max": "20000000",
      "default": "1000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "exitInventoryConforming",
      "type": "boolean",
      "default": "true",
      "privacy": "private",
      "required": true
    },
    {
      "id": "lateMonthsCommenced",
      "type": "integer",
      "min": "0",
      "max": "120",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "fr2026": {
      "zero": "0",
      "hundred": "100",
      "penaltyRatePct": "10",
      "coproHoldbackPct": "20",
      "deadlineConformingMonths": "1",
      "deadlineNonConformingMonths": "2",
      "validLeaseTable": {
        "vide": "1",
        "meuble": "1",
        "bail_mobilite": "1"
      },
      "depositCapMonthsTable": {
        "vide": "1",
        "meuble": "2",
        "bail_mobilite": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "leaseValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validLeaseTable",
        "$in.leaseType"
      ]
    },
    {
      "id": "guardLease",
      "op": "round.clamp",
      "args": [
        "$n.leaseValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "leaseType"
    },
    {
      "id": "guardRent",
      "op": "round.clamp",
      "args": [
        "$in.monthlyRentHorsChargesEur"
      ],
      "hardMin": "1",
      "hardMax": "10000000",
      "errorField": "monthlyRentHorsChargesEur"
    },
    {
      "id": "guardDeposit",
      "op": "round.clamp",
      "args": [
        "$in.depositPaidEur"
      ],
      "hardMin": "0",
      "hardMax": "20000000",
      "errorField": "depositPaidEur"
    },
    {
      "id": "guardLateMonths",
      "op": "round.clamp",
      "args": [
        "$in.lateMonthsCommenced"
      ],
      "hardMin": "0",
      "hardMax": "120",
      "errorField": "lateMonthsCommenced"
    },
    {
      "id": "depositMonthsMultiplier",
      "op": "lookup.exact",
      "args": [
        "$p.depositCapMonthsTable",
        "$in.leaseType"
      ],
      "requires": [
        "$n.guardLease"
      ]
    },
    {
      "id": "maxDepositEur",
      "op": "math.mul",
      "args": [
        "$n.guardRent",
        "$n.depositMonthsMultiplier"
      ]
    },
    {
      "id": "depositExcessDiff",
      "op": "math.sub",
      "args": [
        "$n.guardDeposit",
        "$n.maxDepositEur"
      ]
    },
    {
      "id": "depositExcessEur",
      "op": "math.max",
      "args": [
        "$n.depositExcessDiff",
        "$p.zero"
      ]
    },
    {
      "id": "isCapBreached",
      "op": "logic.gt",
      "args": [
        "$n.guardDeposit",
        "$n.maxDepositEur"
      ]
    },
    {
      "id": "returnDeadlineMonthsRaw",
      "op": "logic.if",
      "args": [
        "$in.exitInventoryConforming",
        "$p.deadlineConformingMonths",
        "$p.deadlineNonConformingMonths"
      ]
    },
    {
      "id": "returnDeadlineMonths",
      "op": "math.add",
      "args": [
        "$n.returnDeadlineMonthsRaw",
        "$p.zero"
      ]
    },
    {
      "id": "monthlyPenaltyEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.guardRent",
        "$p.penaltyRatePct",
        "$p.hundred",
        "HALF_UP"
      ]
    },
    {
      "id": "rentTimesLateMonths",
      "op": "math.mul",
      "args": [
        "$n.guardRent",
        "$n.guardLateMonths"
      ]
    },
    {
      "id": "latePenaltyEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.rentTimesLateMonths",
        "$p.penaltyRatePct",
        "$p.hundred",
        "HALF_UP"
      ]
    },
    {
      "id": "totalClaimableEur",
      "op": "math.add",
      "args": [
        "$n.guardDeposit",
        "$n.latePenaltyEur"
      ]
    },
    {
      "id": "coproMaxHoldbackEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.guardDeposit",
        "$p.coproHoldbackPct",
        "$p.hundred",
        "HALF_UP"
      ]
    }
  ],
  "outputs": [
    {
      "id": "maxDepositEur",
      "ref": "$n.maxDepositEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "returnDeadlineMonths",
      "ref": "$n.returnDeadlineMonths",
      "type": "integer",
      "primary": false
    },
    {
      "id": "latePenaltyEur",
      "ref": "$n.latePenaltyEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyPenaltyEur",
      "ref": "$n.monthlyPenaltyEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "depositExcessEur",
      "ref": "$n.depositExcessEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "isCapBreached",
      "ref": "$n.isCapBreached",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "totalClaimableEur",
      "ref": "$n.totalClaimableEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "coproMaxHoldbackEur",
      "ref": "$n.coproMaxHoldbackEur",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
