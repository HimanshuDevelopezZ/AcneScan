# AcneScan — Machine Learning (`ml/`)

This directory holds the **offline training, data preparation, evaluation, and TFLite export** code for the AcneScan skin classifier. The runtime model used inside the mobile app is already committed at:

```text
frontend/mobile/assets/acne_model.tflite   (~237 KB)
```

> **Training / serving separation:** Keep notebooks, raw dataset download scripts, training scripts, and evaluation reports in `ml/`. Keep only the exported `.tflite` artifact inside `frontend/mobile/assets/` so the Expo app bundles cleanly offline.

## Directory Structure

```text
ml/
├── notebooks/        # Exploratory analysis & training notebooks
├── src/              # Python training, evaluation, and TFLite export scripts
├── data/             # Dataset documentation, download script, or small sample only (raw data gitignored)
├── models/           # Exported metrics JSON & model notes
└── requirements.txt  # Pinned Python dependencies for reproducibility
```

## Status

Training scripts, dataset metadata, and evaluation metrics will be added here once shared. See section 6.9 of [`docs/06-MODULES-OF-THE-SYSTEM.md`](../docs/06-MODULES-OF-THE-SYSTEM.md) for the exact items needed to complete the ML module documentation.
