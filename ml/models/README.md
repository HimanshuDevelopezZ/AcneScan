# Trained Model Artifacts (`ml/models/`)

- **Bundled runtime artifact:** `frontend/mobile/assets/acne_model.tflite` (~237 KB, input shape `160×160×3` Float32 RGB in `0..255`, 3 output logits/probabilities for `['normal', 'whiteheads', 'blackheads']`).
- **Evaluation metrics:** Add `metrics.json` (accuracy, precision, recall, macro-F1, confusion matrix, baseline comparison) once exported from the training script.
