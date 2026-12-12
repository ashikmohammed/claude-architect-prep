# Architecture (sample)

- src/api/: one file per route. Routes call src/auth for the current user.
- src/auth/: sessions today; Scenario 2 case A migrates it to JWT.
- Money is integer cents everywhere.
