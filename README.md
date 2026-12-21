# Conxel

[日本語版](https://github.com/ShironaLink/LinkHUB-Conxel) · [Download the English edition](https://github.com/ShironaLink/LinkHUB-Conxel-EN/archive/refs/heads/main.zip) · [Slides (PDF)](slides/Conxel.pdf) · [Technical report](paper/conxel_paper.md)

![Night Swimmer, a goldfish swimming through the night sky above a cat on a roof](slides/assets/night_full.jpg)

**What lies behind the goldfish?** Open *Night Swimmer*, select a point on its tail and hide the top layer. The scales and the night sky underneath are still there.

Conxel stores a picture as pixels with information about the parts they belong to, the order in which they overlap and how they can move. A person can paint a layer by hand, an AI assistant can add another in code, and both can keep working on the same canvas.

## Try it offline

Download and extract the [ZIP](https://github.com/ShironaLink/LinkHUB-Conxel-EN/archive/refs/heads/main.zip). Open any of these files in a recent Chrome or Edge browser. No server or account is required.

| Open this file | What you can do |
| --- | --- |
| [slides/index.html](slides/index.html) | Watch the 15-slide presentation with embedded videos. Use the arrow keys to navigate. |
| [works/night_swimmer/viewer.html](works/night_swimmer/viewer.html) | Inspect the 25 layers in *Night Swimmer*. Hide the fish or the cat. |
| [works/akari/viewer.html](works/akari/viewer.html) | Explore all 30 layers of *Connecting Lights*. |
| [app/index.html](app/index.html) | Paint or edit layers, then [add a star with Node.js](app/README.md). |

## What hardware do I need?

**We tested Conxel on a GeForce RTX 2080 SUPER with 8 GB of VRAM.** We haven't measured the minimum VRAM requirement. The following tasks also worked offline in Chrome on Windows with GPU acceleration disabled.

- Hide and restore layers in [*Night Swimmer*](works/night_swimmer/viewer.html) (25 layers) and [*Connecting Lights*](works/akari/viewer.html) (30 layers).
- Open the 1440 × 1080 sample with 31 layers in [Conxel Paint](app/README.md), add a layer, draw a stroke, undo it and redo it.

Paint and the artwork viewers display stored pixels in layer order. **Painting and viewing require no generative AI inference.** Higher resolutions and more layers can increase memory use and rendering time. If you use an LLM to write code or an AI model to generate images or video, the computing requirements depend on the model or service you choose.

## Explore the research

- [Research overview](paper/README.md) covers the idea, results, limitations and open questions.
- [Technical report](paper/conxel_paper.md) describes the file format, experiments, measurements and controls.
- [Video catalog](media/README.md) includes 12 full clips and 13 presentation clips. The background comparisons show **GPT GIF above** and **Conxel below**.
- [Artwork and editable data](works/README.md) and [exhibition slides](slides/README.md) include the examples used in the research.

**A perfect reconstruction can hide a separation error.** All 35,020,800 pixels matched across 30 test images, yet a white strand disappeared when we isolated the hair in one example. Check what remains after hiding a part and what moves with it.

The GENSHI character examples demonstrate the workflow. This repository contains Conxel Paint, artwork, documentation and video examples. The GENSHI executable and editable Mint model are separate.

## Licensing

| Use | Free GitHub edition | BOOTH commercial edition |
| --- | :---: | :---: |
| Create and animate your own character for personal use | Yes | Yes |
| Noncommercial research or study | Yes | Yes |
| Share hobby work or stream without monetization | Yes | Yes |
| Earn ad revenue, tips or subscriptions | No | Yes |
| Sell models or accept paid art and rigging work | No | Yes |
| Business operations, advertising or promotion | No | Yes |
| Sell another product that reuses LinkHUB’s proprietary implementation | No | No |

The [LinkHUB Noncommercial License 1.0](LICENSE) covers the software. See the [English translation](LICENSE_EN.md) and [licensing policy](LICENSE_POLICY_EN.md). Purchase the [GENSHI set on BOOTH](https://linkhub.booth.pm/items/9459342) before using the official tools commercially. The [research and artwork](media/LICENSE.md) are licensed separately under CC BY-NC 4.0.

You may independently implement the published theory in your own code, including commercial products that compete with GENSHI. No application, purchase or royalties are required. Optional credit is appreciated.

> Original concept and proposal for Conxel (概郭素) by LinkHUB.

Keep LinkHUB’s notices intact. The software license does not permit redistribution of the software or modified copies, or use of the names to imply official endorsement. Third-party works retain their own licenses.

The original Japanese repository briefly used Apache 2.0 for code and CC BY 4.0 for artwork on December 20, 2026. Later that day it switched to PolyForm Noncommercial 1.0.0 for code, CC BY-NC 4.0 for artwork and CC BY 4.0 for papers. The terms above describe this edition.

English edition of [ProjectLinkHUB’s Japanese source](https://github.com/ShironaLink/LinkHUB-Conxel/tree/77dd66143031093f0249e15fe6def2a9b9bc6009). The interface, texts, slide deck and comparison captions have been localized. Screen recordings of earlier tools retain their original interface.
