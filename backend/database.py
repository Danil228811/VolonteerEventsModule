
import json
from pathlib import Path

DATA_DIR = Path(__file__).parent / "data"


def read_json(filename: str):
    file_path = DATA_DIR / filename

    if not file_path.exists():
        if filename == "feedback.json":
            write_json(filename, [])
            return []
        raise FileNotFoundError(f"Файл {filename} не найден")

    with file_path.open("r", encoding="utf-8") as file:
        return json.load(file)


def write_json(filename: str, data):
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    with (DATA_DIR / filename).open("w", encoding="utf-8") as file:
        json.dump(data, file, ensure_ascii=False, indent=4)
