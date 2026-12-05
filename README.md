# Load Line

Load Line is a local desk for a caregiver. Each day stores a load score from 1 to 10 and a task count. The `LOAD_WEEK` job files that week's average to one decimal and the total number of tasks. When the average is 8 or higher, the file also includes: Share this week with someone you trust or a clinician.

Load Line is not therapy and not a diagnosis.

The database is SQLite at `prisma/dev.db`. Sessions are HS256 JWTs in an httpOnly cookie. Roles are ADMIN, STAFF, and USER. Staff cannot edit roles or delete users; those checks live in the server actions. `weekEnabled` controls whether `LOAD_WEEK` may write or remove a week file. Run the queue with the admin button or with `npm run jobs`.

## Setup

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Production build:

```bash
npm run build
npm start
```

Copy `.env.example` to `.env` if you need a fresh secret. The seed accounts are:

- admin@loadline.test / Admin12345!
- staff@loadline.test / Staff12345!
- user@loadline.test / User12345!

The seeded week is seven days for Nora Keene. The scores 9, 8, 10, 7, 8, 9, and 8 average 8.4. The task counts 12, 9, 14, 8, 10, 11, and 6 total 70. The share sentence is in the week file.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
