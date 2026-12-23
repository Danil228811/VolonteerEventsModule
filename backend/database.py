import json
from pathlib import Path

DATA_DIR = Path(__file__).parent / "data"

def read_json(filename: str):
    with (DATA_DIR / filename).open("r", encoding="utf-8") as file:
        return json.load(file)

def write_json(filename: str, data):
    with (DATA_DIR / filename).open("w", encoding="utf-8") as file:
        json.dump(data, file, ensure_ascii=False, indent=4)
