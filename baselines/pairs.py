"""Loose and strict members of criterion pairs scored in separate requests."""

import hashlib
import json
import random

from baselines.common import arguments, inputs, well_formed
from evaluation.data import ROOT, load_json, write_jsonl

PAIR_FIELDS = ("score", "evidence", "reason")


def run(room, criteria, model, seed=42):
    """Score each paired criterion once per classroom, in randomized order, under the shared system prompt."""
    system = (ROOT / "prompts/pairs_system.txt").read_text()
    template = (ROOT / "prompts/pairs.txt").read_text()
    members = {i for pair in load_json(ROOT / "criteria/pairs.json") for i in (pair["loose"], pair["strict"])}
    selected = [c for c in criteria if c["criterion_id"] in members]
    key = json.dumps({"sample": room["classroom_id"], "seed": seed}, ensure_ascii=False, sort_keys=True)
    random.Random(hashlib.sha256(key.encode()).hexdigest()).shuffle(selected)
    rows = []
    for c in selected:
        prompt = template.replace("{item_name}", c["item_name"]).replace("{rubric_text}", c["rubric_text"])
        result = model.ask(prompt, room["images"], system=system)
        values = ({k: result[k] for k in PAIR_FIELDS} if well_formed(result, PAIR_FIELDS)
                  else {"score": None, "evidence": [], "reason": ""})
        rows.append({"classroom_id": room["classroom_id"], "criterion_id": c["criterion_id"],
                     "model": model.config["model"], "condition": "pairs", **values})
    return rows


def main():
    """Run the criterion-pair protocol and save predictions."""
    parser = arguments(__doc__)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()
    room, criteria, model = inputs(args)
    write_jsonl(args.output, run(room, criteria, model, args.seed))


if __name__ == "__main__":
    main()
