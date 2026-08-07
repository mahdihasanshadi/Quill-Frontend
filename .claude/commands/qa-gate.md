---
description: Run the QA checklist for the current phase before handing main to the human for deployment promotion.
---

# /qa-gate

Work through `.claude/docs/qa-checklist.md` top to bottom for the current phase, checking each
item in a real browser against the real running app — not from memory of what was built. Report
pass/fail per item; stop and report any fail rather than silently patching it.

Finish with a summary: what passed, what failed, and whether `main` is ready to hand to the
human for deployment promotion.
