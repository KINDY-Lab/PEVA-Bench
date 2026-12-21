"""Direct image scoring and evidence-controlled diagnostic conditions."""

import hashlib
import json
import random
from itertools import groupby

from baselines.common import arguments, inputs, judge_prompt, prediction_rows
from evaluation.data import index_predictions, load_json, load_jsonl, write_jsonl

CONDITIONS = ("full", "oracle-images", "oracle-images-facts", "oracle-facts", "random", "minimal",
              "atomic-criterion", "self-evidence")


def select_images(room, annotation, condition, seed, previous=None):
    """Select images for one diagnostic instance."""
    if condition in ("full", "atomic-criterion"):
        return list(room["images"])
    if condition in ("oracle-images", "oracle-images-facts", "oracle-facts"):
        return annotation["evidence"]
    if condition == "self-evidence":
        return sorted(set((previous or {}).get("evidence", [])) & room["images"].keys())
    minimum = min(annotation["minimal_evidence_sets"], key=len)
    if condition == "minimal":
        return minimum
    key = json.dumps({"sample": f'{room["classroom_id"]}/{annotation["criterion_id"]}', "seed": seed},
                     ensure_ascii=False, sort_keys=True)
    rng = random.Random(hashlib.sha256(key.encode()).hexdigest())
    return sorted(rng.sample(sorted(room["images"]), len(minimum)))


def run(room, criteria, model, condition="full", grouping="criterion", seed=42, facts=None, previous=None):
    """Score a classroom using full-image groups or criterion-level diagnostics."""
    if grouping == "domain" and condition != "full":
        raise ValueError("Domain grouping is available only for full images")
    if "facts" in condition and facts is None:
        raise ValueError("This condition requires expert facts")
    cid = room["classroom_id"]
    annotations = {a["criterion_id"]: a for a in room["annotations"]}
    if grouping == "domain":
        groups = [list(g) for _, g in groupby(criteria, key=lambda c: c["domain"])]
    else:
        groups = [[c] for c in criteria]
    rows = []
    for group in groups:
        a = annotations[group[0]["criterion_id"]]
        if condition != "full" and not a["evidence"]:
            continue
        prior = previous.get((cid, a["criterion_id"])) if previous is not None else None
        if condition == "self-evidence" and (previous is None or (prior and prior.get("model") != model.config["model"])):
            raise ValueError("Self-evidence reruns require predictions from the same model")
        selected = select_images(room, a, condition, seed, prior)
        if condition == "self-evidence" and not selected:
            rows.append({"classroom_id": cid, "criterion_id": a["criterion_id"],
                         "model": model.config["model"], "condition": condition, "score": None,
                         "description": [], "evidence": [], "analysis": "No valid cited images."})
            continue
        context = facts[a["criterion_id"]] if "facts" in condition else None
        images = {} if condition == "oracle-facts" else {i: room["images"][i] for i in selected}
        prompt = judge_prompt(group, selected, context, atomic=condition == "atomic-criterion", condition=condition)
        result = model.ask(prompt, images)
        rows.extend(prediction_rows(result, group, cid, model.config["model"], condition))
    return rows


def main():
    """Run a selected direct-scoring protocol and save predictions."""
    parser = arguments(__doc__)
    parser.add_argument("--condition", choices=CONDITIONS, default="full")
    parser.add_argument("--grouping", choices=("criterion", "domain"), default="domain")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--facts", help="JSON mapping criterion IDs to expert fact records")
    parser.add_argument("--predictions", help="Original predictions for self-evidence reruns")
    args = parser.parse_args()
    room, criteria, model = inputs(args)
    rows = run(room, criteria, model, args.condition, args.grouping, args.seed,
               load_json(args.facts) if args.facts else None,
               index_predictions(load_jsonl(args.predictions)) if args.predictions else None)
    write_jsonl(args.output, rows)


if __name__ == "__main__":
    main()
