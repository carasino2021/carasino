# Declared order / Orden declarado
Rule ORDER. Accept DMY for DD/MM/YYYY and MDY for MM/DD/YYYY. A supplied order binds every slash date in the column. If a cell violates that contract, reject the cell instead of silently swapping day and month. Without a contract, a single valid interpretation can be used under this two-format policy.
Example: 13/08/2026 under MDY is invalid. With no contract it yields 2026-08-13.
Un orden declarado se respeta en todas las filas. Si el mes queda fuera de rango, rechaza el valor. Evita invertir día y mes para corregirlo automáticamente.
