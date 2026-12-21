"""Classification, grounding, and paired-criterion metrics."""


def ratio(numerator, denominator):
    """Return a rate, or None when no instances are eligible."""
    return numerator / denominator if denominator else None


def classification(gold, predicted):
    """Score binary labels; missing predictions remain incorrect."""
    n = len(gold)
    correct = sum(y == p for y, p in zip(gold, predicted))
    f1 = []
    for label in (0, 1):
        tp = sum(y == p == label for y, p in zip(gold, predicted))
        fp = sum(y != label and p == label for y, p in zip(gold, predicted))
        fn = sum(y == label and p != label for y, p in zip(gold, predicted))
        f1.append(2 * tp / (2 * tp + fp + fn) if 2 * tp + fp + fn else 0.0)
    accuracy = ratio(correct, n)
    chance = sum(gold.count(c) * predicted.count(c) for c in (0, 1)) / n**2 if n else None
    return {"n": n, "accuracy": accuracy, "f1_unsatisfied": f1[0],
            "f1_satisfied": f1[1], "macro_f1": sum(f1) / 2 if n else None,
            "kappa": (accuracy - chance) / (1 - chance) if n and chance != 1 else None,
            "missing_predictions": sum(p is None for p in predicted)}


def evidence_precision(cited, reference):
    """Score unique citations, retaining invalid IDs in the denominator."""
    cited = set(cited)
    return len(cited & set(reference)) / max(1, len(cited))


def grounding(annotations, predictions, rerun=None):
    """Evaluate expert-evidence instances and optional cited-image reruns."""
    eligible = [a for a in annotations if a["evidence"]]
    precision, grounded = [], []
    for a in eligible:
        p = predictions.get(a["key"], {})
        ep = evidence_precision(p.get("evidence", []), a["evidence"])
        precision.append(ep)
        grounded.append(p.get("score") == a["score"] and ep >= 0.5)
    result = {"n": len(eligible), "evidence_precision": ratio(sum(precision), len(precision)),
              "grounded_accuracy": ratio(sum(grounded), len(grounded))}
    if rerun is not None:
        result["evidence_sufficiency"] = classification(
            [a["score"] for a in eligible], [rerun.get(a["key"], {}).get("score") for a in eligible])
    return result


def view_requirement(annotation):
    """Name the evidence group of an instance from its sufficient evidence subsets."""
    subsets = annotation["minimal_evidence_sets"]
    if not annotation["evidence"] or not subsets:
        return None
    return "single_view" if min(len(s) for s in subsets) == 1 else "multi_view"


def by_group(annotations, predictions, group_of):
    """Score the instances of each group separately."""
    groups = {}
    for a in annotations:
        group = group_of(a)
        if group is not None:
            groups.setdefault(group, []).append(a)
    return {group: classification([a["score"] for a in members],
                                  [predictions.get(a["key"], {}).get("score") for a in members])
            for group, members in sorted(groups.items())}


def paired(annotations, predictions, criteria, pairs):
    """Evaluate quality-aligned loose/strict decisions over classroom-pair instances."""
    def aligned(criterion_id, score):
        return score ^ criteria[criterion_id]["is_negative"] if score in (0, 1) else None

    gold = {a["key"]: a["score"] for a in annotations}
    members = {i for pair in pairs for i in (pair["loose"], pair["strict"])}
    instances = [k for k in gold if k[1] in members]
    result = {"classification": classification([aligned(k[1], gold[k]) for k in instances],
                                               [aligned(k[1], predictions.get(k, {}).get("score")) for k in instances])}
    loose, strict, accuracy, boundary, violations = [], [], [], [], []
    for classroom in dict.fromkeys(k[0] for k in gold):
        for pair in pairs:
            keys = [(classroom, pair["loose"]), (classroom, pair["strict"])]
            if any(k not in gold for k in keys):
                continue
            y = [aligned(k[1], gold[k]) for k in keys]
            p = [aligned(k[1], predictions.get(k, {}).get("score")) for k in keys]
            loose.append(p[0] == y[0])
            strict.append(p[1] == y[1])
            accuracy.append(p == y)
            if y == [1, 0]:
                boundary.append(p == y)
            if y != [0, 1]:
                violations.append(p == [0, 1])
    return {**result, "n": len(accuracy), "loose_accuracy": ratio(sum(loose), len(loose)),
            "strict_accuracy": ratio(sum(strict), len(strict)), "pair_accuracy": ratio(sum(accuracy), len(accuracy)),
            "boundary_n": len(boundary), "boundary_accuracy": ratio(sum(boundary), len(boundary)),
            "consistent_n": len(violations), "violation_rate": ratio(sum(violations), len(violations))}
