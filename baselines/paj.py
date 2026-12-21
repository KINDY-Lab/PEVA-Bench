"""Perceive, aggregate, and judge with a shared model."""

import json

from baselines.common import arguments, inputs, judge_prompt, prediction_rows
from evaluation.data import ROOT, load_jsonl, write_jsonl

FACT_FIELDS = ("description", "objects", "quality_indicators")


def perceive(images, model):
    """Extract visible facts independently from each image."""
    template = (ROOT / "prompts/perceive.txt").read_text()
    facts = []
    for image_id, path in images.items():
        result = model.ask(template.replace("{image_id}", image_id), {image_id: path})
        if isinstance(result, dict) and all(k in result for k in FACT_FIELDS):
            facts.append({"image_id": image_id, **{k: result[k] for k in FACT_FIELDS}})
    return facts


def categorize(facts, model):
    """Assign each fact record to its relevant classroom areas."""
    prompt = (ROOT / "prompts/categorize.txt").read_text()
    categorized = []
    for fact in facts:
        result = model.ask(prompt + "\n图片描述数据：\n" + json.dumps(fact, ensure_ascii=False))
        areas = result.get("areas") if isinstance(result, dict) else None
        categorized.append({**fact, "areas": [a for a in areas if isinstance(a, str)] if isinstance(areas, list) else []})
    return categorized


def aggregate(facts, criteria):
    """Collect relevant fact records once, preserving image attribution."""
    areas = {area for c in criteria for area in c["areas"]}
    return [f for f in facts if areas.intersection(f["areas"])]


def judge(facts, criteria, classroom_id, model, condition="paj"):
    """Apply atomic conditions to area-selected facts, or to all facts listed by image, for each criterion."""
    rows = []
    for criterion in criteria:
        group = [criterion]
        selected = aggregate(facts, group) if condition == "paj" else facts
        context = [{k: f[k] for k in ("image_id", *FACT_FIELDS)} for f in selected]
        prompt = judge_prompt(group, [f["image_id"] for f in context], context, atomic=True, condition=condition)
        result = model.ask(prompt)
        rows.extend(prediction_rows(result, group, classroom_id, model.config["model"], condition))
    return rows


def main():
    """Run the three stages and save attributed facts and predictions."""
    parser = arguments(__doc__)
    parser.add_argument("--condition", choices=("paj", "per-image-facts"), default="paj")
    parser.add_argument("--facts", help="Per-image facts saved by an earlier run of the same model")
    args = parser.parse_args()
    room, criteria, model = inputs(args)
    facts = load_jsonl(args.facts) if args.facts else perceive(room["images"], model)
    generated = not args.facts
    if args.condition == "paj" and any("areas" not in f for f in facts):
        facts, generated = categorize(facts, model), True
    if generated:
        write_jsonl(args.output.with_suffix(".facts.jsonl"), facts)
    write_jsonl(args.output, judge(facts, criteria, room["classroom_id"], model, args.condition))


if __name__ == "__main__":
    main()
