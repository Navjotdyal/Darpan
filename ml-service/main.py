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
        self.models = {
            "carbonEmissions": LinearRegression(),
            "noxEmissions": LinearRegression(),
            "soxEmissions": LinearRegression(),
            "electricity": LinearRegression()
        }
        self.scalers = {
            "carbonEmissions": StandardScaler(),
            "noxEmissions": StandardScaler(),
            "soxEmissions": StandardScaler(),
            "electricity": StandardScaler()
        }
        self.is_trained = False
        self.metrics_trained = {
            "carbonEmissions": False,
            "noxEmissions": False,
            "soxEmissions": False,
            "electricity": False
        }

    def train(self, X, y, metric="carbonEmissions"):
        """Train the prediction model for a specific metric"""
        try:
            X_scaled = self.scalers[metric].fit_transform(X)
            self.models[metric].fit(X_scaled, y)
            self.metrics_trained[metric] = True
            if metric == "carbonEmissions":
                self.is_trained = True
            logger.info(f"Model for {metric} trained successfully")
        except Exception as e:
            logger.error(f"Training error for {metric}: {e}")
            raise

    def predict(self, X, metric="carbonEmissions"):
        """Make predictions for a specific metric"""
        if not self.metrics_trained[metric]:
            raise ValueError(f"Model for {metric} not trained")
        X_scaled = self.scalers[metric].transform(X)
        return self.models[metric].predict(X_scaled)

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
    """Train emission prediction models"""
    try:
        emissions_data = data.get("emissions", [])
        if len(emissions_data) < 2:
            raise ValueError("Need at least 2 data points for training")

        df = pd.DataFrame(emissions_data)
        
        # Prepare features (fuel, energy, waste)
        features = ['fuelConsumption', 'energyConsumption', 'wasteGenerated']
        for feat in features:
            if feat not in df.columns:
                df[feat] = 0
        
        X = df[features].fillna(0).values
        
        metrics = ['carbonEmissions', 'noxEmissions', 'soxEmissions', 'electricity']
        results = {}
        
        for metric in metrics:
            target_col = metric
            if metric == 'electricity':
                # handle nested or flat electricity values
                if 'electricity' not in df.columns and 'energyConsumption' in df.columns:
                    try:
                        df['electricity'] = df['energyConsumption'].apply(
                            lambda x: x.get('electricity', {}).get('value', 0) if isinstance(x, dict) else 0
                        )
                    except Exception:
                        df['electricity'] = 0
                elif 'electricity' not in df.columns:
                    df['electricity'] = 0
            elif metric == 'noxEmissions':
                if 'noxEmissions' not in df.columns and 'nox' in df.columns:
                    df['noxEmissions'] = df['nox']
                elif 'noxEmissions' not in df.columns:
                    df['noxEmissions'] = 0
            elif metric == 'soxEmissions':
                if 'soxEmissions' not in df.columns and 'sox' in df.columns:
                    df['soxEmissions'] = df['sox']
                elif 'soxEmissions' not in df.columns:
                    df['soxEmissions'] = 0

            if target_col not in df.columns:
                df[target_col] = 0

            y = df[target_col].fillna(0).values
            predictor.train(X, y, metric)

            y_pred = predictor.predict(X, metric)
            rmse = predictor.calculate_rmse(y, y_pred)
            
            y_var = np.sum((y - np.mean(y)) ** 2)
            r_squared = 1 - (np.sum((y - y_pred) ** 2) / y_var) if y_var > 0 else 1.0

            results[metric] = {
                "rmse": float(rmse),
                "r_squared": float(r_squared)
            }

        return {
            "message": "Models trained successfully",
            "metrics": results,
            "data_points": len(emissions_data),
        }
    except Exception as e:
        logger.error(f"Training error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/predict")
