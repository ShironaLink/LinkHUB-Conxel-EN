# Conxel Paint

Open [index.html](index.html) locally in a recent version of Chrome or Edge. New canvases are 1440 × 1080 pixels. You can work offline.

## Paint a layer

1. Click **Open** and select `manifest.json`, `appearance.bin.gz` and `owner.u8.gz` together. Try [samples/ai-step1](samples/ai-step1/), which includes the gold star.
2. Click **+ Add** for a transparent layer at the front. Choose a color, size and brush or spray tool. Drag to paint. The eraser affects only the selected layer.
3. Select a layer by name, toggle visibility with the eye and reorder it with the arrows. The top entry is closest to you. Hidden layers cannot be painted.
4. Click **Save**. If a download does not start, use the individual links. Keep all three files together in an empty folder. Remove any suffix such as ` (1)` that the browser adds.

## Undo and redo

Undo a stroke, erase operation, added layer, reorder or visibility change with Ctrl+Z (⌘Z on Mac). Redo with Ctrl+Shift+Z or Ctrl+Y (⌘Shift+Z on Mac). Making an edit after undoing clears the redo history. The history holds up to 50 actions or 256 MiB. Opening or creating a canvas resets it.

## Add a layer in code

Save your files in a folder called `human-step` inside `app`. Run this command from `app` with Node.js. It uses only built-in modules.

```sh
node ai-draw.js human-step ai-step2
```

The example uses `readConxel` to load the document, `addStar` to add a gold star near the upper right and `writeConxel` to save it. It reopens the result for verification. Change `addStar` to draw something else. Use a new output folder each time. Existing files with those names are protected from overwriting.

Reopen all three files in `ai-step2`. The hand-painted layer and the star remain separately editable. You can repeat this process with an AI coding assistant.
