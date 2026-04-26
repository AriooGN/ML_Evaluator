import io
import json

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    mean_absolute_error,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
    roc_auc_score,
)


class EvaluationError(Exception):
    # Domain-specific error so API layer can return clean 4xx responses.
    pass


def load_model(model_bytes: bytes):
    # Deserialize a model from uploaded bytes (expected: joblib/pickle format).
    try:
        # Wrap raw bytes in an in-memory stream for joblib.load().
        return joblib.load(io.BytesIO(model_bytes))
    except Exception as e:
        raise EvaluationError(f"Failed to load model: {e}") from e


def load_dataset(csv_bytes: bytes) -> pd.DataFrame:
    # Parse uploaded CSV bytes into a DataFrame.
    try:
        df = pd.read_csv(io.BytesIO(csv_bytes))
    except Exception as e:
        raise EvaluationError(f"Failed to parse CSV: {e}") from e

    # Enforce contract: ground-truth target values must be in `label`.
    if "label" not in df.columns:
        raise EvaluationError(
            "Dataset must contain a 'label' column with ground-truth values."
        )
    return df


def run_classification(model, df: pd.DataFrame) -> dict:
    # Features are all columns except label; y_true is the target column.
    X = df.drop(columns=["label"])
    y_true = df["label"].values

    try:
        # Generate class predictions with the loaded model.
        y_pred = model.predict(X)
    except Exception as e:
        raise EvaluationError(f"Model prediction failed: {e}") from e

    # Build stable label ordering for display + matrix indexing.
    labels = sorted(list(map(str, np.unique(y_true))))
    # Pick averaging strategy for precision/recall/F1.
    is_binary = len(labels) == 2
    average = "binary" if is_binary else "weighted"

    metrics: dict = {
        # Fraction of correct predictions.
        "accuracy": float(accuracy_score(y_true, y_pred)),
        # Of predicted positives, how many are correct.
        "precision": float(precision_score(y_true, y_pred, average=average, zero_division=0)),
        # Of actual positives, how many were found.
        "recall": float(recall_score(y_true, y_pred, average=average, zero_division=0)),
        # Harmonic mean of precision and recall.
        "f1": float(f1_score(y_true, y_pred, average=average, zero_division=0)),
        # Per-class counts: rows=true class, cols=predicted class.
        "confusion_matrix": confusion_matrix(y_true, y_pred).tolist(),
        # Human-readable class labels used alongside confusion matrix.
        "class_labels": labels,
    }

    # ROC AUC requires binary targets + probability scores.
    if is_binary and hasattr(model, "predict_proba"):
        try:
            # Probability of positive class (column index 1).
            y_prob = model.predict_proba(X)[:, 1]
            # Ranking quality across thresholds.
            metrics["roc_auc"] = float(roc_auc_score(y_true, y_prob))
        except Exception:
            # Some models expose predict_proba but fail for specific inputs.
            pass

    return metrics


def run_regression(model, df: pd.DataFrame) -> dict:
    # Features are all columns except label; cast target to numeric.
    X = df.drop(columns=["label"])
    y_true = df["label"].values.astype(float)

    try:
        # Generate continuous predictions.
        y_pred = model.predict(X)
    except Exception as e:
        raise EvaluationError(f"Model prediction failed: {e}") from e

    return {
        # Mean squared error (penalizes larger errors more).
        "mse": float(mean_squared_error(y_true, y_pred)),
        # Mean absolute error (average absolute distance).
        "mae": float(mean_absolute_error(y_true, y_pred)),
        # Coefficient of determination (variance explained).
        "r2": float(r2_score(y_true, y_pred)),
    }


def evaluate(model_bytes: bytes, csv_bytes: bytes, task_type: str) -> dict:
    # End-to-end entry point used by the API route.
    model = load_model(model_bytes)
    df = load_dataset(csv_bytes)

    # Dispatch to task-specific evaluator.
    if task_type == "classification":
        results = run_classification(model, df)
    elif task_type == "regression":
        results = run_regression(model, df)
    else:
        raise EvaluationError(f"Unknown task_type '{task_type}'. Use 'classification' or 'regression'.")

    # Always return sample count so UI can show dataset size.
    results["num_samples"] = len(df)

    # Store nested structures as JSON strings for SQLite text columns.
    if "confusion_matrix" in results:
        results["confusion_matrix"] = json.dumps(results["confusion_matrix"])
    if "class_labels" in results:
        results["class_labels"] = json.dumps(results["class_labels"])

    return results