def predict_emissions(data: dict):
    """Predict future emissions"""
    try:
        # Get input features
        features = data.get("features", {})
        fuel = features.get("fuelConsumption", 0)
        energy = features.get("energyConsumption", 0)
        waste = features.get("wasteGenerated", 0)

        X_input = np.array([[fuel, energy, waste]])
        
        metrics = ['carbonEmissions', 'noxEmissions', 'soxEmissions', 'electricity']
        predictions = {}
        
        for metric in metrics:
            if not predictor.metrics_trained[metric]:
                continue
            prediction = predictor.predict(X_input, metric)[0]
            prediction = max(0.0, float(prediction))
            
            lower_bound = prediction * 0.85
            upper_bound = prediction * 1.15
            
            predictions[metric] = {
                "predicted_value": prediction,
                "confidence_interval": {
                    "lower": lower_bound,
                    "upper": upper_bound
                }
            }

        # Keep root keys for backwards compatibility
        legacy_pred = predictions.get("carbonEmissions", {}).get("predicted_value", 0.0)
        return {
            "predicted_emissions": legacy_pred,
            "confidence_interval": {
                "lower": legacy_pred * 0.85,
                "upper": legacy_pred * 1.15,
            },
            "unit": "tCO2e",
            "predictions": predictions,
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/forecast")
def forecast_emissions(data: dict):
    """Forecast emissions and resource usage for future months, including plant-wise shares"""
    try:
        plant_id = data.get("plantId")
        months_ahead = data.get("months", 12)
        historical_data = data.get("data", [])

        if len(historical_data) < 2:
            raise ValueError("Need at least 2 historical data points")

        df = pd.DataFrame(historical_data)
        df['date'] = pd.to_datetime(df['date'])
        df = df.sort_values('date')

        # Clean/normalize columns
        metrics_mapping = {
            'carbonEmissions': 'carbonEmissions',
            'noxEmissions': 'noxEmissions',
            'soxEmissions': 'soxEmissions',
            'electricity': 'electricity'
        }
        
        for col in metrics_mapping.values():
            if col not in df.columns:
                df[col] = 0.0
            else:
                df[col] = df[col].fillna(0.0)

        if 'plantId' not in df.columns:
            df['plantId'] = 'ALL'
        if 'plantName' not in df.columns:
            df['plantName'] = 'All Plants'

        # Filter by plant_id if specified (and not 'ALL')
        if plant_id and plant_id != 'ALL':
            df = df[df['plantId'] == plant_id]
            if df.empty:
                raise ValueError(f"No historical data found for plant {plant_id}")

        # Unique plants in the active dataset
        plants = df[['plantId', 'plantName']].drop_duplicates().to_dict('records')

        # Prepare date range for forecast
        last_date = df['date'].max()
        future_dates = [last_date + timedelta(days=30 * i) for i in range(1, months_ahead + 1)]
        future_dates_str = [d.isoformat() for d in future_dates]

        forecast_results = {}
        plant_forecasts = {p['plantId']: {} for p in plants}

        for metric in metrics_mapping.values():
            plant_sums = {}
            
            for p in plants:
                pid = p['plantId']
                pdf = df[df['plantId'] == pid]
                y = pdf[metric].values

                if len(y) >= 2:
                    X_train = np.arange(len(y)).reshape(-1, 1)
                    model = RandomForestRegressor(n_estimators=100, random_state=42)
                    model.fit(X_train, y)
                    future_X = np.arange(len(y), len(y) + months_ahead).reshape(-1, 1)
                    p_forecast = model.predict(future_X)
                elif len(y) == 1:
                    p_forecast = np.full(months_ahead, float(y[0]))
                else:
                    p_forecast = np.zeros(months_ahead)

                p_forecast = np.clip(p_forecast, 0, None)
                plant_forecasts[pid][metric] = p_forecast
                plant_sums[pid] = float(np.sum(p_forecast))

            # Total aggregate forecast (sum of all plants)
            total_forecast = np.zeros(months_ahead)
            for pid in plant_forecasts:
                if metric in plant_forecasts[pid]:
                    total_forecast += plant_forecasts[pid][metric]

            predictions = []
            for date_str, val in zip(future_dates_str, total_forecast):
                predictions.append({
                    "month": date_str,
                    "predicted_value": float(val),
                    "confidence_interval": {
                        "lower": float(val * 0.9),
                        "upper": float(val * 1.1)
                    }
                })

            # Calculate plant shares
            total_sum = sum(plant_sums.values())
            plant_shares = []
            for p in plants:
                pid = p['plantId']
                pname = p['plantName']
                share = (plant_sums[pid] / total_sum * 100.0) if total_sum > 0 else (100.0 / len(plants) if plants else 0.0)
                plant_shares.append({
                    "plantId": pid,
                    "plantName": pname,
                    "share": round(share, 2)
                })

            plant_shares = sorted(plant_shares, key=lambda x: x['share'], reverse=True)

            forecast_results[metric] = {
                "predictions": predictions,
                "plant_shares": plant_shares
            }

        # Root predictions for legacy clients
        legacy_predictions = forecast_results["carbonEmissions"]["predictions"]

        return {
            "plant_id": plant_id or "ALL",
            "forecast_type": "emissions",
            "predictions": legacy_predictions,
            "metrics": forecast_results,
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
