# Explain your report and notebook | The part that takes the longest in almost every viva. | Viva and live coding
@lesson
**Tell it as a story of decisions, not as a list of cells.** For each step, use one sentence of this kind:

> "I saw **this** in the data, so I did **that**, and the score changed by **so much**."

**A plan for five minutes:**

| Part | Time | Say |
|---|---|---|
| Problem | 30 s | Input, output, metric |
| Data | 1 min | Size, classes, one finding |
| Preparation | 30 s | Tokens or spectrograms, length, split |
| Scratch model | 1.5 min | Every layer and its shape |
| Pretrained models | 1 min | Why this one, what you froze |
| Results | 30 s | Comparison, best model, limits |

**Give the scratch model the most time.** You built it yourself, so you are expected to know every line.

**Before the viva,** go through the notebook and answer three questions for each number: What does it do? Why this value? What would another value change?
@end

## Walk through
### 12
Take us through your report. ~demo
> A report answers one question, and everything in it serves this answer. So don't look for the pages but for the thread: what was the problem, what did you try, what came out, and where does it end? The comparison of the models is usually the heart, because there you can see what you really learned.
**In simple words:** the report is the film trailer of your project. Show the best scenes in the right order.

**At Level 2, the report can be the centre of the viva.** You may talk about it for 20 to 40 minutes before anybody opens the notebook. Pictures and tables help, because every one of them is something to talk about.

**What should be in it:** the problem and the metric, the data with two or three findings, the preparation, a drawing of the pipeline, the three models, the training settings with a reason for each, the comparison, the error analysis, and what you would do next.

**Remove what you can't explain.** Each technical word in the report is an invitation to ask. "TTA", "EMA" and "Lovász" sound good, until somebody says "please explain".

F: What is your main result? (One sentence with a number.) | Does the report match the notebook? (Check it before the viva. Different numbers cause difficult questions.)

### 13
Explain your notebook. ~demo
> A notebook has a hundred cells but only about eight sections. If you know what goes in and what comes out of each section, you know the notebook. Send one example through it, from the raw file to the prediction. Then every section has a reason, and you no longer have to remember any order.
**In simple words:** you show a visitor your house: this is the kitchen, here we cook. Not every spoon.

**A plan for ten minutes:** data and one picture (1), preparation (1), Dataset and augmentation (2), scratch model (2), pretrained models (1), training loop (1), results (1), prediction (1).

**Tips:** one topic per cell and not one giant cell. Headings. All three models in one notebook, so that you don't have to jump. The outputs must be visible.

**Expect to be stopped.** "Where is the training loop of the scratch model?" "Where do you load the weights?" Practise finding these places in five seconds.

W: Know every line, also those you took from documentation. Examiners stop at a random one.

### 15
Why is this line in your code? What happens without it?
> The best test for a line is to think it away. What would happen? An error, a worse result, or nothing at all? If nothing happens, you may not need it. If you know it, you understand the line better than through any definition. Try it out, because that takes a minute.
**In simple words:** if you can't say why a screw is there, somebody will ask whether you built the machine.

**Go through your notebook and mark every line that you couldn't explain.** Small things count too: an import that wasn't used, `num_workers`, `GradScaler`, `contiguous()`, or a number such as `1e-7`.

**The number `1e-7` or `eps`** is there so that nobody divides by zero.

**If you find a line without a purpose,** delete it and run the notebook again. If nothing changes, it stays deleted.

T: `clip_grad_norm_(model.parameters(), 1.0)`: "It limits the size of the gradients. Without it, the loss of my LSTM sometimes jumped. A lower learning rate would be an alternative."

## Your models
### 16
Which models did you use, and why these?
> Models in a project are like steps on a staircase. Each one answers a question that the step before left open. The baseline: what is possible without effort? The LSTM: does the word order help? The transformer: does previous knowledge help? If you tell it like this, the choice explains itself.
**In simple words:** a bicycle, a car and a lorry, and why each one was worth a try.

**The project rules asked for three:** one from scratch, one pretrained, and one of your choice. For each, prepare: name, idea, number of weights, strength, weakness, score.

**"Advantages and disadvantages of each?"** For example: "U-Net from scratch: I understand every layer, but it needs long training. ResNet34 U-Net: quick and good, but built for colour photos. SegFormer: sees the whole picture, but has weak borders."

