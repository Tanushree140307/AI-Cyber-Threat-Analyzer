import pandas as pd
import numpy as np
import os
import joblib

from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

# ==========================
# Load all CSV files
# ==========================

folder = "dataset"

all_data = []

files = [f for f in os.listdir(folder) if f.endswith(".csv")]

for file in files:
    path = os.path.join(folder, file)

    print(f"Loading {file}...")

    df = pd.read_csv(path)

    all_data.append(df)

# ==========================
# Merge datasets
# ==========================

df = pd.concat(all_data, ignore_index=True)

print("Merged Shape:", df.shape)

# ==========================
# Clean dataset
# ==========================

df.replace([np.inf, -np.inf], np.nan, inplace=True)

df.dropna(inplace=True)

print("After Cleaning:", df.shape)

# ==========================
# Sample dataset
# ==========================

df = df.sample(n=300000, random_state=42)

print("Sampled Shape:", df.shape)

# ==========================
# Create Features and Labels
# ==========================

top_features = [
    " Packet Length Variance",
    " Packet Length Std",
    " Max Packet Length",
    " Avg Bwd Segment Size",
    " Destination Port",
    " Average Packet Size",
    "Bwd Packet Length Max",
    " Total Length of Bwd Packets",
    " Subflow Fwd Bytes",
    " Bwd Packet Length Std"
]

X = df[top_features]

y = df[" Label"]

# ==========================
# Encode Labels
# ==========================

le = LabelEncoder()

y = le.fit_transform(y)

print("\nClasses Found:")
print(le.classes_)

# ==========================
# Train Test Split
# ==========================

x_train, x_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# ==========================
# Train Random Forest
# ==========================

print("\nTraining Model...")

model = RandomForestClassifier(
    n_estimators=100,
    random_state=42,
    n_jobs=-1
)

model.fit(x_train, y_train)

# ==========================
# Evaluate Model
# ==========================

pred = model.predict(x_test)

accuracy = accuracy_score(y_test, pred)

print("\nAccuracy:", accuracy)
importance_df = pd.DataFrame({
    "Feature": X.columns,
    "Importance": model.feature_importances_
})

importance_df = importance_df.sort_values(
    by="Importance",
    ascending=False
)

print("\nTop 10 Features:")
print(importance_df.head(10))

# ==========================
# Save Model Files
# ==========================

os.makedirs("model", exist_ok=True)

joblib.dump(model, "model/soc_model.pkl")

joblib.dump(le, "model/label_encoder.pkl")

joblib.dump(list(X.columns), "model/feature_columns.pkl")

print("\nModel Saved Successfully")

print("\nFiles Created:")
print("soc_model.pkl")
print("label_encoder.pkl")
print("feature_columns.pkl")