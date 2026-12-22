# Optimisers and learning rate | How large should each step be? | How a network learns
@lesson
**Imagine walking down a mountain in fog.** You can't see the valley, but you feel the slope under your feet, so you step downhill again and again.

- The height is the **loss**.
- The slope is the **gradient**.
- The length of your step is the **learning rate**.

**Steps that are too long** jump over the valley. **Steps that are too short** take forever.

```python
def walk(rate, steps=20):
    w = 0.0
    for _ in range(steps):
        gradient = 2 * (w - 3)        # the slope of (w - 3)², lowest at 3
        w = w - rate * gradient
    return round(w, 2)

print(walk(0.1), walk(0.001), walk(1.1))     # 2.97 0.12 -112.01
```

A rate of 0.1 arrives at 3. With 0.001 we hardly move. With 1.1 each step overshoots more than the last.

**Optimisers are different ways of walking:**

| Optimiser | Idea |
|---|---|
| SGD | Always the same step size |
| Momentum | Keeps some speed from earlier steps |
| Adam | A separate step size for each weight |
| AdamW | Adam with cleaner weight decay |
@end

## Optimisers
### 93
What is an optimizer, and why do we need one?
> backward tells you where it goes uphill for each weight. The optimizer decides what to make of it: in which direction and how far to go. The simplest one takes a small step downhill. Better ones remember the last steps or choose the length for each weight separately.

```drawing
gradient-descent
```

**In simple words:** you stand on a mountain in the fog. The gradient tells you which way is downhill. The optimizer decides how you walk: small steps, with a run-up, or carefully on loose stones.

**This is one of the most frequent theory questions,** always with the follow-up "Which one did you use, and why?" An answer: "AdamW, because it gives each weight its own step size and handles weight decay correctly. It is the usual choice for pretrained models."

**What do we optimise?** The weights, so that the loss gets smaller. Not the accuracy, and not the learning rate.

**The three parts belong together:** the loss says how wrong, backpropagation says who is to blame, and the optimizer makes the change.

### 230
What is the difference between gradient descent, SGD and mini-batch gradient descent?
> Before each step you want to know where it goes down. You can ask all the data: exact and slow. One example: fast and unreliable. Or a small group: usually right and still fast. That is mini-batch, and practically everyone does it. In PyTorch it is called SGD, whatever the size of the group.
**In simple words:** should the soup have more salt? Batch: eat the whole pot. Stochastic: taste one drop. Mini-batch: taste a spoon.

| | Per update | Path |
|---|---|---|
| Gradient descent | All data | Smooth, slow |
| Stochastic | 1 example | Very jumpy |
| Mini-batch | 16 to 256 | A good balance |

**Why is noise useful sometimes?** It shakes the model out of small hollows and tends to lead to solutions that also work on new data.

### 89
How does Adam work? How is it different from SGD?
> SGD treats all weights alike: the same step length for each. But some weights get strong signals and others weak ones. Adam keeps a little diary for each weight: where did it go on average, and how strong were the signals? From that it calculates a suitable step for each. So it usually works at once, without much adjusting.
**In simple words:** SGD is a walker with the same stride for every kind of ground. Adam takes larger steps where it is calm and smaller ones where it is bumpy, and it remembers the direction.

**The update, in words:** new weight = old weight − rate × (average direction) / (square root of the average size).

**The three famous numbers:** β1 = 0.9 (memory for the direction), β2 = 0.999 (memory for the size), and a learning rate of 0.001.

**What is "momentum"?** The memory for the direction. Like a ball that keeps rolling, it goes through small bumps.

**The price:** two more numbers are stored for each weight. A model with 100 MB needs about 200 MB more for Adam's memory.

F: What is bias correction? (Both averages start at 0 and are too small at first, so Adam scales them up in the early steps.) | Is SGD ever better? (With momentum and careful tuning, it can generalise better, for example for some image models.)

