<h1 align="center">PEVA-Bench</h1>

<p align="center">
  <b>Seeing Is Not Judging: Evidence-Grounded Evaluation of Multimodal Models<br>for Professional Preschool Environment Assessment</b>
</p>

<p align="center">
  <a href="https://arxiv.org/abs/2612.34281"><img src="https://img.shields.io/badge/arXiv-2612.34281-red" alt="arXiv"></a>
  <a href="https://kindy-lab.github.io/PEVA-Bench/"><img src="https://img.shields.io/badge/Project-Page-brightgreen" alt="Project Page"></a>
  <a href=""><img src="https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-Dataset-orange" alt="Hugging Face"></a>
  <img src="https://img.shields.io/badge/ICLR-2027-blue" alt="ICLR 2027">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License"></a>
</p>

**Can multimodal models assess a real classroom the way a trained professional does?** PEVA-Bench gives a model every photo of a classroom and one criterion from a professional rating scale. The model decides whether the criterion holds and cites the photos that support its decision.

![PEVA-Bench overview](figures/overview.png)

## 🔥 News

- **[2026.12]** PEVA-Bench is accepted to **ICLR 2027**. The code is available.

## 📊 Benchmark

| Classrooms | Photos | Criteria | Expert decisions | Loose–strict pairs |
| :---: | :---: | :---: | :---: | :---: |
| 129 | 12,418 | 50 in 6 domains | 6,450 | 12 |

**What we find**

- **Better facts narrow the gap between models.** With expert facts written without seeing the labels, Qwen3.5-4B's gap to GPT-5.5 falls from 16.99 to 3.94 Macro-F1 points.
- **Applying the criterion is still hard.** It is involved in 80% of GPT-5.5's errors. No model separates a loose criterion from its stricter version in more than 37.72% of boundary cases.
- **PAJ (Perceive, Aggregate, Judge) helps.** It improves 12 of 13 models on ten additional classrooms, by 8.31 Macro-F1 points on average.

<details>
<summary><b>Results for all 15 models</b></summary>

<br>

| Model | Accuracy | Macro-F1 | Cohen's κ | Boundary acc. |
| --- | :---: | :---: | :---: | :---: |
| ***Commercial*** | | | | |
| GPT-5.5 | 89.12 | 88.75 | 0.777 | 30.65 |
| GPT-5.6 Sol | 87.57 | 87.17 | 0.745 | 26.33 |
| Gemini 3.1 Pro | 85.36 | 85.23 | 0.705 | 28.29 |
| Qwen3.8-Max | 85.43 | 85.01 | 0.703 | 30.65 |
| Claude Sonnet 5 | 84.84 | 84.69 | 0.694 | 37.52 |
| ***Open-weight*** | | | | |
| Qwen3.8-27B | 83.77 | 83.33 | 0.668 | 37.72 |
| Gemma4-31B | 82.51 | 82.42 | 0.648 | 23.18 |
| Gemma4-26B | 80.17 | 79.95 | 0.599 | 27.11 |
| Gemma4-12B | 78.00 | 77.58 | 0.553 | 18.86 |
| Qwen3.5-4B | 77.89 | 77.14 | 0.547 | 27.31 |
| Qwen3.5-27B | 78.20 | 76.89 | 0.548 | 34.58 |
| Qwen3.5-35B | 76.48 | 75.34 | 0.515 | 25.93 |
| Gemma4-E4B | 71.89 | 71.43 | 0.455 | 29.47 |
| Qwen3.5-9B | 72.20 | 70.39 | 0.423 | 27.70 |
| GLM-4.6V-Flash | 59.33 | 59.20 | 0.201 | 21.02 |

Accuracy, Macro-F1, and boundary accuracy are percentages. Boundary accuracy covers classrooms that meet the loose criterion of a pair but not the strict one.

</details>

## 🛠️ Installation

Python 3.10 or later is required.

```bash
git clone https://github.com/KINDY-Lab/PEVA-Bench.git
cd PEVA-Bench
pip install -r requirements.txt
```

