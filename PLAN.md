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
