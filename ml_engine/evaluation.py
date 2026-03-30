"""
Model Evaluation — Evaluate trained models before deployment
"""

import numpy as np
import logging
from sklearn.metrics import (
    accuracy_score, f1_score, precision_score,
    recall_score, classification_report, confusion_matrix,
)
import json

logger = logging.getLogger(__name__)


class ModelEvaluator:
    """Evaluate ML model performance with detailed metrics."""

    def __init__(self, model, threshold: float = 0.80):
        self.model = model
        self.threshold = threshold
        self.metrics: dict = {}

    def evaluate(self, X_test, y_test) -> dict:
        """Run full evaluation suite."""
        logger.info("Running model evaluation...")

        y_pred = self.model.predict(X_test)

        self.metrics = {
            "accuracy": accuracy_score(y_test, y_pred),
            "f1_macro": f1_score(y_test, y_pred, average="macro", zero_division=0),
            "f1_weighted": f1_score(y_test, y_pred, average="weighted", zero_division=0),
            "precision": precision_score(y_test, y_pred, average="macro", zero_division=0),
            "recall": recall_score(y_test, y_pred, average="macro", zero_division=0),
            "classification_report": classification_report(y_test, y_pred, output_dict=True),
            "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
        }

        logger.info(f"Accuracy: {self.metrics['accuracy']:.4f}")
        logger.info(f"F1 (Macro): {self.metrics['f1_macro']:.4f}")

        return self.metrics

    def passes_threshold(self) -> bool:
        """Check if model meets deployment quality threshold."""
        if not self.metrics:
            raise ValueError("Run evaluate() before checking threshold")
        passes = self.metrics["accuracy"] >= self.threshold
        status = "✅ PASSES" if passes else "❌ FAILS"
        logger.info(f"Deployment threshold ({self.threshold:.0%}): {status} ({self.metrics['accuracy']:.4f})")
        return passes

    def get_report(self) -> str:
        """Return a formatted evaluation report string."""
        if not self.metrics:
            return "No evaluation run yet."
        return (
            f"Model Evaluation Report\n"
            f"{'='*40}\n"
            f"Accuracy:       {self.metrics['accuracy']:.4f}\n"
            f"F1 (Macro):     {self.metrics['f1_macro']:.4f}\n"
            f"F1 (Weighted):  {self.metrics['f1_weighted']:.4f}\n"
            f"Precision:      {self.metrics['precision']:.4f}\n"
            f"Recall:         {self.metrics['recall']:.4f}\n"
            f"{'='*40}\n"
            f"Deployment Ready: {'YES' if self.passes_threshold() else 'NO'}\n"
        )

    def save_report(self, path: str = "./ml_engine/models/evaluation_report.json"):
        """Save evaluation metrics to JSON."""
        import os
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w") as f:
            json.dump(self.metrics, f, indent=2, default=str)
        logger.info(f"Evaluation report saved to {path}")
