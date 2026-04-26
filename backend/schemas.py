from datetime import datetime

from pydantic import BaseModel


class EvaluationResult(BaseModel):
    id: int
    name: str
    task_type: str
    num_samples: int
    created_at: datetime

    # Classification metrics
    accuracy: float | None = None
    precision: float | None = None
    recall: float | None = None
    f1: float | None = None
    roc_auc: float | None = None
    confusion_matrix: list[list[int]] | None = None
    class_labels: list[str] | None = None

    # Regression metrics
    mse: float | None = None
    mae: float | None = None
    r2: float | None = None

    model_config = {"from_attributes": True}


class EvaluationSummary(BaseModel):
    id: int
    name: str
    task_type: str
    num_samples: int
    created_at: datetime
    accuracy: float | None = None
    f1: float | None = None
    r2: float | None = None

    model_config = {"from_attributes": True}
