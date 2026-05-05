# Packaging

The npm package is the primary distribution artifact. Other package managers should install the same CLI from the npm tarball or a GitHub release archive.

## npm

First publish:

```bash
npm login
npm whoami
npm pack --dry-run
npm publish --access public
```

After the first publish, configure npm trusted publishing:

- Publisher: GitHub Actions
- Organization: `phoenix-lib`
- Repository: `gsd-sdk-query-wrapper`
- Workflow filename: `publish.yml`

Then release by tag:

```bash
npm version patch
git push origin main --follow-tags
```

## Homebrew

Maintain a tap repository such as `phoenix-lib/homebrew-tap`.

Use `packaging/homebrew/gsd-sdk-query-wrapper.rb` as the formula template. Replace `__VERSION__` and `__SHA256__` after npm publish:

```bash
npm view @phoenix-lib/gsd-sdk-query-wrapper@__VERSION__ dist.tarball
npm view @phoenix-lib/gsd-sdk-query-wrapper@__VERSION__ dist.shasum
```

Homebrew requires a SHA-256 hash, so compute it from the downloaded tarball.

## Scoop

Maintain a bucket repository such as `phoenix-lib/scoop-bucket`.

Use `packaging/scoop/gsd-sdk-query-wrapper.json` as the manifest template. Replace `__VERSION__` and `__SHA256__` after npm publish.

## Winget

Winget works best from a GitHub Release asset. Create a zip that contains the package payload and a Windows launcher, then generate a manifest with:

```powershell
wingetcreate new
```

Submit the generated manifest to `microsoft/winget-pkgs`.

## Chocolatey

Chocolatey also works best from a GitHub Release zip. Create a package scaffold:

```powershell
choco new gsd-sdk-query-wrapper
```

The install script should download the release zip and expose a shim for `gsd-sdk`.
