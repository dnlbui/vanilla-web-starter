---
name: add-modal
description: Add a modal, picker or form with stack navigation, returned values and optional drafts.
---

Follow docs/architecture.md. Use data-modal and a data-open button. Reuse the panel header. Register a Modal subclass in src/app.js only for custom behavior. Pick the least persistent retention needed. Exercise typed input, opening a child, Back, × and Forward. Verify success and discard never restore edits.
