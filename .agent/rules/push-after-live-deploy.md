# Push to Repository After Every Live Deploy

After every live production deployment (for example, `netlify deploy --prod` or shipping any live website):

1. Commit any remaining verified release metadata cleanly on `main`.
2. Push `main` (non-force) to configured remotes (`git push backup main` and `git push origin main` when fast-forwardable).
3. Never force-push (`--force`) to shared branches; if a push is rejected as non-fast-forward or fails authentication, stop and report the exact remote error.