### 231
Why AdamW instead of Adam? What is weight decay?
> Weight decay is a rubber band that pulls every weight a little towards 0, so that none becomes huge. In Adam, this pull is mixed with the gradient and then distorted along with it. AdamW separates the two: first the step, then the rubber band, equally strong for all. That sounds small but works better for transformers.
**In simple words:** weight decay is a rubber band that pulls every weight gently towards zero. In Adam, the band is also stretched by the adaptive step, so it pulls some weights hardly at all. AdamW pulls all of them equally.

**"What is the difference between Adam and AdamW?"** The one-sentence answer: "In AdamW, the weight decay is separated from the gradient and applied directly to the weights."

```text
Adam + L2:   g = g + λw, then the adaptive step        (decay is rescaled)
AdamW:       w = w - rate × adaptive step - rate × λ × w
```

**What is usually left out of the decay?** Biases and the weights of normalisation layers.

**The W** stands for *weight decay*.

F: A common value? (0.01.)

### 306
What are momentum and RMSprop?
> Two ideas that make plain gradient descent better. Momentum: a ball that rolls doesn't stop at every little stone, so remember the direction. RMSprop: on steep slopes take short steps, on flat ones long steps, so remember how steep it was. Adam puts the two together.

```drawing
momentum
```

```text
momentum:  v = 0.9 v + g                 w = w - rate × v
RMSprop:   s = 0.9 s + 0.1 g²            w = w - rate × g / √s
```

**In simple words:** momentum gives you speed. RMSprop gives you good shoes.

**By hand for momentum:** the gradient is always 1. The steps become 1, 1.9, 2.71 and so on, up to 10. So in a constant direction, it becomes ten times as fast.

**In PyTorch:** `torch.optim.SGD(params, lr=0.01, momentum=0.9)`. SGD with momentum is still a strong choice for image models.

## Learning rate
### 232
What is the learning rate? What happens if it is too high or too low?
> It is the length of each step on the way down. Too long, and you jump over the valley and perhaps out of it: the loss grows. Too short, and you arrive someday or never. Because it changes so much, it is the first knob that you turn.

```drawing
learning-rates
```

**In simple words:** parking a car. With steps of two metres you never get into the space. With steps of one millimetre you never finish.

**How to see it in the curve:** a zigzag or a rising loss → too high. An almost flat line that still falls at the end → too low. A quick fall and then a flat line at a high level → try a scheduler.

**Typical values:** 1e-3 for a model from scratch with Adam, and 1e-5 to 1e-4 for pretrained layers.

**If the loss becomes NaN,** the rate is the first suspect. Divide it by ten.

### 233
Why is the learning rate low for a pretrained model?
> A pretrained model is like an experienced musician who is to learn a new piece. Small corrections are enough. If you shake them hard, they forget what they knew. So the pretrained layers get tiny steps. The new classifier on top is a beginner and may take larger ones.
**In simple words:** you don't renovate a finished painting with a broom.

**Different rates for different parts:** a U-Net with a pretrained encoder often uses 1e-4 for the encoder and 1e-3 for the new decoder. In PyTorch, you pass two groups to the optimizer.

**A sign that it was too high:** the loss is good at the very beginning, because of the pretraining, and then gets worse in the first epoch.

F: What is this damage called? (Catastrophic forgetting.)

### 90
Why do you use a learning rate scheduler?
> At the start you are far from the goal, and long steps save time. Near the goal, you would jump back and forth over it. So a scheduler makes the steps shorter over time. Pay attention to when it is called: some want to be called after each batch, others after each epoch.

```drawing
lr-schedule
```

**In simple words:** on the motorway you drive fast. In front of your garage, you roll.

**"Explain cosine annealing."** The rate starts at its highest value and falls along half a cosine wave: slowly at first, quickly in the middle, and very gently at the end.

```text
rate = min + ½ × (max - min) × (1 + cos(π × step / total steps))
```

**The code:**

```python
w = torch.nn.Parameter(torch.zeros(1))
optimizer = torch.optim.AdamW([w], lr=1e-3)
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=10)
rates = []
for epoch in range(10):
    rates.append(optimizer.param_groups[0]["lr"])
    optimizer.step()
    scheduler.step()                       # after optimizer.step()
print([f"{r:.4f}" for r in rates[::3]])    # ['0.0010', '0.0008', '0.0003', '0.0000']
```

