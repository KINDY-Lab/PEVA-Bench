"""Shared resources and classroom records."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load_json(path):
    """Read one JSON document."""
    return json.loads(Path(path).read_text(encoding="utf-8"))


def load_jsonl(path):
    """Read prediction records from a JSONL file."""
    return [json.loads(line) for line in Path(path).read_text().splitlines() if line.strip()]


def write_jsonl(path, rows):
    """Write prediction records to a JSONL file."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows))


def load_classroom(path):
    """Load annotations and resolve image paths relative to their file."""
    path = Path(path)
    room = load_json(path)
    room["images"] = {key: path.parent / value for key, value in room["images"].items()}
    return room


def index_predictions(rows):
    """Index one run by classroom and criterion, rejecting duplicate records."""
    indexed = {}
    for row in rows:
        key = (row["classroom_id"], row["criterion_id"])
        if key in indexed:
            raise ValueError(f"Duplicate prediction: {key}")
        indexed[key] = row
    return indexed
