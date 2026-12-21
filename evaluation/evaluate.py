"""Evaluate one prediction run against one or more classroom records."""

import argparse
import json
from pathlib import Path

from evaluation.data import ROOT, index_predictions, load_classroom, load_json, load_jsonl
from evaluation.metrics import by_group, classification, grounding, paired, view_requirement


def evaluate(rooms, rows, rerun_rows=None, evidence_only=False, protocol="auto"):
    """Compute pooled metrics without dropping missing predictions."""
    if protocol not in ("auto", "standard", "pairs"):
        raise ValueError("Unknown evaluation protocol")
    conditions = {r.get("condition") for r in rows}
    if "pairs" in conditions and conditions != {"pairs"}:
        raise ValueError("Cannot mix paired and standard predictions")
    if protocol == "pairs" and rows and conditions != {"pairs"}:
        raise ValueError("Pair evaluation requires pair predictions")
    if protocol == "standard" and "pairs" in conditions:
        raise ValueError("Standard evaluation cannot use pair predictions")
    is_pairs = protocol == "pairs" or (protocol == "auto" and conditions == {"pairs"})
    predictions = index_predictions(rows)
    reruns = index_predictions(rerun_rows) if rerun_rows is not None else None
    criteria = {c["criterion_id"]: c for c in load_json(ROOT / "criteria/criteria.json")}
    annotations, all_reruns = [], {}
    for room in rooms:
        cid = room["classroom_id"]
        for a in room["annotations"]:
            if evidence_only and not a["evidence"]:
                continue
            key = (cid, a["criterion_id"])
            p = predictions.get(key, {})
            if p.get("score") not in (None, 0, 1):
                raise ValueError(f"Invalid score for {key}")
            annotations.append({**a, "key": key})
            if reruns is not None:
                r = reruns.get(key, {})
                if r and (r.get("condition") != "self-evidence" or (p and r.get("model") != p.get("model"))):
                    raise ValueError(f"Rerun must use self-evidence and the original model: {key}")
                valid_citations = set(p.get("evidence", [])) & room["images"].keys()
                all_reruns[key] = r if valid_citations else {}
    if is_pairs:
        return {"paired": paired(annotations, predictions, criteria, load_json(ROOT / "criteria/pairs.json"))}
    return {"classification": classification([a["score"] for a in annotations],
                                             [predictions.get(a["key"], {}).get("score") for a in annotations]),
            "by_domain": by_group(annotations, predictions, lambda a: criteria[a["criterion_id"]]["domain"]),
            "grounding": grounding(annotations, predictions, all_reruns if reruns is not None else None),
            "evidence_complexity": by_group(annotations, predictions, view_requirement)}


def main():
    """Read reference records and print a JSON metrics report."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--annotations", nargs="+", required=True, type=Path)
    parser.add_argument("--predictions", required=True, type=Path)
    parser.add_argument("--rerun", type=Path, help="Predictions from the self-evidence condition")
    parser.add_argument("--evidence-only", action="store_true", help="Evaluate only expert-evidence instances")
    parser.add_argument("--protocol", choices=("auto", "standard", "pairs"), default="auto")
    args = parser.parse_args()
    result = evaluate([load_classroom(p) for p in args.annotations], load_jsonl(args.predictions),
                      load_jsonl(args.rerun) if args.rerun else None, args.evidence_only, args.protocol)
    print(json.dumps(result, indent=2, allow_nan=False))


if __name__ == "__main__":
    main()