**A mistake to avoid:** `T_max` must fit how often you call `step`: the number of epochs, or the number of all batches.

| Scheduler | What it does |
|---|---|
| StepLR | Drops the rate after a fixed number of epochs |
| Cosine | Lowers it along a smooth curve |
| Linear with warmup | Rises first, then falls in a straight line |
| ReduceLROnPlateau | Drops it when the validation loss stops improving |

### 234
What is warmup?
> You don't drive off in fifth gear. In the first moments, the gradients are large and the diary of Adam is still empty, so it would guess wrongly. Warmup begins with tiny steps and increases them slowly. This protects above all pretrained weights from being ruined in the first minute.

```drawing
lr-schedule
```

**In simple words:** you don't start an engine in winter at full speed.

**Why does Adam need it?** Its averages are calculated from only a few batches at the start, so the step sizes are unreliable.

**An example:** 1,000 steps in total, 100 of warm-up. The rate rises from 0 to 1e-4 in the first 100, and then falls to 0 along a cosine.

**What goes wrong if it is too long:** in a short training, the model never reaches the full rate. The curves then look like underfitting, although the settings are fine.

## Gradient problems
### 91
What are vanishing and exploding gradients?
> In a game of whispers with fifty people, hardly anything arrives. The learning signal is multiplied at each layer. If the numbers are below 1, almost nothing is left at the front: vanishing. If they are above 1, it grows beyond all limits, and you see NaN: exploding. The deeper or longer, the worse.

```drawing
vanishing
```

**In simple words:** the game "Chinese whispers". After twenty people, hardly anything is left of the message, or it has grown into a wild story.

**With numbers:** 0.25 to the power of 10 is about 0.000001. 1.5 to the power of 50 is about 640 million.

**How to notice them:** vanishing: the first layers hardly change, and the loss stays flat. Exploding: the loss suddenly becomes huge or NaN.

**What helps in the networks of your project?** In ResNet and U-Net, the shortcuts. In all modern CNNs, batch norm and ReLU. In LSTMs, the gates.

| Problem | Remedies |
|---|---|
| Vanishing | ReLU or GELU, residual connections, normalisation, LSTM gates |
| Exploding | Gradient clipping, lower learning rate, good initialisation |

### 235
What is gradient clipping? What is grad_norm?
> Sometimes a batch shouts so loudly that the weights are thrown completely off course. Clipping turns the volume down to a maximum. The direction stays the same, only the length of the step is limited. `grad_norm` is the measured volume. Against signals that are too quiet, it doesn't help.
**In simple words:** a speed limit. Below it you drive as you like. Above it, you are slowed down, but your direction stays the same.

**By hand:** the gradient is (30, 40), so its length is 50. The limit is 1. Everything is divided by 50: (0.6, 0.8). The length is now 1, and the direction is unchanged.

**With mixed precision,** you must call `scaler.unscale_(optimizer)` first. Otherwise you cut the enlarged gradients.

**Watch the norm in W&B.** Rare peaks are normal. If it is above the limit all the time, the learning rate is too high.

F: Where does the line go? (Between `loss.backward()` and `optimizer.step()`.)

## Tuning
### 92
Which hyperparameters did you tune, and how?
> You can't try everything, so begin with what changes the most: the learning rate, then the length and the batch size, then dropout. Change one thing at a time and compare on the same validation data. If you change three things and it gets better, you don't know why.
**In simple words:** turn one knob at a time, or you won't know which one helped.

**The order that brings most:** learning rate → size of the images or length of the texts → augmentation → loss → batch size → the rest.

**"I only tried two values" is a fair answer** in deep learning, because each try costs hours. Say what you would test next, and why.

**What examiners don't like:** many changes at once. "In run 5 I changed the loss, the sampler and the scheduler. The score rose, but I can't say why."

F: How do you choose the range for the learning rate? (Powers of ten, such as 1e-5, 1e-4, 1e-3, and then finer around the best one.)
