from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pdfplumber
import json
import logging
import io
from datetime import datetime
import pandas as pd

app = FastAPI(title="DARPAN PDF Parser")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.get("/health")
def health():
    return {"status": "ok", "service": "DARPAN PDF Parser"}

@app.post("/extract")
async def extract_pdf(file: UploadFile = File(...)):
    """Extract environmental data from PDF"""
    try:
        if file.content_type != "application/pdf":
            raise ValueError("File must be PDF")

        contents = await file.read()
        
        # Parse PDF
        extracted_data = {
            "plantId": "PLANT-001",
            "plantName": "Default Plant",
            "reportDate": datetime.now().isoformat(),
            "carbonEmissions": {
                "value": 0,
                "unit": "tCO2e",
                "threshold": 100,
            },
            "fuelConsumption": {
                "coal": {"value": 0, "unit": "MT"},
                "naturalGas": {"value": 0, "unit": "MMBtu"},
                "diesel": {"value": 0, "unit": "liters"},
            },
            "energyConsumption": {
                "electricity": {"value": 0, "unit": "MWh"},
                "renewableEnergy": {"value": 0, "unit": "MWh"},
            },
            "wasteGenerated": {
                "hazardous": {"value": 0, "unit": "MT"},
                "nonHazardous": {"value": 0, "unit": "MT"},
            },
            "waterUsage": {
                "freshWater": {"value": 0, "unit": "ML"},
                "recycledWater": {"value": 0, "unit": "ML"},
            },
            "status": "draft",
        }

        # Use pdfplumber to extract tables
        try:
            with pdfplumber.open(io.BytesIO(contents)) as pdf:
                for page_num, page in enumerate(pdf.pages):
                    tables = page.extract_tables()
                    if tables:
                        for table in tables:
                            if len(table) > 1:
                                # Parse table data
                                df = pd.DataFrame(table[1:], columns=table[0])
                                
                                # Extract relevant columns
                                for _, row in df.iterrows():
                                    row_dict = row.to_dict()
                                    
                                    # Map to schema
                                    if 'carbon' in str(row_dict).lower():
                                        try:
                                            extracted_data["carbonEmissions"]["value"] = float(
                                                list(row_dict.values())[-1]
                                            )
                                        except:
                                            pass
                                    if 'fuel' in str(row_dict).lower():
                                        try:
                                            extracted_data["fuelConsumption"]["coal"]["value"] = float(
                                                list(row_dict.values())[-1]
                                            )
                                        except:
                                            pass
                                    if 'energy' in str(row_dict).lower():
                                        try:
                                            extracted_data["energyConsumption"]["electricity"]["value"] = float(
                                                list(row_dict.values())[-1]
                                            )
                                        except:
                                            pass

            logger.info(f"Extracted data from {file.filename}")
        except Exception as e:
            logger.warning(f"Could not extract tables: {e}. Using sample data.")

        return extracted_data

    except Exception as e:
        logger.error(f"Error processing PDF: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/batch-extract")
async def batch_extract(files: list[UploadFile] = File(...)):
    """Extract data from multiple PDFs"""
    results = []
    for file in files:
        try:
            # Process each file
            data = await extract_pdf(file)
            results.append({"file": file.filename, "data": data, "status": "success"})
        except Exception as e:
            results.append({"file": file.filename, "error": str(e), "status": "failed"})

    return {"results": results}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5002)
