# Date-only grammar / Formatos admitidos
Rule FORMAT. Accept exactly YYYY-MM-DD or two digits, slash, two digits, slash, four digits. Use ASCII digits. No trimming, two-digit years, time suffixes or spreadsheet serials. A valid ISO calendar date bypasses slash order. Emit YYYY-MM-DD with no timezone conversion. This is a narrow import policy, not a universal parser.
Example: 2026-12-01 remains unchanged. Reject 1/2/26.
Acepta fechas completas sin horas ni espacios adicionales. Conserva las fechas ISO válidas. Separa las marcas de tiempo para otro proceso y nunca añadas una zona horaria.
