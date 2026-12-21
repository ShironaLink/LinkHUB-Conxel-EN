# Conxel brings meaning to each pixel

ProjectLinkHUB · Research overview · September–December 2026

[Technical report and measurements](conxel_paper.md) · [Videos](../media/) · [Interactive artwork](../works/) · [Slides](../slides/)

## Painting together

A vector drawing can retain a curve as an editable object. A generated raster image can capture tiny variations in light and texture. Once the image is flattened, how can an artist or an AI tell which pixels belong to a particular strand of hair?

Conxel records the parts behind a point, their colors, their stacking order and opacity, and information about how they move. With that shared structure, you can paint a layer by hand, have a program add another, then keep drawing on the same canvas.

## 1. How it works

The renderer draws each frame from numerical data. The representation can include the estimated color behind a foreground object and the positions of a pixel before and after motion. For every destination pixel, we trace backward to find its source color. This allows fine structures such as individual strands to move at pixel resolution.

We also export layered PSDs in our experiments and check reconstruction from both PSD and Conxel data.

## 2. What we found

### 2.1 Every tested pixel matched

Across 30 test images and 35,020,800 pixels, recombining the layers produced zero differences from the originals. In *Whales and Light*, a 60-second loop, the resting frame matched the original and the seam had zero difference.

### 2.2 A missing strand can hide in a perfect reconstruction

In a backlit seascape a thin white arc disappeared when we showed only the hair. Another layer held the arc, so the full picture looked right. Several decompositions can yield the same color. We now inspect four aligned views together. They show the original, the image with the part removed, the part alone and the result in motion.

### 2.3 Recording parts before color

We paused a local diffusion pipeline just before its final color decoding step. An external estimator saved part assignments, opacity and the underlying surface. In one run, saving finished at 102.625 seconds and the first color appeared at 102.938 seconds. Repeating the run produced the same result. The experiment establishes the order of operations. The estimator supplied the labels.

### 2.4 What did “hair” detect?

Strong responses to the word “hair” often followed fine lines of all kinds. We measured how well different signals distinguished the centers of thin lines in a seascape from their surroundings. An AUC of 0.5 means chance and 1 means perfect discrimination. “Hair” scored 0.919, quality terms 0.925 and white noise 0.904. Removing the common response reduced the hair score to 0.524.

### 2.5 Distance matters

On 24 previously unseen images, 6,661 of 6,748 sampled points matched across five broad categories. For fine hair, 358 of 380 nearby points matched, compared with just 1 of 213 distant points. Flowers, ribbons and hairpins also caused errors. The AI that ran the experiments selected the points itself. These counts have no independent reference labels.

## 3. Applications

- Separate a still or video into editable parts, export a layered PSD and pass the parts to a facial animation tool.
- Animate light, rain or ripples while the rest of the landscape stays still.
- Take turns painting with an AI assistant in [Conxel Paint](../app/).

## 4. Limitations

Exact reconstruction leaves room for mistaken part assignments. Distant lines and ornaments remain difficult, and the diffusion workflow still depends on an external estimator. The creator suspects that drawing entirely in code makes diffusion-level detail difficult and that pixel art might suit the format particularly well. Both ideas remain untested.

## 5. Outlook

If an AI could rearrange individual pixels as soon as you asked for movement, would you still call the result a still image? That requires reliable part assignments, continuous lines across distant details and ornaments, and rendering fast enough to follow an interaction.

## 6. Credits

The ProjectLinkHUB owner directed the work and reviewed the images. Codex (GPT) ran the main December experiments. Claude compared animated backgrounds in November and performed optimization and measurements on 19 videos on December 11. Shirona Link created *Connecting Lights* and GPT created *Night Swimmer*.
