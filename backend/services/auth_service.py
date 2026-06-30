import os
import pandas as pd

USER_DB = "users.csv"

def get_all_users():
    if not os.path.exists(USER_DB):
        return []
    df = pd.read_csv(USER_DB)
    return df.to_dict(orient="records")

def register_user(email: str, password: str, role: str = "hr"):
    users = get_all_users()
    for u in users:
        if u["email"] == email:
            return None # User exists
            
    new_user = {"email": email, "password": password, "role": role}
    
    if not os.path.exists(USER_DB):
        pd.DataFrame([new_user]).to_csv(USER_DB, index=False)
    else:
        df = pd.read_csv(USER_DB)
        df = pd.concat([df, pd.DataFrame([new_user])], ignore_index=True)
        df.to_csv(USER_DB, index=False)
    
    return new_user

def verify_user(email: str, password: str):
    users = get_all_users()
    for u in users:
        if u["email"] == email and str(u["password"]) == str(password):
            return u
    return None
