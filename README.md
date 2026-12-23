<div align="center">

# Viva Atlas

**The ultimate guide to your IIT Madras BS project viva.**<br>
Every question they ask. Every answer you need.

[**Open the website**](https://viva-atlas.vercel.app)

[![Check](https://github.com/23f3003492/viva-atlas/actions/workflows/check.yml/badge.svg)](https://github.com/23f3003492/viva-atlas/actions/workflows/check.yml)

<a href="https://viva-atlas.vercel.app"><img src="docs/images/home.png" alt="The Viva Atlas home page with its five projects" width="840"></a>

</div>

## Projects

| Project | Course | Chapters | Questions |
|---|---|--:|--:|
| [**MAD1**](https://viva-atlas.vercel.app/mad1) | Modern Application Development I | 25 | 331 |
| [**MAD2**](https://viva-atlas.vercel.app/mad2) | Modern Application Development II | 28 | 326 |
| [**MLP**](https://viva-atlas.vercel.app/mlp) | Machine Learning Practice | 35 | 478 |
| [**GenAI**](https://viva-atlas.vercel.app/genai) | Deep Learning and Generative AI | 30 | 319 |
| [**BDM**](https://viva-atlas.vercel.app/bdm) | Business Data Management | 16 | 139 |

## What you get

- **One path per project.** Chapters go from the basics to the viva day, and each one starts with a short lesson.
- **Made for understanding.** Each answer explains the idea first, then shows it with examples, drawings and code. At the end you can check yourself.
- **Concepts first.** You learn the ideas behind the questions, so that you can explain your own project. **Most important** shows where to start.
- **A study plan.** Choose the day of your viva, and get a list for every day until then, the most important questions first.
- **Practise with your own work** (MLP and GenAI). Your own AI writes questions about your notebook, and an examiner asks them, from easy to hard. A second tool lists what to improve in the notebook. The website never gets it.
- **Everything around the viva.** A checklist for the last days, and advice from seniors.
- **Works on a phone and offline.** Progress and bookmarks stay in your browser. There is no account. The website only counts page views, anonymously and without cookies.

<div align="center">
<img src="docs/images/phone.png" alt="Three phone screens: the chapters of a project, an answer and the most important questions" width="840">
</div>

## Use it offline

[Download the ZIP](https://github.com/23f3003492/viva-atlas/archive/refs/heads/main.zip), extract it and open `index.html`. There is nothing to install.

## How it is built

Plain HTML, CSS and JavaScript, without a framework or dependencies. Python turns the text files into the data that the pages show.

```text
index.html          home page
assets/             styles and scripts shared by all pages
mad1/ mad2/ mlp/ genai/ bdm/
  content/          lessons, questions and answers as Markdown
  build.py          turns content/ into data.js
  advice.js         checklist and seniors' advice
tools/              the builder and the checks
```

Every push to `main` is checked by GitHub Actions and published by Vercel.

## What changed

[PROGRESS.md](PROGRESS.md) lists all changes in simple words.

## Contribute

Is a topic missing, or is an answer wrong? [Open an issue](https://github.com/23f3003492/viva-atlas/issues/new/choose), or read [CONTRIBUTING.md](CONTRIBUTING.md) to change it yourself.

## License

The code is under the [MIT License](LICENSE). The lessons, questions and answers are under [CC BY 4.0](LICENSE-CONTENT.md), so you may share and change them if you give credit.

---

Viva Atlas teaches concepts. It has no information about examiners and no question sheets. For dates and rules, look at the official course documents.
