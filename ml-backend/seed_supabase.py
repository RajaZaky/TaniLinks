"""
Seed Supabase with ML commodity price data.

Prerequisites:
1. Run supabase_schema.sql in your Supabase SQL Editor first.
2. Install deps: pip install -r requirements.txt
3. Run from the ml-backend/ directory: python seed_supabase.py

The script reads from ../.env (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).
"""

import os
import sys
import pandas as pd
from dotenv import load_dotenv

# Load env from parent React project
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

SUPABASE_URL = os.getenv('VITE_SUPABASE_URL')
SUPABASE_KEY = os.getenv('VITE_SUPABASE_ANON_KEY')

if not SUPABASE_URL or not SUPABASE_KEY:
    print("ERROR: Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in ../.env")
    sys.exit(1)

from supabase import create_client
supabase_client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Province name normalization: CSV names → React app names
PROVINCE_MAP = {
    'Kepulauan Bangka Belitung': 'Kep. Bangka Belitung',
    'Kepulauan Riau': 'Kep. Riau',
}

BATCH_SIZE = 500


def normalize_province(name: str) -> str:
    return PROVINCE_MAP.get(name, name)


def seed_prices():
    csv_path = os.path.join(os.path.dirname(__file__), 'data', 'processed', 'national_prices.csv')
    df = pd.read_csv(csv_path)
    df['province'] = df['province'].apply(normalize_province)
    df['price'] = df['price'].round(2)
    df = df.dropna(subset=['province', 'commodity', 'date', 'price'])
    df['date'] = pd.to_datetime(df['date']).dt.strftime('%Y-%m-%d')

    records = df[['province', 'commodity', 'date', 'price']].to_dict('records')
    # Convert numpy float to plain float for JSON serialization
    for r in records:
        r['price'] = float(r['price'])

    total = len(records)
    print(f"Seeding {total} commodity price records...")
    for i in range(0, total, BATCH_SIZE):
        batch = records[i:i + BATCH_SIZE]
        supabase_client.table('commodity_prices').upsert(
            batch, on_conflict='province,commodity,date'
        ).execute()
        done = min(i + BATCH_SIZE, total)
        print(f"  {done}/{total} inserted")
    print("commodity_prices done.\n")


def seed_forecasts():
    csv_path = os.path.join(os.path.dirname(__file__), 'data', 'forecasts', 'forecasts.csv')
    df = pd.read_csv(csv_path)
    df['province'] = df['province'].apply(normalize_province)
    df = df.dropna(subset=['province', 'commodity', 'forecast_date', 'horizon_months', 'predicted_price'])
    df['forecast_date'] = pd.to_datetime(df['forecast_date']).dt.strftime('%Y-%m-%d')
    df['predicted_price'] = df['predicted_price'].round(2)
    df['horizon_months'] = df['horizon_months'].astype(int)
    # Ensure generated_at is a proper ISO timestamp string
    df['generated_at'] = pd.to_datetime(df['generated_at']).dt.strftime('%Y-%m-%dT%H:%M:%S+00:00')

    records = df[['province', 'commodity', 'forecast_date', 'horizon_months', 'predicted_price', 'model', 'generated_at']].to_dict('records')
    for r in records:
        r['predicted_price'] = float(r['predicted_price'])
        r['horizon_months'] = int(r['horizon_months'])

    total = len(records)
    print(f"Seeding {total} forecast records...")
    for i in range(0, total, BATCH_SIZE):
        batch = records[i:i + BATCH_SIZE]
        supabase_client.table('commodity_forecasts').upsert(
            batch, on_conflict='province,commodity,forecast_date,horizon_months'
        ).execute()
        done = min(i + BATCH_SIZE, total)
        print(f"  {done}/{total} inserted")
    print("commodity_forecasts done.")


if __name__ == '__main__':
    seed_prices()
    seed_forecasts()
    print("\nAll data seeded successfully!")
