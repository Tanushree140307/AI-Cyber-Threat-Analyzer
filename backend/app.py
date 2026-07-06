from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import joblib

app = FastAPI()

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("backend/model/soc_model.pkl")
encoder = joblib.load("backend/model/label_encoder.pkl")

class ThreatData(BaseModel):
    packet_length_variance: float
    packet_length_std: float
    max_packet_length: float
    avg_bwd_segment_size: float
    destination_port: int
    average_packet_size: float
    bwd_packet_length_max: float
    total_length_of_bwd_packets: float
    subflow_fwd_bytes: float
    bwd_packet_length_std: float


@app.get("/")
def home():
    return {
        "project": "AI Powered Cyber Threat Analyzer",
        "status": "Running"
    }


@app.post("/predict")
def predict(data: ThreatData):

    input_data = pd.DataFrame([[
        data.packet_length_variance,
        data.packet_length_std,
        data.max_packet_length,
        data.avg_bwd_segment_size,
        data.destination_port,
        data.average_packet_size,
        data.bwd_packet_length_max,
        data.total_length_of_bwd_packets,
        data.subflow_fwd_bytes,
        data.bwd_packet_length_std
    ]])

    prediction = model.predict(input_data)

    probability = model.predict_proba(input_data)

    confidence = round(max(probability[0]) * 100, 2)

    attack = encoder.inverse_transform(prediction)[0]

    severity_map = {
        "BENIGN": "Low",
        "Bot": "High",
        "DDoS": "Critical",
        "PortScan": "Medium",
        "FTP-Patator": "High",
        "SSH-Patator": "High"
    }

    recommendation_map = {
        "BENIGN": "No Action Required",
        "Bot": "Investigate Source System",
        "DDoS": "Block Source IP and Enable Rate Limiting",
        "PortScan": "Monitor Source Host",
        "FTP-Patator": "Secure FTP Service",
        "SSH-Patator": "Reset Credentials and Monitor SSH"
    }

    severity = severity_map.get(attack, "Medium")

    recommendation = recommendation_map.get(
        attack,
        "Investigate Threat"
    )

    return {
        "attack": attack,
        "confidence": f"{confidence}%",
        "severity": severity,
        "recommendation": recommendation
    }