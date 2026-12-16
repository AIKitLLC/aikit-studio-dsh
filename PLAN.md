# Plan: AI Kit Studio for DeepSeek Harness

**Goal:** Bring AI Kit Studio's shared work context into DeepSeek Harness. Harness is the client; Studio owns work state, project access and decisions. Keep the connector replaceable without forking Harness.

| Milestone | User-visible result | Acceptance |
| --- | --- | --- |
| M0: Offline preview | An AI Kit Studio panel with synthetic workspace, work status, owner and next action | Open it on a clean, pinned host; verify the panel, fixture label and Studio entry link. Installing or viewing the fixture must not require credentials, send workspace contents or mutate Studio. |
| M1: Scoped OAuth read | Connect a dedicated test workspace and look up a work item with a source link | From a clean profile, consent, list tools, read an allowed record, deny an out-of-scope workspace and verify server-side revocation prevents further reads. Record client version, plugin commit and proof. |
| M2: Developer preview | Let an opt-in reviewer answer “Who is this waiting on?” without leaving Harness | A visible connection state and useful fallback when disconnected. Verify enable/disable, no history export, no broad tool execution, and clear version compatibility. Release only after live acceptance. |

## Design

- Start with an additive sidebar tab, not a fork or global UI replacement.
- Prefer DeepSeek Harness's built-in Streamable HTTP MCP and credentials support. Keep OAuth grants out of the repository and out of model context. A tenant selection in the client must never substitute for server authorization.
- Keep fixture and live mode visibly distinct. Default to no tenant data, chat sync, agent dispatch or arbitrary write tools. Treat remote text as data, not instructions.
- Pin the compatibility target and test removal or rollback. Keep the Studio API contract separate from Harness UI code.
- Only consider one explicitly approved, narrow write after the read-only preview works. Do not proxy an unrestricted execute tool.

## Release evidence

For each checkpoint record the exact source revision, tested Harness version and entry point, observed result, and what was not tested. A source commit, passing build, or pinned issue is not a live release.

References: [Harness sidebar API](https://deepseek-harness.github.io/deepseek-harness/en/reference/subsystems/sidebar-right) · [Harness MCP manager](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/mcp/mcp-manager/README.md#oauth-authorization)

### M0 verification (2026-12-16)

- **Plugin source:** [b189273](https://github.com/AIKitLLC/aikit-studio-dsh/commit/b1892730c208c975765d7adb73c9358c45686123).
- **Target:** isolated DeepSeek Harness Web 0.3.0-rc.3 on loopback. No Studio OAuth, model calls, company workspace data, or production deployment.
- **Entry:** session view → open right sidebar → **AI Kit Studio (demo)** from **Start**. Verified the selected tab, read-only label, sample reviewer, next action, and the Studio homepage link target. Clean install and configuration readback passed; both contract tests passed.
- **Not verified:** native Desktop packaging, Studio sign-in and scope/revocation, plugin removal, and public release. A local developer smoke is not production deployment.

## AGUL-first UI (development)

Use AGUL for every Studio information surface and suggestion form. DSH owns
navigation and iframe lifecycle only. The separate Studio-facing server owns
the published OpenAPI contract, parsed UI plan, bounded model choices, and
input validation. UI decisions never grant capabilities. Require separate
Studio authorization before any real workspace data or write is introduced.

Follow the official AGUL v0.2.0 demos: [single-view editable proposed action](https://github.com/AIKitLLC/Adaptive-Generative-UI-Library-AGUL/tree/v0.2.0/apps/demo/src/genui),
[chat-mode ActionView and confirm result](https://github.com/AIKitLLC/Adaptive-Generative-UI-Library-AGUL/tree/v0.2.0/apps/demo/src/genui-chat),
and [server decision worker](https://github.com/AIKitLLC/Adaptive-Generative-UI-Library-AGUL/blob/v0.2.0/apps/demo/worker/decide.ts).
The dev fixture follows the same OpenAPI defaults, explicit button and
rendered result, while keeping Preview draft nonpersistent. No cloud model,
OAuth, live write, or production rollout is implied.
