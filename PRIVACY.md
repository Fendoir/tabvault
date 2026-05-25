# Privacy Policy — TabVault

**Last updated:** 2026-05-25

## Data Collection

TabVault collects **zero** user data. No analytics, no telemetry, no remote servers, no accounts, no tracking.

## What TabVault Stores

All data is stored **locally on your device** using Chrome's built-in storage API:

- **Saved tab groups** — group titles, colors, and tab URLs/titles you choose to save
- **Settings** — your preferences (auto-save interval, badge toggle, etc.)
- **Session stats** — temporary counters (groups saved/restored this session), cleared when you close Chrome

No data ever leaves your browser. There is no server, no cloud sync, no external service.

## Permissions Explained

| Permission | Why TabVault Needs It |
|------------|----------------------|
| `tabGroups` | To read tab group metadata (title, color) when saving, and to create groups when restoring |
| `tabs` | To read tab URLs and titles when saving, and to create new tabs when restoring a group |
| `storage` | To save your groups and settings locally in Chrome's storage |
| `alarms` | To schedule periodic auto-save (only when you enable it) |

TabVault does **not** request `host_permissions` — it never accesses or modifies the content of any web page.

## Third Parties

None. TabVault has no dependencies on external services, APIs, or analytics platforms.

## Contact

For questions about this privacy policy, open an issue on the project repository.