Set your model and endpoint in [`configs/model.json`](configs/model.json). Any OpenAI-compatible API with image input and JSON output works, including a local [vLLM](https://docs.vllm.ai) server. Then set the key:

```bash
export PEVA_API_KEY="your-api-key"
```

## 🚀 Quick Start

Each command scores one classroom, described by an annotation file (see *File formats* below).

**Direct scoring** sends all photos and scores one domain per request:

```bash
python -m baselines.direct --annotations path/to/annotations.json --output outputs/direct.jsonl
```

**PAJ** describes each photo, groups the facts by classroom area, and judges one criterion at a time:

```bash
python -m baselines.paj --annotations path/to/annotations.json --output outputs/paj.jsonl
```

**Criterion pairs** score the loose and strict criteria in separate requests:

```bash
python -m baselines.pairs --annotations path/to/annotations.json --output outputs/pairs.jsonl
```

## 🔮 Evaluation

```bash
python -m evaluation.evaluate \
  --annotations path/to/annotations.json \
  --predictions outputs/direct.jsonl
```

This reports accuracy, Macro-F1, and Cohen's κ, overall and by domain, together with evidence grounding. Pair metrics are chosen automatically for `outputs/pairs.jsonl`. Add `--evidence-only` for PAJ and the diagnostic conditions below.

<details>
<summary><b>Diagnostic conditions</b></summary>

<br>

These conditions replace part of the model's input to show where an assessment fails:

```bash
python -m baselines.direct --annotations path/to/annotations.json \
  --grouping criterion --condition oracle-images \
  --output outputs/oracle-images.jsonl
```

| Condition | Input |
| --- | --- |
| `full` | All classroom photos |
| `oracle-images` | Expert evidence photos |
| `oracle-images-facts` | Expert evidence photos and expert facts |
| `oracle-facts` | Expert facts only |
| `minimal` | A smallest sufficient set of evidence photos |
| `random` | Random photos, as many as in `minimal` |
| `atomic-criterion` | All photos, with the criterion split into atomic conditions |
| `self-evidence` | Photos the same model cited earlier, given with `--predictions` |

The two fact conditions need `--facts facts.json`, which maps each criterion to its expert facts:

```json
{"criterion_001": [{"image_id": "image_0004", "description": "A visible fact."}]}
```

To judge PAJ's own facts photo by photo, without grouping them by area:

```bash
python -m baselines.paj --annotations path/to/annotations.json \
  --condition per-image-facts --facts outputs/paj.facts.jsonl \
  --output outputs/per-image-facts.jsonl
```

</details>

<details>
<summary><b>File formats</b></summary>

<br>

**Annotations** (one JSON file per classroom):

- `classroom_id`: classroom identifier
- `images`: image IDs mapped to paths relative to the file
- `annotations`: records with `criterion_id`, `score`, `evidence`, and `minimal_evidence_sets`

**Predictions** (JSONL, one criterion per line): `classroom_id`, `criterion_id`, `model`, `condition`, `score`, `description`, `evidence`, and `analysis`. Criterion pairs use `reason` instead of `description` and `analysis`.

A score of 1 means the criterion statement holds, and 0 means it does not. Thirteen criteria describe a deficiency, so for them a score of 1 marks a problem. Missing or invalid predictions count as incorrect.

</details>

## 📁 Repository

```text
PEVA-Bench/
├── baselines/    # Direct scoring, PAJ, and criterion pairs
├── configs/      # Model and endpoint settings
├── criteria/     # 50 criteria and 12 loose–strict pairs
├── evaluation/   # Metrics
├── figures/      # Overview figure
└── prompts/      # Prompts, in Chinese as used in the paper
```

## 🔒 Data

The photos were collected with ethics approval, and private content is masked. The full dataset will be released through controlled access for research use.

## 📝 Citation

```bibtex
@inproceedings{li2027seeing,
  title     = {Seeing Is Not Judging: Evidence-Grounded Evaluation of Multimodal Models for Professional Preschool Environment Assessment},
  author    = {Li, Xingming and Dai, Zhuoyan and Yu, Ying and Cheng, Yixuan and Hu, Qingyong and Huang, Runke},
  booktitle = {International Conference on Learning Representations},
  year      = {2027}
}
```

## 📄 License

This project is released under the [MIT License](LICENSE).

## 📮 Contact

Questions are welcome in the [issues](https://github.com/KINDY-Lab/PEVA-Bench/issues) or by email at runkehuang@cuhk.edu.cn.
