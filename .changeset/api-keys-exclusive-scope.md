---
'@coreloom/ui': minor
---

### Added

- **ApiKeys** `exclusive` on a scope: it is given alone. Ticking it in the Create dialog clears the other scopes, ticking another clears it, and it is not ticked when the dialog opens (the other scopes still are). For a key that must do nothing else, such as one that reads secrets.
