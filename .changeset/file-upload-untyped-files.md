---
'@devalok/shilp-sutra': patch
---

fix(file-upload): accept a file that arrives without a type when its extension matches

Before: `accept="image/*"` refused an iPhone `.heic` photo with "is not an accepted file type" wherever the system gives the file an empty `type`, as Windows and some Android pickers do. When `type` is empty, the extension now decides. A file that has a type is checked exactly as before, and an unknown extension is still refused.
