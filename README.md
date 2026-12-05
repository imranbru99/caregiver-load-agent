# Load Line

Load Line is a local desk for a caregiver. Each day stores a load score from 1 to 10 and a task count. The `LOAD_WEEK` job files that week's average to one decimal and the total number of tasks. When the average is 8 or higher, the file also includes: Share this week with someone you trust or a clinician.

Load Line is not therapy and not a diagnosis.

The database is SQLite at `prisma/dev.db`. Sessions are HS256 JWTs in an httpOnly cookie. Roles are ADMIN, STAFF, and USER. Staff cannot edit roles or delete users; those checks live in the server actions. `weekEnabled` controls whether `LOAD_WEEK` may write or remove a week file. Run the queue with the admin button or with `npm run jobs`.

Website: https://imrandev.bd

## Features

- **1–10 load score.** A whole number for how heavy the caregiving day felt to the person who logged it.
- **Task count.** A whole number from 0 to 60. The week file adds these into a total. It does not rank the tasks.
- **Shift.** Dawn, day, evening, night, or split, so a later reading can see when the work sat.
- **LOAD_WEEK.** Files the average to one decimal and the task total for Monday through Sunday.
- **Share sentence.** Filed only when the average is 8.0 or higher. The wording is fixed.
- **weekEnabled.** When the flag is off, the job skips. It does not write or remove a week file.
- **Roles.** Admin, staff, and member. Staff cannot edit roles or delete users.
- **CSV.** A daily log and a week-file download. Your own rows, or every desk if your role allows it.
- **Notices.** An in-app note when a filed week changes. Nothing is emailed.
- **Journal.** Essays on the average, the task total, and the share sentence.
- **Theme.** Warm gray paper or charcoal, with the rust underline kept in both.
- **Audit.** Sign-ins, edits, job runs, and the weekEnabled change are written to the log.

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
