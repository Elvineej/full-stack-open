# Deploying the Part 3 phonebook

Covers exercises 3.10, 3.11, 3.12 and 3.21. The backend serves the built
frontend from `dist/`, so this deploys as one service.

The repository side is already done:

- `index.js` reads `PORT` and `MONGODB_URI` from the environment
- `app.js` serves `dist/` before the 404 handler
- `connectDatabase` accepts any URI, Atlas included
- `npm run build:ui` rebuilds the frontend into `dist/`
- `render.yaml` at the repository root describes the service

What is left needs your own accounts, so it has to be you.

## 1. MongoDB Atlas (exercise 3.12)

1. Sign up at https://www.mongodb.com/cloud/atlas and create a free M0 cluster.
2. Database Access: add a database user with a password. Use a generated
   password and keep it out of the repository.
3. Network Access: add `0.0.0.0/0`. The host's outbound IP is not fixed on a
   free plan, so restricting by IP will break the deployment.
4. Connect: copy the driver connection string. It looks like
   `mongodb+srv://USER:PASSWORD@cluster.xxxxx.mongodb.net/`
5. Add the database name before the query string, so it ends
   `.mongodb.net/phonebook?retryWrites=true&w=majority`

Test it locally first. Put that string in `part3/phonebook/.env` as
`MONGODB_URI`, then run `npm start` and check http://localhost:3001 works
against Atlas rather than local Mongo. `.env` is gitignored.

## 2. Render (exercises 3.10, 3.11)

1. Sign in at https://render.com with the GitHub account that owns the repo.
2. New -> Blueprint, pick `Elvineej/full-stack-open`. Render reads
   `render.yaml` and proposes the `fso-phonebook` service.
3. It will ask for `MONGODB_URI`. Paste the Atlas string from step 1.
4. Apply. First build takes a few minutes.

Do not set `PORT`. Render supplies it and `index.js` already reads it.

## 3. Finish up (exercise 3.21)

1. Open the Render URL and check the app loads, lists people, and that adding
   and deleting work against Atlas.
2. Put the URL in the repository root `README.md`.
3. Commit and push.

Whenever the frontend changes after this, run `npm run build:ui` from
`part3/phonebook` on Windows, then commit the updated `dist/`. The build
needs Windows because `node_modules` holds Windows binaries.

## Note

`connectDatabase` uses `serverSelectionTimeoutMS: 5000`. A free Atlas cluster
that has gone idle can take longer than that to answer the first request. If
the deployed app fails on a cold start but works afterwards, raise it to
10000 in `models/person.js`.
