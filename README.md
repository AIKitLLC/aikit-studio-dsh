# AI Kit Studio for DeepSeek Harness

**[Pinned roadmap](https://github.com/AIKitLLC/aikit-studio-dsh/issues/1)** · [Plan and acceptance gates](PLAN.md)

Bring shared work context from AI Kit Studio into DeepSeek Harness. Harness hosts the UI; Studio remains the source of work state, project access, and decisions.

## Preview scope

The first milestone uses synthetic data only. It is not a live Studio connection or a released OAuth integration. See the roadmap for the read-only test workspace milestone, compatibility checks, and release gates.

This is an AI Kit LLC project, not an official DeepSeek plugin.

## Install the native DSH fixture

Run this from the repo root with Node.js 24.22.3+ in the 24.x series or
26.13.1+. The commands pin **DeepSeek Harness Web 0.3.0-rc.3** and use an
isolated profile so your regular Harness configuration is left alone.

```sh
(
  export DSH_HOME="$(mktemp -d)"
  npx --yes --package=@deepseek-ai/dsh@0.3.0-rc.3 dsh plugin --profile web add "$PWD/plugin" || exit
  npx --yes --package=@deepseek-ai/dsh@0.3.0-rc.3 dsh web --host 127.0.0.1 --port 0
)
```

Use the loopback browser window opened by Harness. The connection URL is
for this disposable local host only; do not share it. In the right sidebar
guide, look for **AI Kit Studio (demo)** from a workspace session. This fixture does not connect to
Studio, send workspace data, or use a model.

Run the plugin’s contract tests with `npm --prefix plugin test`.
Desktop and live Studio OAuth are not part of this milestone.

## Try the offline browser mock

From this checkout, run `python3 -m http.server 47621 --bind 127.0.0.1 --directory preview`,
then open <http://127.0.0.1:47621/>. Expand either sample work item
to see its owner, decision, and next action. No dependencies, account, or
Studio calls are needed. This browser mock is separate from a native DSH panel.
