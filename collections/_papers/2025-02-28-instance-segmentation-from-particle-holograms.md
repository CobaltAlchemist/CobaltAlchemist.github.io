---
layout: paper
title: "Instance Segmentation from Particle Holograms"
date: 2025-02-28
print: https://iopscience.iop.org/article/10.1088/1361-6501/adb50f
preprint: https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4960633
citation: Senger, C., & Hong, J. (2025). Instance segmentation from particle holograms. Measurement Science and Technology, 36(3), 035211. https://doi.org/10.1088/1361-6501/adb50f
bibtex: |
    @article{Senger_2025,
    doi = {10.1088/1361-6501/adb50f},
    url = {https://dx.doi.org/10.1088/1361-6501/adb50f},
    year = {2025},
    month = {feb},
    publisher = {IOP Publishing},
    volume = {36},
    number = {3},
    pages = {035211},
    author = {Senger, Corey and Hong, Jiarong},
    title = {Instance segmentation from particle holograms},
    journal = {Measurement Science and Technology},
    abstract = {Holographic microscopy has emerged as a low-cost and highly compact technique for 3D imaging of microscopic particles in suspension. However, its broad application is largely limited by the inclusion of multiple steps in extracting the particles from the hologram image, which can be computationally expensive and often involves human intervention. We introduce HoloDINO, a transformative model that leverages instance segmentation for streamlined, end-to-end particle detection and contour extraction. By pre-training a data-intensive transformer model on synthetic particle contours and fine-tuning it on experimental data, our approach demonstrates robust performance across synthetic holograms of varying particle concentration, morphology, and optical properties, as well as experimental holograms of dental aerosols and water spray droplets. HoloDINO surpasses conventional methods, which typically involve multiple steps—such as reconstruction, autofocusing, and segmentation—by consolidating these into a single, efficient process that delivers precise morphological data for each particle in one forward pass. This advancement not only facilitates real-time applications but also significantly enhances the generalization capabilities across diverse settings, paving the way for broader adoption of holography in particle analysis.}
    }
image: /assets/images/papers/isfph.png
venue: Measurement Science and Technology
authors: Corey Senger, Jiarong Hong
license: Open access, CC BY 4.0
image-caption: A sample from the synthetic training set, with the generated particle outlines in yellow. Figure 2 of the paper.
abstract: >-
    Holographic microscopy has emerged as a low-cost and highly compact technique for 3D imaging of microscopic particles in suspension. However, its broad application is largely limited by the inclusion of multiple steps in extracting the particles from the hologram image, which can be computationally expensive and often involves human intervention. We introduce HoloDINO, a transformative model that leverages instance segmentation for streamlined, end-to-end particle detection and contour extraction. By pre-training a data-intensive transformer model on synthetic particle contours and fine-tuning it on experimental data, our approach demonstrates robust performance across synthetic holograms of varying particle concentration, morphology, and optical properties, as well as experimental holograms of dental aerosols and water spray droplets. HoloDINO surpasses conventional methods, which typically involve multiple steps—such as reconstruction, autofocusing, and segmentation—by consolidating these into a single, efficient process that delivers precise morphological data for each particle in one forward pass. This advancement not only facilitates real-time applications but also significantly enhances the generalization capabilities across diverse settings, paving the way for broader adoption of holography in particle analysis.
publisher-icon: https://physicsworld.com/wp-content/uploads/2020/12/IOP-logo.jpg
---

Holographic microscopes are cheap and compact, but getting particle sizes and shapes out of a hologram normally takes several steps: reconstruct the image at many depths, find where each particle is in focus, then segment it. That pipeline is slow and usually needs hand tuning.

HoloDINO replaces it with a single pass through one neural network. Given a raw hologram, it returns each particle's in-focus outline, a bounding box and a confidence score directly. As far as we know, this is the first use of instance segmentation on particle holograms.

## Key results

On experimental holograms, the fine-tuned model reaches an F1 score of 0.92 on dental aerosol particles and 0.96 on water spray droplets, with sizing errors of 0.5% and 2.9%.

| Dataset | Model | F1 | Recall | Precision | Sizing error |
|---|---|---|---|---|---|
| Synthetic, low concentration | Pre-trained | 0.991 | 0.989 | 0.993 | 0.027 |
| Synthetic, high concentration | Pre-trained | 0.953 | 0.912 | 0.997 | 0.048 |
| Dental particles | Fine-tuned | 0.923 | 0.908 | 0.940 | 0.005 |
| Water droplets | Fine-tuned | 0.955 | 0.962 | 0.949 | 0.029 |

It is also faster than the usual detect-then-reconstruct approach. HoloDINO takes 80 ms per hologram on an RTX 4090, compared with roughly 975 ms for a YOLOv5 detector followed by reconstructing each of about ten particles.

The bounding-box method tends to merge laterally adjacent particles whose interference patterns overlap, or to mistake background fringes for particles. HoloDINO separates them.

{% include figure.html cols=1 url="/assets/images/papers/holodino-vs-yolo.jpg" description="The YOLO-based bounding-box method (a, c) against HoloDINO (b, d), on dental particles (a, b) and water droplets (c, d). Figure 6 of the paper." %}

## How it works

HoloDINO is a modified MaskDINO: a ResNet backbone, a transformer encoder and decoder, and a mask head. The backbone uses spatially separable convolutions, which suit the ring-shaped fringes in holograms.

{% include figure.html cols=1 url="/assets/images/papers/holodino-architecture.jpg" description="The flow of data through HoloDINO, from input hologram to particle outlines, bounding boxes and scores. Figure 1 of the paper." %}

Most of the training data is synthetic: about 3.2 million generated holograms against 16 thousand experimental ones. FakeHolo, our hologram synthesizer, produces holograms with random particle outlines, depths, refractive indices and laser wavelengths, and serves them from a rolling buffer so data generation never blocks training. Each training hologram is also numerically refocused to different depths, so the model sees the same particles at many focal planes.

A short fine-tune on hand-labelled experimental holograms then closes the gap between synthetic and real images. Optional post-processing merges predictions from several reconstructed depths, filters out streak artifacts by shape, and dilates outlines to offset a tendency to undersize particles.

## Limitations

The synthesizer cannot yet represent complex particles such as single-celled or multicellular organisms. And at 10 to 12.5 frames per second on one RTX 4090, inference is not yet fast enough for real-time video.

Figures are reproduced from the published paper, © 2025 the authors, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
{: .meta}
