# Calendar validation / Validación del calendario
Rule VALID. Check month 01 through 12, day 01 through the last day of that month, and year 0001 through 9999 using the proleptic Gregorian calendar. A leap year is divisible by 4, except century years must be divisible by 400. Avoid date libraries that roll invalid days forward.
Example: 29/02/1900 fails. 29/02/2000 succeeds under DMY.
Año bisiesto: si termina en 00, debe ser divisible entre 400. El 31 de abril es inválido. No lo conviertas en 1 de mayo.
