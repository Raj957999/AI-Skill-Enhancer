"""
Data Processor — Feature engineering and preprocessing for ML pipeline
"""

import pandas as pd
import numpy as np
from typing import Tuple
import logging

logger = logging.getLogger(__name__)


class DataProcessor:
    """Cleans and engineers features from raw user learning data."""

    def __init__(self):
        self.feature_columns = [
            "avg_score", "completion_rate", "time_efficiency",
            "retry_count", "streak_days", "skill_count", "total_xp",
        ]

    def process(self, raw_data: pd.DataFrame) -> pd.DataFrame:
        """Full preprocessing pipeline."""
        logger.info(f"Processing {len(raw_data)} records...")
        df = raw_data.copy()
        df = self._handle_missing(df)
        df = self._engineer_features(df)
        df = self._normalize_scores(df)
        df = self._add_derived_features(df)
        logger.info(f"Processing complete. Shape: {df.shape}")
        return df

    def _handle_missing(self, df: pd.DataFrame) -> pd.DataFrame:
        """Handle missing values intelligently."""
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        df[numeric_cols] = df[numeric_cols].fillna(df[numeric_cols].median())
        return df

    def _engineer_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Create new features from existing columns."""
        # XP per day (productivity metric)
        if "total_xp" in df.columns and "streak_days" in df.columns:
            df["xp_per_day"] = df.apply(
                lambda r: r["total_xp"] / max(r["streak_days"], 1), axis=1
            )

        # Score trend approximation
        if "avg_score" in df.columns:
            df["score_tier"] = pd.cut(
                df["avg_score"],
                bins=[0, 40, 65, 80, 100],
                labels=["low", "medium", "high", "expert"],
                include_lowest=True,
            )

        # Engagement score
        if all(c in df.columns for c in ["completion_rate", "streak_days", "retry_count"]):
            df["engagement_score"] = (
                df["completion_rate"] * 0.4
                + df["streak_days"].clip(0, 30) / 30 * 0.4
                + (1 / (df["retry_count"].clip(1, 10))) * 0.2
            )

        return df

    def _normalize_scores(self, df: pd.DataFrame) -> pd.DataFrame:
        """Normalize numeric features to 0-1 range."""
        normalize_cols = ["avg_score", "total_xp", "xp_per_day"]
        for col in normalize_cols:
            if col in df.columns:
                col_min = df[col].min()
                col_max = df[col].max()
                if col_max > col_min:
                    df[f"{col}_norm"] = (df[col] - col_min) / (col_max - col_min)
        return df

    def _add_derived_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add boolean / categorical derived features."""
        if "completion_rate" in df.columns:
            df["is_consistent_learner"] = (df["completion_rate"] >= 0.7).astype(int)
        if "streak_days" in df.columns:
            df["has_strong_streak"] = (df["streak_days"] >= 7).astype(int)
        return df

    def get_feature_matrix(self, df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.Series]:
        """Return X (features) and y (labels) for model training."""
        available = [c for c in self.feature_columns if c in df.columns]
        X = df[available].fillna(0)
        y = df["gap_level"] if "gap_level" in df.columns else pd.Series(["low_gap"] * len(df))
        return X, y
