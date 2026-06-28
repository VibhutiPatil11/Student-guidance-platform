import joblib
import os

BASE_DIR = os.path.dirname(
    os.path.dirname(__file__)
)

ML_DIR = os.path.join(
    os.path.dirname(BASE_DIR),
    "ml",
    "models"
)

model = joblib.load(
    os.path.join(
        ML_DIR,
        "career_model.pkl"
    )
)

interest_encoder = joblib.load(
    os.path.join(
        ML_DIR,
        "interest_encoder.pkl"
    )
)

career_encoder = joblib.load(
    os.path.join(
        ML_DIR,
        "career_encoder.pkl"
    )
)


def predict_career(
    assessment_score,
    wellness_score,
    interest
):

    interest_encoded = (
        interest_encoder.transform(
            [interest]
        )[0]
    )

    prediction = model.predict(
        [[
            assessment_score,
            wellness_score,
            interest_encoded
        ]]
    )

    career = (
        career_encoder.inverse_transform(
            prediction
        )[0]
    )

    return career