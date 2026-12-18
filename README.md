# Seeing Is Not Judging · PEVA-Bench (ICLR 2027)

Project page for **"Seeing Is Not Judging: Evidence-Grounded Evaluation of Multimodal Models for Professional Preschool Environment Assessment"**, ICLR 2027.

- English page: `index.html`
- Chinese page: `zh/index.html`
- Live site (after GitHub Pages is enabled): https://qingyonghu.github.io/PEVA-Bench/

**PEVA-Bench** pairs the complete photographic records of 129 preschool classrooms (12,418 photos) with 50 criteria of a professional rating scale: 6,450 expert decisions whose labels agree with independent onsite ratings on 91.0% of cases.

> The dataset and evaluation code are coming soon.

## Structure

```
index.html              English page
zh/index.html           Chinese page (shares CSS/JS/images)
static/css/style.css    all styles
static/js/main.js       interactions + data (leaderboard, charts, domain cards)
static/images/figs/     paper figures as WebP (`name.webp` full, `name-1200.webp` for normal screens)
static/images/photos/   anonymized classroom photos for the interactive wall
static/images/venue/    ICLR logo and venue photo
static/images/bio/      author photos, named "<Full Name>.jpg"
```

Plain HTML/CSS/JS, no build step. Preview locally with `python3 -m http.server 8000`.

## To-do before announcing

- [ ] Replace the arXiv link (`href="#"` on `#paperLink`) in both pages
- [ ] Add author photos to `static/images/bio/`
- [ ] Paste the mapmyvisitors snippet into the visitor-map block of both pages
- [ ] Swap in the official ICLR 2027 logo (`static/images/venue/iclr-logo.webp`) if desired
- [ ] Update the dataset section when the Hugging Face release is live

## Citation

```bibtex
@inproceedings{li2027seeing,
  title     = {Seeing Is Not Judging: Evidence-Grounded Evaluation of
               Multimodal Models for Professional Preschool Environment Assessment},
  author    = {Li, Xingming and Dai, Zhuoyan and Yu, Ying and Cheng, Yixuan and Huang, Runke},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2027}
}
```
