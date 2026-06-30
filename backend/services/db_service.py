import os
import pandas as pd
from datetime import datetime

DB_FILE = "candidates.csv"

def get_all_candidates():
    if not os.path.exists(DB_FILE):
        return []
    df = pd.read_csv(DB_FILE)
    df = df.fillna('')
    return df.to_dict(orient="records")

def add_candidate(candidate_data: dict):
    candidate_data['Timestamp'] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    if not os.path.exists(DB_FILE):
        df = pd.DataFrame([candidate_data])
        df.to_csv(DB_FILE, index=False)
    else:
        df = pd.read_csv(DB_FILE)
        df = pd.concat([df, pd.DataFrame([candidate_data])], ignore_index=True)
        df.to_csv(DB_FILE, index=False)
        
    return candidate_data