**Know the parent, not only the child.** If you used MiT-B4, know what a vision transformer is.

F: Why not only the best one? (The comparison shows what each idea contributes.)

### 18
Explain your scratch model.
> Your own model consists of a few parts, and each changes the shape. If you write the shape on each arrow, you see at once whether everything fits. And how do you know that it can learn at all? Give it ten examples. If it learns them by heart, the parts are connected correctly.
**In simple words:** it is your own child. You should know its birthday.

**"Take pen and paper and write it down layer by layer."** Practise it until you can write the channels and sizes without looking:

```text
1 × 128 × 128  →  32 × 128 × 128  →  pool  →  64 × 64 × 64  →  pool  →  128 × 32 × 32   (bottleneck)
128 × 32 × 32  →  up, join 64  →  64 × 64 × 64  →  up, join 32  →  32 × 128 × 128  →  4 × 128 × 128
```

**How many convolutions are in it?** Count them. In the drawing above: 2 for each of the 5 blocks, 2 for going up, and 1 at the end, so 13 with the transposed ones.

**And the number of weights:** one line of code, and one line in your notes.

T: "Token IDs (32, 100) → embedding (32, 100, 128) → BiLSTM (32, 100, 128) → attention pooling (32, 128) → dropout and linear (32, 5)."
F: What does "from scratch" mean here? (The weights start at random. It doesn't mean that you avoid PyTorch layers.)

### 19
Why this architecture? Defend each layer.
> A layer without a task doesn't belong in the network. For each one, ask what would be missing without it. Without the embedding, there would be no meaning. Without pooling, no single answer. Without dropout, learning by heart. For the sizes, there is no theory, only experiments and what you saw in them.
**In simple words:** for each part of the machine: what would break if you took it out?

**An honest answer to "why 64?"** is: "It is the usual size in the U-Net paper. I tried 32, and the score fell by 0.02." Or simply: "I had no GPU time to compare."

**The question behind it** is whether you made decisions or copied. One decision of your own is enough, if you can explain it well.

W: "I found it online" ends the discussion badly. "I started from a common value and tested two others" is honest and strong.

### 17
Which paper or source did you use?
> Nobody starts from zero. A source is interesting if you can say what you took from it: an idea, a number, a building plan. And even more interesting is what you did differently, because your data was different. One source that you really read is worth more than ten names.
**In simple words:** say from whom you learned the recipe, and what you changed.

**Papers that fit many projects:** U-Net (2015, for medical pictures), ResNet (2015), "Attention Is All You Need" (2017), BERT (2018), EfficientNet (2019), SegFormer (2021).

**One sentence for each is enough.** Nobody expects that you have read all of it.

## Reflection
### 20
What was the hardest problem in your project?
> A problem that cost you two days has taught you more than everything that worked at once. Such stories have the same pattern: something was strange, you had a suspicion, you checked it, and in the end it was something else. If you remember one, you have a good example of how you work.
**In simple words:** a short detective story: the riddle, the clue, the solution.

**Real problems that work well as an answer:** the validation score was good and the leaderboard score low, because the masks were encoded in the wrong direction. The model marked defects on clean images, and a minimum area solved it. The GPU time ran out, and training was split into parts with checkpoints.

**Avoid "there were no problems".** Nobody believes it.

T: "The validation loss rose after epoch 2. The two curves showed overfitting. I added dropout and early stopping, and the F1 went from 0.71 to 0.75." Use your own numbers.

### 21
What did you learn from this project?
> Not "I know transformers now", but "I would do this differently next time". Learning shows itself in changed habits. For many it is that clean data brings more than a large model, or that without a fixed split you never know whether something got better.
**In simple words:** what would you tell yourself on the first day?

**A deeper version:** "What did you learn that you couldn't have learned without the project?" So not a definition, but an experience: "That the choice of the threshold brought more than the next larger model."

### 22
What are the limits of your solution? What would you do next?
> A model has a place where it fails, and you know it best. Perhaps a class of which there were only 40 examples. If you name this place exactly, the next step almost follows by itself. A limit without a number or an example is only a phrase.
**In simple words:** a craftsman knows where the table wobbles.

**Three limits that nearly every project has:** a single split, small images because of the memory, and no test with data from another source.

**Link the limit with the next step:** "Because I had only one split, I would train five folds next."

W: "Nothing, it works well" is a weak answer. Examiners often ask for a section on future work in the report.
