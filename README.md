# AI Kit Studio for DeepSeek Harness

**[Pinned roadmap](https://github.com/AIKitLLC/aikit-studio-dsh/issues/1)** · [Plan and acceptance gates](PLAN.md)

Bring shared work context from AI Kit Studio into DeepSeek Harness. Harness hosts the UI; Studio remains the source of work state, project access, and decisions.

## Preview scope

The first milestone uses synthetic data only. It is not a live Studio connection or a released OAuth integration. See the roadmap for the read-only test workspace milestone, compatibility checks, and release gates.

This is an AI Kit LLC project, not an official DeepSeek plugin.

## Try the offline browser mock

From this checkout, run `python3 -m http.server 47621 --bind 127.0.0.1`,
then open <http://127.0.0.1:47621/preview/>. Expand either sample work item
to see its owner, decision, and next action. No dependencies, account, or
Studio calls are needed. This browser mock is separate from a native DSH panel.
