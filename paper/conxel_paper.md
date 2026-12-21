# Conxel: A Per-Pixel Semantic Representation for Human–AI Co-Painting and Pixel-Level Animation

ProjectLinkHUB · Technical report · December 2026 · English translation

## Abstract

We propose Conxel (概郭素), an image representation that stores a field of multidimensional attributes at pixel resolution and uses those attributes directly for rendering and deformation. In addition to color, the representation can describe part membership, stacking order, opacity, occluded background color and coordinates before and after deformation. These attributes support alternating human and generative AI edits on a shared canvas, selective hiding, deformation and recoloring by part, and pixel-level animation of structures as thin as a hair without relying on mesh deformation.

Recomposition matched the source exactly across 30 images and 35,020,800 pixels. Zero static error, however, did not establish correct separation. We also paused a diffusion pipeline immediately before final decoding to record membership, opacity and the underlying surface before colors became available. An external estimator assigned membership. Internal responses to language largely tracked general sensitivity to fine lines. AUC was 0.919 for “hair,” 0.904 for white noise and 0.524 after removing the common component.

## 1. Background and motivation

Vector formats such as SVG preserve object identity but make fine raster texture difficult to express. Diffusion models can generate rich textures, yet the flattened output loses information about which part owns each pixel. Editing or animating a generated image then requires segmentation or layer decomposition. Even when a system can record inferred membership and depth, these assignments may be wrong.

Conxel aims to store semantics and geometry together at the smallest unit of the image and let artists and AI systems read and write the same structure.

## 2. Representation

### 2.1 Pixel attributes

For a pixel *p*, the representation includes the following quantities.

- *c(p)* — RGBA appearance.
- *o(p)* — part membership, encoded by a layer ID in an owner map.
- *z* — per-layer stacking order. *α* denotes opacity.
- *u(p)* — estimated color of the surface behind the foreground.
- *(x′, y′)(p)* — coordinates after deformation during animation.

WebGPU or Canvas renders the numerical data directly. The experimental renderer computes the displayed result on each frame.

### 2.2 File format

The [public implementation](../app/) uses the format `dokodoko-concept-rgba-v1`. Three files encode one painting.

- `manifest.json` stores version, format name, dimensions and layers. Each layer has an `id`, a semantic `concept`, a display `label`, a stacking order `z`, a rectangle (`x, y, width, height`), pixel positions in the appearance buffer (`offset, count`), `opacity`, `visible` and `sha256`.
- `appearance.bin.gz` contains concatenated RGBA bytes for each layer’s bounding rectangle, compressed with gzip. The manifest records SHA-256 hashes of the raw and compressed data.
- `owner.u8.gz` stores a W × H map of the frontmost layer at each point.

Loading checks lengths, ranges and hashes and reports mismatches. The Node.js example uses built-in modules for `readConxel` and `writeConxel`, then reloads the image to check the added layer.

### 2.3 Per-pixel deformation through backward mapping

For each output pixel, we trace the displacement field back to the source sample. Separate fields allow independent movement of locks, individual strands and tips. We fill newly exposed areas with the underlying color estimate *u(p)*.

## 3. Evaluation principle

Static reconstruction and correct decomposition are separate questions.

- Multiple assignments produce the same composite. In one example, the weights for light blue, interior and cloth were 51.0%, 22.1% and 26.9%. Another assignment of 69.0%, 3.8% and 27.2% produced the same color.
- In *Backlit Sea*, a boundary compensation layer held a white arc. All colors matched in the composite, yet the arc disappeared in the hair-only view.
- At 32,862 of 89,865 partially covered points, retaining the opacity derived from geometry failed to recover the expected underlying surface.

We therefore compare four spatially aligned views for every evaluation. They show the source, the result with the target removed, the target in isolation and the actual deformation.

## 4. Experiments

### 4.1 Reconstruction and temporal consistency

Recomposition produced zero differences across 30 development and previously unseen images, totaling 35,020,800 pixels. In a 60-second loop animating only underwater rays, the resting image and loop seam each had zero difference, with zero GPU errors. A 4K test with three characters (55 layers, 126 MB) ran at 144 fps with 44% GPU utilization.

### 4.2 Recording membership during diffusion

We interrupted a local model immediately before final decoding. An external estimator recorded membership, opacity and underlying appearance before the pipeline produced color. Timing logs showed a save at 102.625 s and first color at 102.938 s. Other runs finalized the estimates 115–145 ms before color returned. Repeating the same conditions yielded identical output hashes and zero difference in the final latent values.

