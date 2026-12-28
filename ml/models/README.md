# Trained Model Artifacts (`ml/models/`)

- **Model artifact:** `acne_model.tflite` (**236,980 bytes / ~231.4 KB**, TFLite `TFL3` flatbuffer).
- **Runtime copy bundled inside mobile app:** `frontend/mobile/assets/acne_model.tflite` (identical file, bundled via `metro.config.js`).
- **Input / Output contract:**
  - Input: `160×160×3` `Float32` RGB pixels in `0..255` (normalization is baked in via a `rescaling` layer inside the graph).
  - Output: 3-class probabilities (`probs`) ordered as `['normal', 'whiteheads', 'blackheads']`.
- **Verified layer stack (inspected from TFL3 flatbuffer):**
  - `rescaling`
  - `conv2d` → `batch_normalization` → `Relu6`
  - 4 × (`separable_conv2d` → `batch_normalization` → `Relu6`) with 3 × `max_pooling2d`
  - `global_average_pooling2d`
  - Dense output layer `probs` (3 classes)
- **Evaluation metrics:** Add `metrics.json` (precision, recall, macro-F1, confusion matrix, baseline comparison) once exported from the original training notebook/script.
