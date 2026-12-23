<div align="center">

<a href="https://viva-atlas.vercel.app"><img src="docs/images/home.png" alt="The Viva Atlas home page: the ultimate guide to your IIT Madras project viva" width="880"></a>

# Viva Atlas

**Understand your project so well that you can explain it in your own words.**<br>
A free guide to the five project vivas of the IIT Madras BS diploma.

### [Open viva-atlas.vercel.app →](https://viva-atlas.vercel.app)

[![Check](https://github.com/23f3003492/viva-atlas/actions/workflows/check.yml/badge.svg)](https://github.com/23f3003492/viva-atlas/actions/workflows/check.yml)
[![Code: MIT](https://img.shields.io/badge/code-MIT-4a76f0)](LICENSE)
[![Content: CC BY 4.0](https://img.shields.io/badge/content-CC%20BY%204.0-2ec79f)](LICENSE-CONTENT.md)

[Learn](#learn) · [Plan](#plan) · [Practise](#practise) · [Improve](#improve) · [Use it offline](#use-it-offline) · [Contribute](#contribute)

</div>

## Choose your project

| Project | Course | Chapters | Questions |
|---|---|--:|--:|
| [**MAD1**](https://viva-atlas.vercel.app/mad1) | Modern Application Development I | 25 | 331 |
| [**MAD2**](https://viva-atlas.vercel.app/mad2) | Modern Application Development II | 28 | 326 |
| [**MLP**](https://viva-atlas.vercel.app/mlp) | Machine Learning Practice | 35 | 478 |
| [**GenAI**](https://viva-atlas.vercel.app/genai) | Deep Learning and Generative AI | 30 | 319 |
| [**BDM**](https://viva-atlas.vercel.app/bdm) | Business Data Management | 16 | 139 |

No account, no ads, nothing to install.

## Learn

Every project is a path from the basics to the viva day. Every answer explains the idea first, in simple words, and then shows it with a drawing, an example or code. At the end, you can check yourself.

<img src="docs/images/answer.png" alt="An answer about overfitting, with a simple explanation and a drawing" width="880">

## Plan

Choose the day of your viva and how long you can learn each day. You get a list for every day, the most important questions first. What you don't finish is planned again, and the viva day is for revision.

<img src="docs/images/plan.png" alt="The study plan: seven days left, six of today's 28 questions mastered" width="880">

## Practise

An examiner asks you about **your own** notebook and digs into what you leave out. You choose the topic, and how strict it gets. Available for MLP and GenAI.

<img src="docs/images/viva.png" alt="A practice viva: the examiner asks what happens without optimizer.zero_grad(), and then asks further" width="880">

Your notebook never reaches this website. Your own AI reads it and writes the questions, and your browser asks them:

```mermaid
flowchart LR
    A[Your notebook] --> B[Your AI<br>ChatGPT, Gemini, Claude]
    P[Prompt from<br>Viva Atlas] --> B
    B -->|questions as text| C[Viva Atlas<br>in your browser]
    C --> D[Practice viva<br>and what to learn]
```

## Improve

The same way, your AI looks for what an examiner would attack. You get a list to tick off: where the problem is, why it matters, how to fix it, and what you could say if somebody asks.

<img src="docs/images/improve.png" alt="A list of improvements for a notebook, with one of four points fixed" width="880">

## On your phone

<img src="docs/images/phone.png" alt="Three phone screens: an answer about the break-even point, the study plan and a practice viva" width="880">

## Use it offline

[Download the ZIP](https://github.com/23f3003492/viva-atlas/archive/refs/heads/main.zip), extract it and open `index.html`. That's all.

Your progress, bookmarks and plans stay in your browser. The website only counts page views, anonymously and without cookies.

## Contribute

Is an answer wrong or hard to understand? [Open an issue](https://github.com/23f3003492/viva-atlas/issues/new/choose). You don't need to write code for that.

To change something yourself, you only need Python:

```bash
git clone https://github.com/23f3003492/viva-atlas.git
cd viva-atlas

# change a text in mlp/content/, then build the project again
python mlp/build.py

# check everything before you open a pull request
python tools/check.py
```

[CONTRIBUTING.md](CONTRIBUTING.md) explains how the texts are written.

<details>
<summary><strong>How it is built</strong></summary>

<br>

Plain HTML, CSS and JavaScript, without a framework or dependencies. Python turns the text files into the data that the pages show. Every push to `main` is checked by GitHub Actions and published by Vercel.

```text
index.html          home page
assets/             styles and scripts shared by all pages
mad1/ mad2/ mlp/ genai/ bdm/
  content/          lessons, questions and answers as Markdown, and the drawings
  build.py          turns content/ into data.js
  advice.js         checklist and seniors' advice
  viva.js           the prompts for the practice viva (MLP and GenAI)
tools/              the builder and the checks
```

[PROGRESS.md](PROGRESS.md) lists all changes in simple words.

</details>

## License

The code is under the [MIT License](LICENSE). The lessons, questions, answers and drawings are under [CC BY 4.0](LICENSE-CONTENT.md), so you may share and change them if you give credit.

<br>

<div align="center">

If Viva Atlas helped you, a ⭐ helps the next student to find it.

<sub>An independent project, not an official website of IIT Madras. It teaches concepts and has no information about examiners. For dates and rules, look at the official course documents.</sub>

</div>
