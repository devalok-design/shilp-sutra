# FilePreview

- Import: @devalok/shilp-sutra/composed/file-preview
- Server-safe: No
- Category: composed

Previews images, PDFs, video, audio and embeds from a URL. The PDF and image viewers load only when they are needed.

## Props
    url: string (file URL — required)
    type: "image" | "pdf" | "video" | "audio" | "embed" (auto-detected from URL/mimeType)
    mimeType: string (helps auto-detection)
    alt: string (image alt text)
    initialPage: number (PDF starting page, default 1)
    fileName: string (displayed in file info bar)
    fileSize: string (displayed as badge, e.g. "2.4 MB")
    onError: (error: string) => void (called on load failures)

## Defaults
    initialPage={1}, type auto-detected

## Features by Type

**Image:** Pinch/scroll zoom (0.1x–8x), double-click toggle, floating toolbar (zoom %/reset/fullscreen), keyboard (+/-/0/F/Esc)
**PDF:** react-pdf page nav (prev/next + direct input), keyboard (←→), crossfade between pages
**Video:** Custom branded player, play overlay, auto-hiding controls, progress bar + scrub handle, mute, fullscreen
**Audio:** Branded mini-player, full-width progress bar with scrub handle, volume, file name display
**Embed:** 16:9 aspect ratio, auto-converts YouTube/Vimeo/Figma/Loom URLs, 15s timeout

## Example
```jsx
<FilePreview url="/uploads/mockup.png" fileName="mockup.png" fileSize="2.4 MB" />
<FilePreview url="/docs/contract.pdf" initialPage={3} />
<FilePreview url="https://youtube.com/watch?v=..." />
```

## Accessibility
- Set `alt` for images. Without it, screen readers skip the picture.
- Image keys are + and - to zoom, 0 to reset, F for fullscreen and Escape to leave it. They work while focus is on one of its buttons.
- Image fullscreen is not a dialog. Tab can move on to the page behind it.
- PDF pages are drawn as pictures with no text layer, so screen readers can't read them. The Download link is the way to the text.
- In video and audio, Space plays and pauses, Left and Right arrows skip 5 seconds and M mutes. There is no prop for captions.

## Do and don't
- **Do** pass `fileName`, so people know what they are looking at and downloading.
- **Do** put a transcript next to video and audio that has speech.
- **Don't** use it for a picture that is part of the page. Use an `<img>`, inside AspectRatio if it needs a fixed shape.
- **Don't** show many previews in one list. Show thumbnails and open one FilePreview in a Dialog.

## Composability
- **Type-auto-detection** from URL + mimeType routes to the right renderer (image / pdf / video / audio / embed). For ambiguous URLs, pass `type` explicitly.
- **Heavy deps are lazy-loaded** — react-pdf (PDF), react-zoom-pan-pinch (Image zoom) are only fetched when first needed. Skeleton placeholder while loading. Don't pre-import.
- **Composes inside Dialog/Sheet** — common pattern: thumbnail in a list → click to open a Dialog with `<FilePreview>` filling it.
- **Embed URL normalization:** YouTube/Vimeo/Figma/Loom URLs auto-convert to embed format. Pass the original share URL; FilePreview handles it.
- **PDF worker from unpkg CDN** — for offline apps, override `pdfjs.GlobalWorkerOptions.workerSrc` in your app entry.
- **Download + error fallback** built in — if the file fails to load, users still get a download link.

## Gotchas
- Image/PDF lazy-loaded (Skeleton on first render)
- PDF worker from unpkg CDN — configure workerSrc for offline apps
- All types have error fallback with download link
- Embed URLs auto-converted to embed format
- Audio player doesn't show separate Download button (integrated in card)
