---
"@ui-sdk/core": patch
---

The visually hidden form input of Select, Combobox, Checkbox, Radio, Token Input and File Input no longer lengthens a scroll container around the control. It was positioned in the flow, so a container that wasn't its containing block counted its 1px box as scrollable overflow; it's now anchored to the start of that block.
