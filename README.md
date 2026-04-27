# ML Evaluator

A basic machine learning evaluator built with:

- `FastAPI` backend for model evaluation APIs
- `Next.js` frontend for uploading files and viewing results
- `SQLite` for storing evaluation history

This app lets you upload a serialized scikit-learn model (`.pkl`) and a dataset (`.csv` with a `label` column), then computes evaluation metrics for classification or regression.

## Features

- Upload model and dataset from a web UI
- Run classification or regression evaluations
- View evaluation metrics on a results page
- See past runs in an evaluation history table
- Delete old evaluation records

## Screenshots

### New Evaluation

![New Evaluation](screenshots/new_eval.png)

### Results

![Results](screenshots/results.png)

### History

![History](screenshots/history.png)

## Project Structure

```text
ml_evaluator/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── routers/
│   │   └── evaluations.py
│   └── services/
│       └── evaluator.py
├── frontend/
│   ├── app/
│   ├── components/
│   └── lib/
└── README.md
```

## Requirements

- Python `3.10+` (recommended: `3.12`)
- Node.js `18+`
- npm

## Backend Setup (FastAPI)

From repo root:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\uvicorn main:app --reload --port 8000
```

Backend URLs:

- API root: `http://localhost:8000`
- Swagger docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

## Frontend Setup (Next.js)

From repo root:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL:

- App: `http://localhost:3000`

The frontend is configured to forward backend requests through `next.config.ts`:

- `/api/backend/*` -> `http://localhost:8000/*`

## API Endpoints

### `POST /evaluations`

Runs an evaluation and saves the result.

Form-data fields:

- `name` (string)
- `task_type` (`classification` | `regression`)
- `model_file` (`.pkl`)
- `dataset` (`.csv`, must include `label` column)

### `GET /evaluations`

Returns all saved evaluations (newest first).

### `GET /evaluations/{id}`

Returns full details for one evaluation.

### `DELETE /evaluations/{id}`

Deletes an evaluation entry.

## Metrics Returned

### Classification

- Accuracy
- Precision
- Recall
- F1 score
- Confusion matrix
- ROC AUC (when available for binary classification)

### Regression

- MSE
- MAE
- R²

## Quick Test Data (Optional)

Use this script to generate a sample model and dataset:

```python
import joblib
import pandas as pd
from sklearn.datasets import load_iris
from sklearn.ensemble import RandomForestClassifier

X, y = load_iris(return_X_y=True, as_frame=True)
df = X.copy()
df["label"] = y

model = RandomForestClassifier().fit(X, y)
joblib.dump(model, "model.pkl")
df.to_csv("dataset.csv", index=False)
```

Then upload `model.pkl` and `dataset.csv` from the frontend at `http://localhost:3000/evaluations/new`.

## Notes

- Database file is created automatically at `backend/ml_evaluator.db`.
- Uploaded files are processed in-memory and not persisted as files.
- Max upload size is currently set to 50 MB per file in the backend route.
