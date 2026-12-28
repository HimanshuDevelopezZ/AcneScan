# 1. Introduction

## 1.1 Background

Non-inflammatory acne patterns such as **whiteheads** and **blackheads** are among the most common everyday skin concerns, especially for students and young adults. While severe or persistent dermatological conditions require in-person evaluation by a dermatologist, most people first look for quick, calm, and private feedback before booking a clinic visit.

Existing mobile skin-screening apps commonly upload close-up facial photos to remote cloud servers for analysis. That design creates three practical concerns: **privacy risk** (sensitive facial images leave the user's phone), **network dependency** (scans fail without mobile data or Wi-Fi), and **commercial bias** (many apps push branded product purchases immediately after displaying a score).

## 1.2 Purpose of the Project

**AcneScan** is an offline-first mobile application built with Expo and React Native that performs acne pattern screening **entirely on the user's device** using a lightweight TensorFlow Lite model (`acne_model.tflite`, ~237 KB). It helps users capture a well-lit front-facing photo, validates image clarity before running inference, evaluates five facial regions for non-inflammatory acne patterns (`whiteheads`, `blackheads`, or `normal`), and pairs the result with neutral, product-free skincare guidance.

The application is strictly scoped as a **general skincare screening and awareness tool**, not a medical diagnostic device. Every result and tips screen clearly displays a medical disclaimer and offers quick access to dermatologist contact options when professional evaluation is appropriate.

## 1.3 Overview of the System

AcneScan is a single-user, offline mobile application with no backend server and no cloud database:

- **End users (Guest or named local profile)** can jump straight in offline as a guest or enter a name/email locally to personalize the greeting.
- **Guided photo capture** provides a breathing oval guide, front/back camera switching, torch toggle, gallery import, and real-time ML face-alignment feedback in native development builds (`react-native-vision-camera-face-detector`).
- **On-device AI screening** normalizes EXIF orientation, rejects dark or flat/covered photos via a luminance clarity gate, crops five standardized facial zones (forehead, left cheek, right cheek, nose, and chin), runs `acne_model.tflite` on each crop, and averages predictions into a single verdict with region highlights.
- **Self-care & follow-up tools** include a local scan history list, a five-option skin-type selector that tailors skincare tips, and a sample dermatologist directory with one-tap Call and Google Maps links.

## 1.4 Intended Audience

This document is prepared for:

- **Project guides and evaluators** reviewing the architecture, design decisions, implementation quality, and scope of the capstone submission.
- **Future developers** who may extend AcneScan with persistent local storage (such as SQLite), real clinic APIs, or an expanded dermatological model.
- **General readers** seeking a clear, honest explanation of how on-device image screening is engineered without cloud dependencies.

## 1.5 Organisation of This Document

| Section | Title | What it covers |
|---|---|---|
| 1 | Introduction | Background, purpose, system overview, and audience |
| 2 | Project Definition | Problem statement, objectives, scope, assumptions, and deliverables |
| 3 | Project Profile | Key project facts at a glance |
| 4 | Tools and Technology | Technology stack with justification, tools, requirements, and build/deployment |
| 5 | Feasibility Study | Technical, economic, operational, schedule, legal/ethical feasibility, and risks |
| 6 | Modules of the System | Functional modules, internal contracts, and the ML module |
| 7 | Features of the System | User-facing features, privacy/security measures, and known gaps |
| 8 | Users of the System | User roles, permissions matrix, and expected usage |
| 9 | Architecture Diagram | System architecture, ML pipeline, and Architecture Decision Records (ADRs) |
| 10 | UML Diagrams | Class/type, use case, sequence, and activity diagrams |
| 11 | Database Design | Storage choice justification, logical ER diagram, and data dictionary |
| 12 | GUI Design | Mobile screen wireframes, states, and validation rules |
| 13 | MIS Reports Design | Local summary and progress report designs |
| 14 | Conclusion and Future Scope | Summary, objectives achieved, testing, limitations, future scope, and learnings |
