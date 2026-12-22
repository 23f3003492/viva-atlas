# GitHub, W&B and Kaggle | Show how your work grew. | Viva and live coding
@lesson
**Examiners look at three pages before they ask about the model.** They want to see that you worked step by step and that the results are yours.

| Page | What they look for |
|---|---|
| GitHub commits | Regular work over several weeks |
| Weights & Biases (W&B) | Runs of each model, with curves |
| Kaggle submissions | Your scores, and which model made them |

**A run in W&B** stores one training: its settings, its curves and its result. Later you can see which setting gave which score.

```python norun
import wandb

run = wandb.init(project="my-project", name="bilstm-lr3", config={"lr": 1e-3, "epochs": 5})
for epoch in range(run.config.epochs):
    wandb.log({"train_loss": train_loss, "val_loss": val_loss, "val_f1": val_f1})
run.finish()
```

**Before the viva,** log in to all three and open them in separate tabs. Pick one good run, and be ready to explain its curves.
@end

## GitHub
### 6
Show your GitHub commit history. ~demo
> Commits are the diary of a project. Day by day you can see what was added: first the data, then a simple model, then better ones. Nobody expects the diary to be complete. But a story that grew over weeks looks different from one that appeared in a single night.
**In simple words:** the commit list is the diary of your project. The examiner wants to see that it was written over weeks.

**The guideline of the last term asked for steady progress over more than three weeks,** and some examiners clicked through the dates one by one. If you have a gap, say why, such as exams.

**What makes a good commit:** a small step and a clear message: "Add Dice loss and compare with BCE" instead of "update".

**Never invent a history.** Dates that were produced afterwards are easy to recognise, and that is a reason to fail.

W: Commit while you work. All commits on one day raise questions.

### 7
Show your milestones and your README. ~demo
> A README is the front door. Whoever comes in should understand within a minute what it is about, where everything is and how to start it. The milestones are the floors. If each has a sentence about what was reached there, nobody gets lost, not even you in three months.
**In simple words:** the README is the sign at the door. Whoever stands there should know what is inside.

**Six points for a good one:** what the task is, how to install it, how to train, how to predict, the result, and the folder structure.

**"Why does this milestone have so many commits?"** is a typical question. A true answer is always fine: "I corrected mistakes several times."

### 8
Explain the structure of your files.
> Order means that you know where something is without searching. Notebooks for trying out, code for reusing, results separately. What doesn't belong in Git: huge data and weights, because every version stays there forever. And a list of the versions, so that it runs for others too.
**In simple words:** a kitchen in which the knives lie with the knives.

**A structure that many used:** `notebooks/`, `src/` with `train.py`, `inference.py` and `utils.py`, `reports/`, `requirements.txt` and `README.md`.

**Why no weights in Git?** Files above 100 MB are refused by GitHub, and every version would be stored forever. Use W&B artifacts, Kaggle or Hugging Face.

W: Never commit API keys or tokens. If one was committed, revoke it, because it stays in the history.

## Weights & Biases
### 9
Show your W&B runs and explain one. ~demo
> A run is an experiment with a protocol. On the left, the settings, in the middle, the curves, at the end, the score. The curves tell the story: where did it stop getting better? It becomes really interesting only in comparison: a second run in which exactly one thing was different.
**In simple words:** the training log of an athlete: what was trained, how hard, and what came out.

**Be ready for these questions, which came again and again:** "What is on the axes?" "Where does it overfit?" "Which run is the best, and why?" "Show me all three models in one plot."

**The guideline asked for at least three comparable runs** with common metrics. Give them clear names, such as `unet-scratch-256`, so that you don't have to search.

**If the runs have different lengths,** compare the best value and not the last one.

F: The training loss falls and the validation loss rises. What does it mean? (Overfitting. The best model is the one before the rise.) | Why does the curve jump? (Small batches, a high learning rate, or few validation examples.)

### 10
Why did you use W&B? What did you log?
> After twenty experiments, nobody remembers which setting gave which result. W&B writes it down: automatically, for all of them, in the same form. So you can compare and also repeat something after weeks. It is the laboratory notebook of deep learning.
**In simple words:** without a logbook, a captain only knows where they are now, but not how they got there.

**The three lines that you should be able to explain:** `wandb.init(project=..., config=...)` starts a run and saves the settings. `wandb.log({...})` writes the values. `wandb.finish()` closes it.

**Artifacts** are files with a version number. Many saved their best weights there and loaded them again in the final notebook.

**What is the difference from TensorBoard?** W&B stores everything online and makes it easy to compare. TensorBoard runs locally.

F: Why are some runs missing or failed? (You explain it openly: tests, crashes, or a notebook that ran out of time.)

## Kaggle
### 11
Show your Kaggle submissions. Which model gave which score? ~demo
> The public leaderboard tempts you to choose what happens to work there. But it shows only a part of the test data. So your own validation should decide, and the leaderboard only confirms that nothing has gone wrong. Behind each score you should know which model it was.
**In simple words:** your list of shots at the goal, and which one went in.

**Know three things:** how many submissions you made, the score of each of the three models, and your rank.

**"Is the notebook you are showing the one with this score?"** If not, say so and explain the difference. Many showed a tidier version with fewer epochs. That was accepted when it was said openly.

F: Why not simply the best public score? (The public score uses only part of the test data. Choosing by it can overfit to that part.)

### 330
Your notebook runs out of time or GPU hours. What can you do?
> Learning takes hours, predicting takes minutes. So separate the two. One notebook trains and saves the best weights, another only loads them and predicts. If you save after each epoch, a crash costs you only one epoch and not the whole night.

**In simple words:** cook on Saturday, freeze it, and on Sunday you only warm it up.

**What was accepted in recent terms:** all three models in the registered notebook, with their training code, and the weights loaded from elsewhere. Read the rules of your own term, because this can change.

**What you should be able to say when asked:** "This cell trained the model for 25 epochs in version 12. Here is the W&B run. In this version, I load the result."

**To save hours:** test every change with 5% of the data and one epoch first. Most crashes come in the last cell, after three hours of training.
