# Enabling Git hooks for preventing `.env` commits

This repository includes sample pre-commit hooks in `.githooks/` that prevent accidentally committing `.env` or `.env.*` files.

To enable them locally (safe, manual step):

1. Set the hooks path for this repo:

```bash
git config core.hooksPath .githooks
```

2. Make sure the POSIX hook is executable (if using Git Bash or Linux/macOS):

```bash
chmod +x .githooks/pre-commit
```

3. On Windows with PowerShell, Git should run the `pre-commit.ps1` automatically when hooksPath is set. If your environment needs a different setup, run the PowerShell script or use Husky.

Notes:
- Hooks are local to each clone. They are not transferred automatically by git, which is why we include the `.githooks/` directory so team members can enable them.
- If you prefer an automated setup, consider adding Husky (npm package) or a repo setup script to set core.hooksPath during `npm install`.
