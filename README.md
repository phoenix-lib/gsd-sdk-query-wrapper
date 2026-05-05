# gsd-sdk-query-wrapper

Compatibility wrapper for `gsd-sdk query`.

The wrapper keeps the normal `gsd-sdk` command surface, but routes `gsd-sdk query <command>` to the local GSD tools backend. Dotted query commands are expanded before dispatch:

```bash
gsd-sdk query state.load --raw
```

becomes:

```bash
node gsd-tools.cjs state load --raw
```

## Install

```bash
npm install -g @phoenix-lib/gsd-sdk-query-wrapper
```

The package exposes the `gsd-sdk` executable.

## Resolution

`query` looks for `gsd-tools.cjs` in this order:

1. `GSD_TOOLS_PATH`
2. `~/.codex/get-shit-done/bin/gsd-tools.cjs`
3. `~/.claude/get-shit-done/bin/gsd-tools.cjs`

Non-`query` commands are delegated to `@gsd-build/sdk`. If it is not installed next to the wrapper, set `GSD_SDK_CLI_PATH`.

## Cross-platform support

The package is intended to work on Linux, macOS, and Windows:

- Linux/macOS: `bin/gsd-sdk.mjs` uses a portable Node shebang.
- Windows via npm/pnpm/yarn: package managers generate `gsd-sdk.cmd` and `gsd-sdk.ps1` from the `bin` field.
- Windows without npm bin shims: create a small `.cmd` or PowerShell wrapper that executes `node path/to/bin/gsd-sdk.mjs`.

The runtime does not write to system locations. Package-manager formulas should only place the package files and expose the `gsd-sdk` executable.

## Release

Publish to npm from GitHub Actions with trusted publishing:

1. Publish `0.1.0` manually once, or create the package on npmjs.com.
2. In npm package settings, add a trusted publisher:
   - Publisher: GitHub Actions
   - Organization: `phoenix-lib`
   - Repository: `gsd-sdk-query-wrapper`
   - Workflow filename: `publish.yml`
3. Push a version tag:

```bash
git tag v0.1.0
git push origin v0.1.0
```

## Test

```bash
npm test
```
