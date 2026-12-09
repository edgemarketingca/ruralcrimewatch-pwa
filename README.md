# Rural Crime Watch  

## Setup

Make sure to install the dependencies:

```bash
pnpm install
```

## CMS login

News and pages come from the Concrete CMS API at ruralcrimewatch.ab.ca. The
server logs in with four environment variables, which are never stored in the
code:

| Variable | What it is |
| --- | --- |
| `NUXT_CMS_CLIENT_ID` | Client ID of the CMS API integration |
| `NUXT_CMS_CLIENT_SECRET` | Client secret of the CMS API integration |
| `NUXT_CMS_USERNAME` | A CMS user that can only view public pages |
| `NUXT_CMS_PASSWORD` | That user's password |

For local development, copy `.env.example` to `.env` and fill it in (`.env`
is ignored by git). In production, set the same variables on the server that
runs the PWA. Use a read-only CMS user, never an administrator: the PWA can
read whatever that user can see.

## Development Server

Start the development server on `http://localhost:3000`:

```bash
pnpm run dev
```

## Production

Build the application for production:

```bash
pnpm run build
```

Locally preview production build:

```bash
pnpm run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
