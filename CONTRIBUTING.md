# Contributing

Thank you for helping the next student. If you don't write code, [open an issue](https://github.com/23f3003492/viva-atlas/issues/new/choose) with the topic that is missing. That is already a big help.

## Change an answer

You need Python 3. Node.js is optional and only checks the scripts.

1. Edit the chapter in `<project>/content/`.
2. Build the project, for example `python mlp/build.py`. Never edit `data.js` by hand.
3. Open `index.html` and look at your change.
4. Run `python tools/check.py`. It also tells you if a number on the home page or in the README has to change.
5. Add a line to `PROGRESS.md` that says in simple words what changed.
6. Commit the content file together with `data.js` and open a pull request.

## How a question is written

```text
## Structure
### 64
What does the `name` attribute do? ~theory
> What it is and why it exists, in a few sentences a beginner understands.

The explanation in Markdown, with an example or code.
F: A follow-up question | Another one
```

- `##` starts a group of questions.
- `###` holds the question's number in `content/questions.json`. Several numbers merge repeated questions into one. Keep existing numbers, because progress and bookmarks use them.
- A drawing is an SVG file in `<project>/content/drawings/`. Put its name in a code block marked `drawing`. Use the colour classes of the existing ones, and design it 360 wide so that it is readable on a phone.
- The type after `~` is `theory`, `code`, `demo` or `change`.

For a new question, use a free number and add an entry to `questions.json` too. If that is too much, open an issue instead.

## Style

- Teach the idea, so that the reader can explain it in their own words. Don't write lines to memorise, such as "I use this because".
- Use simple words and short sentences. Explain every new term.
- Keep answers general, so that they fit any student's project.
- Never add anything about examiners, question sheets, names, roll numbers, phone numbers or copied chat messages.

## Dates, mails and rules

These change every term. Edit `<project>/info.js`, check every link against the official documents and update the date in `note`.

## License

By contributing you agree that your code is published under the [MIT License](LICENSE) and your content under [CC BY 4.0](LICENSE-CONTENT.md).
