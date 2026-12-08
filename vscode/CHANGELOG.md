# Changelog

All notable changes to Madoe are documented in this file.

## [0.1.0] - Unreleased

Initial local release. Not published anywhere; built and installed locally
only.

### Added

- `palette.json`: canonical, editor-agnostic source of truth (named
  `colors`/`syntax`/`players` tokens) for both themes, `Madoe Night`
  (dark) and `Madoe Day` (light).
- `build.ts`, `scripts/zed.ts`, `scripts/vscode.ts`: generate the Zed
  theme, Ghostty configs, and VS Code color-theme JSON from
  `palette.json`, run directly via Node 26's native TypeScript
  type-stripping (no transpile step).
- Three editor/terminal ports built from the one palette:
  - Zed theme extension (`zed/`)
  - Ghostty terminal configs, `Madoe Night` and `Madoe Day` (`ghostty/`)
  - VS Code color theme extension, packaged as a local `.vsix` (`vscode/`)
- `LICENSE` (Apache-2.0) and `NOTICE` documenting the Grok Build and
  Tokyo Night provenance of the adapted colors.
- Unit tests for the Zed, VS Code, and Ghostty mappings (`npm test`).
- Stryker mutation testing for the mappings (`npm run mutate`).
- GitHub Actions CI for the tests, the checks, and the VSIX package.
- Oxlint with type-aware rules (`npm run lint`) and Oxfmt
  (`npm run fmt`, `npm run fmt:check`).
- The build stops when a mapping refers to a token that is not in
  `palette.json`, or when the manifest versions are different.
- T3 Code theme (`t3code/madoe.json`, `scripts/t3code.ts`): one file with
  Madoe Night and Madoe Day, for the T3 Code web and desktop apps.
- Orca plugin (`orca/`, `scripts/orca.ts`): app themes and terminal
  palettes for Madoe Night and Madoe Day. The tests apply the Orca
  contrast checks to both variants. The plugin has a cover and an icon
  (`orca/images/`, sources in `art/`).
