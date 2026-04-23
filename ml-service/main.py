from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import json
import logging

app = FastAPI(title="DARPAN ML Service")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EmissionPredictor:
    def __init__(self):
        self.model = LinearRegression()
        self.scaler = StandardScaler()
        self.is_trained = False

    def train(self, X, y):
        """Train the prediction model"""
        try:
            X_scaled = self.scaler.fit_transform(X)
            self.model.fit(X_scaled, y)
            self.is_trained = True
            logger.info("Model trained successfully")
        except Exception as e:
            logger.error(f"Training error: {e}")
            raise

    def predict(self, X):
        """Make predictions"""
        if not self.is_trained:
            raise ValueError("Model not trained")
        X_scaled = self.scaler.transform(X)
        return self.model.predict(X_scaled)

    def calculate_rmse(self, y_true, y_pred):
        """Calculate RMSE"""
        mse = np.mean((y_true - y_pred) ** 2)
        return np.sqrt(mse)

predictor = EmissionPredictor()

@app.get("/health")
def health():
    return {"status": "ok", "service": "DARPAN ML Service"}

@app.post("/train")
def train_model(data: dict):
    """Train emission prediction model"""
    try:
        # Extract features and target
        emissions_data = data.get("emissions", [])
        if len(emissions_data) < 10:
            raise ValueError("Need at least 10 data points for training")

        df = pd.DataFrame(emissions_data)
        
        # Prepare features (fuel, energy, waste)
        features = ['fuelConsumption', 'energyConsumption', 'wasteGenerated']
        X = df[features].fillna(0).values
        y = df['carbonEmissions'].fillna(0).values

        # Train model
        predictor.train(X, y)

        # Calculate accuracy metrics
        y_pred = predictor.predict(X)
        rmse = predictor.calculate_rmse(y, y_pred)
        r_squared = 1 - (np.sum((y - y_pred) ** 2) / np.sum((y - np.mean(y)) ** 2))

        return {
            "message": "Model trained successfully",
            "rmse": float(rmse),
            "r_squared": float(r_squared),
            "data_points": len(emissions_data),
        }
    except Exception as e:
        logger.error(f"Training error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/predict")
def predict_emissions(data: dict):
    """Predict future emissions"""
    try:
        if not predictor.is_trained:
            raise ValueError("Model not trained. Please train first.")

        # Get input features
        features = data.get("features", {})
        fuel = features.get("fuelConsumption", 0)
        energy = features.get("energyConsumption", 0)
        waste = features.get("wasteGenerated", 0)

        X_input = np.array([[fuel, energy, waste]])
        prediction = predictor.predict(X_input)[0]

        # Generate confidence interval
        lower_bound = prediction * 0.85
        upper_bound = prediction * 1.15

        return {
            "predicted_emissions": float(prediction),
            "confidence_interval": {
                "lower": float(lower_bound),
                "upper": float(upper_bound),
            },
            "unit": "tCO2e",
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/forecast")
def forecast_emissions(data: dict):
    """Forecast emissions for future months"""
    try:
        plant_id = data.get("plantId")
        months_ahead = data.get("months", 12)
        historical_data = data.get("data", [])

        if len(historical_data) < 10:
            raise ValueError("Need at least 10 historical data points")

        # Prepare time series data
        df = pd.DataFrame(historical_data)
        df['date'] = pd.to_datetime(df['date'])
        df = df.sort_values('date')

        # Extract emissions values
        emissions = df['carbonEmissions'].fillna(0).values
        X_train = np.arange(len(emissions)).reshape(-1, 1)
        y_train = emissions

        # Train time series model
        model = RandomForestRegressor(n_estimators=100, random_state=42)
        model.fit(X_train, y_train)

        # Generate forecast
        future_X = np.arange(len(emissions), len(emissions) + months_ahead).reshape(-1, 1)
        forecast = model.predict(future_X)

        # Create date range
        last_date = df['date'].iloc[-1]
        future_dates = [last_date + timedelta(days=30 * i) for i in range(1, months_ahead + 1)]

        predictions = [
            {
                "month": date.isoformat(),
                "predicted_value": float(value),
                "confidence_interval": {
                    "lower": float(value * 0.9),
                    "upper": float(value * 1.1),
                },
            }
            for date, value in zip(future_dates, forecast)
        ]

        return {
            "plant_id": plant_id,
            "forecast_type": "emissions",
            "predictions": predictions,
            "model_type": "RandomForest",
            "generated_at": datetime.now().isoformat(),
        }
    except Exception as e:
        logger.error(f"Forecast error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/suggest-reduction")
def suggest_reduction(plant_id: str):
    """AI-based suggestions for carbon reduction"""
    suggestions = [
        {
            "id": 1,
            "suggestion": "Switch to renewable energy sources",
            "potential_reduction": "25-30%",
            "cost_estimate": "High",
            "timeframe": "12-18 months",
        },
        {
            "id": 2,
            "suggestion": "Optimize equipment efficiency",
            "potential_reduction": "15-20%",
            "cost_estimate": "Medium",
            "timeframe": "6-12 months",
        },
        {
            "id": 3,
            "suggestion": "Implement energy audit and management system",
            "potential_reduction": "10-15%",
            "cost_estimate": "Low",
            "timeframe": "3-6 months",
        },
    ]
    return {
        "plant_id": plant_id,
        "suggestions": suggestions,
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
