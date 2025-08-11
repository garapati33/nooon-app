# Official Documentation For Nooon Life Web Application

## Development Stack

- [Next.js](https://nextjs.org/)
- [Supabase](https://supabase.com)
- [TailwindCSS](https://tailwindcss.com)
- [Prisma](https://www.prisma.io/)

Other:

- [React Hook Form](https://www.react-hook-form.com/)
- [Zod](https://zod.dev/)
- [ShadcnUI](https://ui.shadcn.com/)
- [ZSA](https://zsa.vercel.app/docs/introduction)
- [React Email](https://react.email/docs/introduction)

## Getting Started & Installation

### Required tools:

- Node version ~ v20.12.2, you can use `nvm` to change node versions.
- Docker
- Supabase CLI

### Booting the local environment:

**First, run `npm install`**

**Start Supabase containers using Docker:**

We will be running Supabase locally using Docker.
To start containers, run the command `supabase start` at the root of the project.

Stop containers, run the command `supabase stop`

Access local environment variables use the command `supabase status`

**Create .env at the root of the project:**

Create a new `.env` file at the root of the project.
Copy everything inside `.env.example` and paste them into `.env`

**Start next.js application locally:**

Run the command: `npm run dev` at the root of the project

- [http://localhost:3000](http://localhost:3000) Next.js App
- [http://127.0.0.1:54323/project/default](http://127.0.0.1:54323/project/default) Supabase Local Project Dashboard
- [http://127.0.0.1:54324/](http://127.0.0.1:54324/) Inbucket (Email Confirmations)

### Setup database

- Database schema is in prisma/schema.prisma
- Migrations are in prisma/migrations
- **To setup local environment, you need to run migrations by doing** `npx prisma migrate dev`
- **If you change the schema file, you need to create a new migration for your database changes with** `npx prisma migrate dev --name <MIGRATION NAME>` with a meaningful name, summarizing changes.

Modifying migrations with raw sql: https://www.prisma.io/docs/orm/prisma-migrate/workflows/customizing-migrations

### Seed data for local development

**Every time you run `supabase start` or `supabase db reset`, `seed.sql` file is run**

This will create three authenticated users, one of each user type.

**To seed users into the database tables, run `npx prisma db seed`**

**You can now log in to the application as any user type using this data:**

Organization user:
email: org@test.com
password: password

Nooon worker:
email: noo@test.com
password: password

Influencer 1:
email: inf@test.com
password: password

Influencer 2:
email: inf2@test.com
password: password

### Authentication and Authorization\*\*

Users are authenticated with supabases internal auth model.
Supabase provides functions such as `signUp` `signIn`

Authorization consists of a few steps.

1. Middleware
2. Procedures

**Middleware**: makes sure that the current user is authenticated via `getUser()` and checks for userType.
UserTypes are: Nooon_Worker, Influencer and Organization User.
Certain paths are protected for each user type.
E.g; `Organization_User` cannot acces routes under `/dashboard/influencer/` or `/dashboard/worker/` and so on.

**Procedures**: Make sure that each action taken inside the application (authorization), e.g queries and mutations are protected. E.g. hotelProcedure which checks that the current user is a part of the hotel in which they try to operate. You can check all the procedures under `/src/utils/procedures.ts`

### Image uploads

Images are uploaded to Supabase Storage.

They can be uploaded using component `<ImageUpload />` from components.

Usage:

```
<ImageUpload
	variant="large" // or "small"
	label="Hotel Image"
	folder={`hotel_${hotel?.id}`}
	maxFiles={1}
	onChange={onChangeFiles}
	initialFiles={image}
/>
```

#### Folder structure

Store images under logical folder structure
Currently it is something like this

```
- hotel_[id]
  - benefits
  - rooms
```

### Campaign Process Overview

This document outlines the workflow for campaigns across three roles: Hotels, Nooon Workers, and Influencers.

1. Campaign Creation (Hotel)

Select room
Define additional benefits
Specify target influencer criteria
Provide instructions
Set campaign status to "CREATED"

2. Deal Creation (Nooon Workers)

Update campaign status to "MATCHING"
Create "deals" for matching influencers: Define tasks based on nights spent at the hotel (e.g., number of Reels, Stories, Posts)
Set each deal status to "CREATED"

3. Campaign Discovery and Application (Influencers)

Find campaigns with created deals
Select a time window for booking
Choose a matching deal
Apply to the deal, changing its status to "PROPOSED"

4. Influencer Selection (Hotel)

View list of influencers with "PROPOSED" deals (one per influencer per campaign)
Select preferred influencer/deal
Update campaign status to "AWAITING_BOOKING"

5. Booking Process (Nooon Workers)

Identify campaigns with "AWAITING_BOOKING" status
Book the room/campaign for the selected influencer
Update campaign status to "BOOKED"

6. Campaign Execution (Influencer)

Visit the hotel
Complete required tasks as per the deal

7. Campaign Completion

Verify deal/tasks completion
Update campaign status to "COMPLETED"

### Sending Emails

There are 2 ways of sending emails.
We always create emails using `React Email`.

1. Using postmark
2. Using Supabase

**NOTE: Supabase auth emails, e.g: "signUp" "magiclink"... Doesn't easily allow for custom email templates. We have to manually create emails using react-email and use the `export` method. This converts our react email templates to HTML. We then copy paste the generated HTML and paste it into supabase console. This is only the case on supabases internal methods.**

Using postmark we can send emails that don't require supabase, e.g: "Organization Status confirmations", "Influencer Status Confirmations", "Newly Created deals" and so on...
