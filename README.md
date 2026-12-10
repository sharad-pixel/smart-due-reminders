# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/7ea14a45-a8bf-457b-862d-0e7ecfec3334

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/7ea14a45-a8bf-457b-862d-0e7ecfec3334) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

Use **Bun 1.4.5** with the authoritative `bun.lock` (Node 24.23.0 was used for validation). Do not use npm install or regenerate the lockfile as part of Stage 0.

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
bun install --frozen-lockfile --ignore-scripts

# Step 4: Start the development server with auto-reloading and an instant preview.
bun run dev
```

## Engineering validation (Stage 0)

`bun run test:all` runs both domain and frontend suites, verifies baseline test identities, and reports combined results. `bun run validate:stage0` additionally checks new lint/type errors; an unreviewed type baseline deliberately blocks it (exit 2). Existing lint debt stays visible, not automatically fixed or suppressed.

Validation uses credential-scrubbed child processes, dummy localhost API settings and a fetch guard; use a service-egress-denied CI container for full network isolation. Review lifecycle scripts before enabling them. Never use the preview backend for integration tests: preview and production currently share a database.

See `docs/engineering/stage0-baseline.md`, `stage0-characterization.md`, and `stage0-isolation-rollback.md` for evidence, blockers and separately approved integration/restore procedures. No financial, billing, messaging, database or integration logic is changed by Stage 0.

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/7ea14a45-a8bf-457b-862d-0e7ecfec3334) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
