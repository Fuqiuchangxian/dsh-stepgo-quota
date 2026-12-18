# Changelog

All notable changes to `dsh-stepgo-quota` will be documented in this file.

## [1.0.0] - 2026-12-18

### Added

- Host-side `stepgo usage` runner served over DeepSeek Harness's authenticated `/api/stepgo-quota` fetch channel (`execFile`, no shell).
- Two synchronized Client UI seats: a pill next to the composer statistics (`conversation.composer.dock`) and a gauge button in the left sidebar footer (`sidebar.footer.action`).
- Click-to-open detail popover showing plan name, billing period, progress bar, used / total / remaining amounts, account info, last-updated timestamp, and an on-demand **Refresh** button.
- Automatic background refresh every 5 minutes, 10-second Host-side response cache (bypassed via `?refresh=1`), and in-flight request deduplication.
- Built-in Chinese (`zh`) and English (`en`) UI copy and theme-token (`--dsw-alias-*`) light/dark support.
- Cross-platform `PATH` delimiter handling and ANSI escape stripping for `stepgo usage` output parsing.
