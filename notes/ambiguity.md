# Ambiguous dates in a CSV import / Fechas ambiguas en archivos CSV
Rule ASK. Without a column contract, test both DD/MM/YYYY and MM/DD/YYYY. If both dates exist and differ, quarantine the cell. Never guess the order from interface language or another row. Keep the original string and show both ISO candidates. Ask the source owner which order applies to the column. If equal, keep the single candidate.
Example: 04/05/2026 can mean 2026-05-04 or 2026-04-05.
Pregunta: ¿El 04/05/2026 significa 4 de mayo o 5 de abril? Confirma el orden de la columna antes de importar. Si hay dos fechas distintas posibles, conserva el texto original y separa esa celda para revisión.