The timing establishes when the implementation made its assignments. It does not demonstrate that the generator internally held correct semantic layers or hidden surfaces.

### 4.3 Interpreting internal responses

On 151 visually scored points in one freely generated image, mean RGB alone scored 87/151, word responses at a selected block scored 110/151 and the combination scored 127/151 (84.1%). This measures five-class agreement at grid points. It cannot establish localization accuracy for individual words.

We measured AUC for distinguishing thin-line centers in a seascape from their surroundings. “Hair” scored 0.919, quality terms 0.925 and white noise 0.904. Subtracting the mean from the hair response reduced its score to 0.524. Under another condition, hair scored 0.922, general terms 0.933, sea 0.912 and hair minus sea 0.496. Large responses primarily tracked how readily a small perturbation changed a contour or thin line. Response strength alone cannot identify ownership.

Treating attention heads separately improved transfer on 285 points. Mean RGB matched 153, a single-timestep average matched 206 and per-head features matched 247.

### 4.4 Membership on previously unseen images

The AI experimenter selected the scoring points. They provide neither independent ground truth nor a measure of accuracy over all pixels.

| Test | Results |
| --- | --- |
| Unseen 06, 4 images | Five classes 1,076/1,140. Fine hair 253/283. All 6/6 silver hairpin points were misclassified as hair. |
| Unseen 08, 3 images | Floral ornament outline IoU 96.13% and 97.31%. Fine hair 388/393, with 167/597 unwanted inclusions. A flower, a ribbon and a rose were all classified as hair. |
| Unseen 10, 20 images | Five classes 5,049/5,424. Hair false positives fell from 1,023 to 168 to 74 over 4,925 non-hair points in successive revisions. |
| Unseen 11, 24 images, trained on 67 earlier images | Five classes 6,661/6,748. Fine hair 359/593, split into 358/380 nearby and 1/213 distant points. |
| Test 12, 24 images | Nearby hair interior 476,412/496,336 pixels with 726 false positives. Distant hair 26,658/34,569 with 3,351 false positives. None of seven distant lines could be traced continuously. |

Normalizing responses within each artwork makes even a hairless image produce a most hair-like region. Using 31 previous images as a reference reduced false positives on 11 hairless pictures from 1,031 to 102 out of 3,061. Five-class agreement rose from 2,543 to 3,911 out of 4,294. An image-wide binary threshold can discard real hair. One red-haired example scored 0.675 against a threshold of 0.70, eliminating the hair entirely.

### 4.5 Parts from video

We measured the position and size of both eyes, the brows, nose and mouth in every frame of a generated clip lasting approximately 6.04 s (145 frames at 24 fps). We separated the frontal view and expression variants into 33 layers in 10 groups. In an expression editor we mapped the motion to 38 parameters using mesh deformation and switching between variants.

## 5. Limitations

1. Zero static reconstruction error cannot establish correct decomposition (§3).
2. Estimates work best for large nearby structures. Distant fine lines and accessories remain difficult (§4.4).
3. An external estimator supplies membership in the diffusion pipeline. The experiment does not establish semantic layers within the generator (§§4.2–4.3).
4. The experimenter selected the scoring points. Independent reference labels and exhaustive pixel-level scoring were unavailable.
5. The creator suspects that code alone struggles to match the fine detail of diffusion models and that pixel-based techniques may suit pixel art. Both propositions remain untested.

## 6. Outlook

If membership estimation extends reliably to distant lines and ornaments, an artist could select any meaningful group and give a still image a time dimension. If AI could rearrange pixels in real time in response to instructions, the distinction between still and moving images might exist only at display time. This requires accurate membership, continuity of thin lines and rendering fast enough for interactive input.

## 7. Contributions

The ProjectLinkHUB owner directed the research and provided visual evaluation and feedback. Codex (GPT) conducted the main December experiments. Claude compared moving backgrounds in November and optimized and measured 19 videos on December 11. Shirona Link created *Connecting Lights*. GPT created *Night Swimmer*.

## License

This text is licensed under [CC BY-NC 4.0](LICENSE.md). The repository software uses the [LinkHUB Noncommercial License 1.0](../LICENSE). Independent implementations of the theory written in your own code are welcome for commercial and noncommercial purposes. Optional credit is appreciated.

> Original concept and proposal for Conxel (概郭素) by LinkHUB.
