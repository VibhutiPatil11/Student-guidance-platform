import pandas as pd

from sklearn.ensemble import (
    RandomForestClassifier
)

from sklearn.preprocessing import (
    LabelEncoder
)

import joblib

df = pd.read_csv(
    "../datasets/career_dataset.csv"
)

interest_encoder = LabelEncoder()
career_encoder = LabelEncoder()

df["interest"] = (
    interest_encoder.fit_transform(
        df["interest"]
    )
)

df["career"] = (
    career_encoder.fit_transform(
        df["career"]
    )
)

X = df[
    [
        "assessment_score",
        "wellness_score",
        "interest"
    ]
]

y = df["career"]

model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

model.fit(X, y)

joblib.dump(
    model,
    "../models/career_model.pkl"
)

joblib.dump(
    interest_encoder,
    "../models/interest_encoder.pkl"
)

joblib.dump(
    career_encoder,
    "../models/career_encoder.pkl"
)

print(
    "Model Trained Successfully"
)