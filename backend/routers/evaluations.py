import json
from typing import Literal

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from database import get_db
from models import Evaluation
from schemas import EvaluationResult, EvaluationSummary
from services.evaluator import EvaluationError, evaluate

router = APIRouter(prefix="/evaluations", tags=["evaluations"])

MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB


async def _read_upload(upload: UploadFile, label: str) -> bytes:
    data = await upload.read()
    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail=f"{label} exceeds 50 MB limit.")
    return data


@router.post("", response_model=EvaluationResult, status_code=201)
async def create_evaluation(
    name: str = Form(...),
    task_type: Literal["classification", "regression"] = Form(...),
    uploaded_model: UploadFile = File(..., alias="model_file"),
    dataset: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    model_bytes = await _read_upload(uploaded_model, "Model file")
    csv_bytes = await _read_upload(dataset, "Dataset")

    try:
        metrics = evaluate(model_bytes, csv_bytes, task_type)
    except EvaluationError as e:
        raise HTTPException(status_code=422, detail=str(e)) from e

    db_eval = Evaluation(name=name, task_type=task_type, **metrics)
    db.add(db_eval)
    db.commit()
    db.refresh(db_eval)

    return _to_result(db_eval)


@router.get("", response_model=list[EvaluationSummary])
def list_evaluations(db: Session = Depends(get_db)):
    rows = db.query(Evaluation).order_by(Evaluation.created_at.desc()).all()
    return rows


@router.get("/{evaluation_id}", response_model=EvaluationResult)
def get_evaluation(evaluation_id: int, db: Session = Depends(get_db)):
    row = db.get(Evaluation, evaluation_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Evaluation not found.")
    return _to_result(row)


@router.delete("/{evaluation_id}", status_code=204)
def delete_evaluation(evaluation_id: int, db: Session = Depends(get_db)):
    row = db.get(Evaluation, evaluation_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Evaluation not found.")
    db.delete(row)
    db.commit()


def _to_result(row: Evaluation) -> EvaluationResult:
    return EvaluationResult(
        id=row.id,
        name=row.name,
        task_type=row.task_type,
        num_samples=row.num_samples,
        created_at=row.created_at,
        accuracy=row.accuracy,
        precision=row.precision,
        recall=row.recall,
        f1=row.f1,
        roc_auc=row.roc_auc,
        mse=row.mse,
        mae=row.mae,
        r2=row.r2,
        confusion_matrix=json.loads(row.confusion_matrix) if row.confusion_matrix else None,
        class_labels=json.loads(row.class_labels) if row.class_labels else None,
    )
