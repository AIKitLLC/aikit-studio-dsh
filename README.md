# AI Kit Studio for DeepSeek Harness

**[Pinned roadmap](https://github.com/AIKitLLC/aikit-studio-dsh/issues/1)** · [Plan and acceptance gates](PLAN.md)

Bring shared work context from AI Kit Studio into DeepSeek Harness. Harness hosts the UI; Studio remains the source of work state, project access, and decisions.

## Preview scope

The first milestone uses synthetic data only. It is not a live Studio connection or a released OAuth integration. See the roadmap for the read-only test workspace milestone, compatibility checks, and release gates.

This is an AI Kit LLC project, not an official DeepSeek plugin.

## Run the AGUL companion

In a terminal at the repo root:

```sh
cd companion
npm ci
npm run build
npm start
```

The companion is local only at `http://127.0.0.1:47623/studio`. Its three
views are **Work status**, **Workspace context**, and **Suggestion draft**.
The server builds the view plan with AGUL Core; AGUL React renders the records
and the editable form. **Preview draft** validates the input and shows a
receipt. It does not save, send or execute anything.

### Server-side decisions

By default, the companion uses a deterministic plan. To try the optional
LLM presentation adapter, start with `AGUL_LOCAL_MODEL=your-installed-model npm start`
against an existing Ollama at `127.0.0.1:11434`. It receives only the synthetic
operation schema and can select approved view labels, never a new action,
field, permission, or endpoint. Missing, invalid or timed-out decisions fall
back to the default plan. No model is downloaded or called by default.

## Install the native DSH fixture

Run this from the repo root with Node.js 24.22.3+ in the 24.x series or
26.13.1+. The commands pin **DeepSeek Harness Web 0.3.0-rc.3** and use an
isolated profile so your regular Harness configuration is left alone.

```sh
(
  export DSH_HOME="$(mktemp -d)"
  npx --yes --package=@deepseek-ai/dsh@0.3.0-rc.3 dsh plugin --profile web add "$PWD/plugin" || exit
  npx --yes --package=@deepseek-ai/dsh@0.3.0-rc.3 dsh web --host 127.0.0.1 --port 47622 --public-url http://localhost:47622/ --trusted-host localhost:47622
)
```

Use the loopback browser window opened by Harness. The connection URL is
for this disposable local host only; do not share it. In the right sidebar
guide, look for **AI Kit Studio (demo)** from a workspace session. Use a Chromium browser with credentialless iframe support. Keep the DSH origin on `localhost` and the companion on `127.0.0.1`; ports alone do not isolate browser cookies. This fixture does not connect to Studio or send workspace data.

Run the plugin’s contract tests with `npm --prefix plugin test`.
Desktop and live Studio OAuth are not part of this milestone.

## Try the offline browser mock

From this checkout, run `python3 -m http.server 47621 --bind 127.0.0.1 --directory preview`,
then open <http://127.0.0.1:47621/>. Expand either sample work item
to see its owner, decision, and next action. No dependencies, account, or
Studio calls are needed. This browser mock is separate from a native DSH panel.
