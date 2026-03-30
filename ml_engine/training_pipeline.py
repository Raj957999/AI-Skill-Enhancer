"""
ML Training Pipeline — Automated skill gap detection model training
"""

import os
import json
import pickle
import logging
from datetime import datetime
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, accuracy_score
from sklearn.pipeline import Pipeline

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODEL_DIR = Path(os.getenv("ML_MODEL_PATH", "./ml_engine/models"))
MODEL_DIR.mkdir(parents=True, exist_ok=True)


class SkillGapDetector:
    """ML model to detect skill gaps from assessment data."""

    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoder = LabelEncoder()
        self.feature_names = []
        self.model_version = "1.0.0"
        self.model_path = MODEL_DIR / "skill_gap_detector.pkl"

    def prepare_features(self, assessment_data: list) -> pd.DataFrame:
        """Extract features from assessment records."""
        records = []
        for record in assessment_data:
            features = {
                "avg_score": record.get("avg_score", 0),
                "completion_rate": record.get("completion_rate", 0),
                "time_efficiency": record.get("time_efficiency", 1.0),
                "retry_count": record.get("retry_count", 0),
                "streak_days": record.get("streak_days", 0),
                "skill_count": record.get("skill_count", 0),
                "total_xp": record.get("total_xp", 0),
            }
            records.append(features)

        df = pd.DataFrame(records)
        self.feature_names = list(df.columns)
        return df

    def train(self, X: pd.DataFrame, y: list):
        """Train the skill gap detection model."""
        logger.info(f"Training SkillGapDetector with {len(X)} samples...")

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

        self.model = Pipeline([
            ("scaler", StandardScaler()),
            ("classifier", GradientBoostingClassifier(n_estimators=100, max_depth=5, random_state=42)),
        ])

        self.model.fit(X_train, y_train)
        y_pred = self.model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)

        logger.info(f"Model Accuracy: {accuracy:.4f}")
        logger.info(f"\n{classification_report(y_test, y_pred)}")

        cv_scores = cross_val_score(self.model, X, y, cv=5)
        logger.info(f"Cross-validation: {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")

        return {"accuracy": accuracy, "cv_mean": cv_scores.mean(), "cv_std": cv_scores.std()}

    def predict(self, features: dict) -> dict:
        """Predict skill gap level for a user."""
        if self.model is None:
            self.load()
        df = pd.DataFrame([features])
        for col in self.feature_names:
            if col not in df.columns:
                df[col] = 0
        df = df[self.feature_names]
        prediction = self.model.predict(df)[0]
        probabilities = self.model.predict_proba(df)[0]
        return {
            "skill_gap_level": prediction,
            "confidence": float(max(probabilities)),
            "probabilities": {cls: float(prob) for cls, prob in zip(self.model.classes_, probabilities)},
        }

    def save(self):
        """Save trained model to disk."""
        if self.model is None:
            raise ValueError("Model not trained yet")
        model_data = {
            "model": self.model,
            "feature_names": self.feature_names,
            "version": self.model_version,
            "trained_at": datetime.now().isoformat(),
        }
        with open(self.model_path, "wb") as f:
            pickle.dump(model_data, f)
        logger.info(f"Model saved to {self.model_path}")

    def load(self):
        """Load model from disk."""
        if not self.model_path.exists():
            logger.warning("No trained model found. Using mock predictions.")
            return False
        with open(self.model_path, "rb") as f:
            data = pickle.load(f)
        self.model = data["model"]
        self.feature_names = data["feature_names"]
        self.model_version = data.get("version", "unknown")
        logger.info(f"Model loaded (v{self.model_version})")
        return True


class TrainingPipeline:
    """End-to-end automated ML training pipeline."""

    def __init__(self):
        self.detector = SkillGapDetector()
        self.results = {}

    def collect_data(self, supabase_client=None) -> pd.DataFrame:
        """Collect training data from Supabase."""
        logger.info("Collecting training data...")

        if supabase_client:
            try:
                users = supabase_client.table("users").select("id, total_xp, level, streak_days").execute()
                assessments = supabase_client.table("assessments").select("user_id, score, status").eq("status", "completed").execute()

                df_users = pd.DataFrame(users.data) if users.data else pd.DataFrame()
                df_assess = pd.DataFrame(assessments.data) if assessments.data else pd.DataFrame()

                if not df_users.empty and not df_assess.empty:
                    agg = df_assess.groupby("user_id").agg(avg_score=("score", "mean"), completion_rate=("status", "count")).reset_index()
                    merged = df_users.merge(agg, left_on="id", right_on="user_id", how="left").fillna(0)
                    return merged
            except Exception as e:
                logger.error(f"Failed to fetch from Supabase: {e}")

        return self._generate_synthetic_data()

    def _generate_synthetic_data(self) -> pd.DataFrame:
        """Generate synthetic training data for demonstration."""
        logger.info("Generating synthetic training data...")
        np.random.seed(42)
        n = 500

        data = {
            "avg_score": np.random.beta(5, 2, n) * 100,
            "completion_rate": np.random.beta(4, 2, n),
            "time_efficiency": np.random.lognormal(0, 0.5, n),
            "retry_count": np.random.poisson(2, n),
            "streak_days": np.random.exponential(7, n).astype(int),
            "skill_count": np.random.randint(1, 20, n),
            "total_xp": np.random.exponential(1000, n).astype(int),
        }
        df = pd.DataFrame(data)

        conditions = [
            (df["avg_score"] < 40) | (df["completion_rate"] < 0.3),
            (df["avg_score"] >= 40) & (df["avg_score"] < 70) & (df["completion_rate"] >= 0.3),
        ]
        choices = ["high_gap", "medium_gap"]
        df["gap_level"] = np.select(conditions, choices, default="low_gap")
        return df

    def preprocess(self, df: pd.DataFrame):
        """Preprocess data for training."""
        logger.info("Preprocessing data...")
        feature_cols = ["avg_score", "completion_rate", "time_efficiency", "retry_count", "streak_days", "skill_count", "total_xp"]
        available = [c for c in feature_cols if c in df.columns]
        X = df[available].fillna(0)
        y = df["gap_level"].tolist() if "gap_level" in df.columns else ["low_gap"] * len(df)
        return X, y

    def run(self, supabase_client=None) -> dict:
        """Execute the full training pipeline."""
        logger.info("=== ML Training Pipeline Started ===")
        start = datetime.now()

        df = self.collect_data(supabase_client)
        X, y = self.preprocess(df)
        metrics = self.detector.train(X, y)
        self.detector.save()

        duration = (datetime.now() - start).total_seconds()
        self.results = {
            "status": "success",
            "samples_processed": len(df),
            "training_metrics": metrics,
            "duration_seconds": duration,
            "model_version": self.detector.model_version,
            "trained_at": datetime.now().isoformat(),
        }

        logger.info(f"=== Pipeline Complete in {duration:.1f}s ===")
        return self.results


if __name__ == "__main__":
    pipeline = TrainingPipeline()
    results = pipeline.run()
    print(json.dumps(results, indent=2))
