# ML Dataset Notes (`ml/data/`)

Raw image datasets must **not** be committed to Git (GitHub rejects files over 100 MB, and `ml/data/raw/` is listed in `.gitignore`).

When adding the dataset documentation, include:
1. Dataset name, source URL, and licence.
2. Total image count and class distribution (`normal`, `whiteheads`, `blackheads`).
3. How face boxes and the 5 regional crops (`forehead`, `left cheek`, `right cheek`, `nose`, `chin`) were extracted.
4. Train / validation / test split ratios and random seed.
5. Any privacy, consent, or bias considerations.
6. A reproducible download script or step-by-step instructions.
