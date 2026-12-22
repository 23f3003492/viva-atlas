# Activation functions | Why a network needs more than multiplication. | How a network learns
@lesson
**Without activation functions, a deep network is only a straight line.** Doubling and then tripling a number is the same as multiplying by 6 once. In the same way, ten linear layers in a row can do no more than one.

An activation function puts a bend after each layer. With many bends, the network can follow any curve.

| Function | What it does | Used for |
|---|---|---|
| ReLU | Negative becomes 0, positive stays | Hidden layers |
| GELU | A smooth ReLU | Transformers |
| Tanh | Squeezes to -1 … 1 | Inside RNNs |
| Sigmoid | Squeezes to 0 … 1 | Yes/no output, gates |
| Softmax | Turns scores into shares that add up to 1 | Choosing one class |

```python
x = torch.tensor([-2.0, 0.0, 2.0])
print(torch.relu(x))              # tensor([0., 0., 2.])
print(torch.sigmoid(x))           # tensor([0.1192, 0.5000, 0.8808])
print(torch.softmax(x, dim=0))    # tensor([0.0159, 0.1173, 0.8668])
```
@end

## Hidden layers
### 77
What are activation functions, and why do we need them?
> If you put ten rulers one after the other, you still get only a straight line. It is the same with linear layers. Only when there is a bend between them can the network form curves, and with many bends nearly any shape. This bend is the activation function.

```drawing
activations
```

**In simple words:** with a ruler you can only draw straight lines, however often you use it. The activation function lets the pencil bend.

**The proof in one line:** 3 × (2x + 1) + 4 = 6x + 7. Two linear layers are still one line.

**"Name some, with their formulas."**

| Name | Formula | Range |
|---|---|---|
| ReLU | max(0, x) | 0 and above |
| Leaky ReLU | x, or 0.01x if negative | All numbers |
| Sigmoid | 1 / (1 + e⁻ˣ) | 0 to 1 |
| Tanh | (eˣ − e⁻ˣ) / (eˣ + e⁻ˣ) | −1 to 1 |
| Softmax | e^(xᵢ) / Σ e^(xⱼ) | 0 to 1, sum 1 |

**"Draw them."** ReLU is a flat line and then a diagonal. Sigmoid is an S between 0 and 1. Tanh is the same S between −1 and 1.

F: What does non-linear mean in simple words? (The output doesn't change in step with the input. Doubling the input doesn't always double the output.)

### 78
What is ReLU? Compare it with Leaky ReLU and GELU.
> The simplest bend: everything negative becomes 0, everything positive stays. That is ReLU. It is quick, and the learning signal doesn't get weaker. The weakness is that with 0 nothing more is learned. Leaky ReLU therefore lets a little of the negative through. GELU rounds the corner off, and transformers like that.

```drawing
relu-family
```

**In simple words:** a door that opens in one direction. Positive numbers pass, and negative ones are stopped.

**"Is ReLU zero-centred? Which activation function is?"** ReLU isn't, because it never gives a negative number. Tanh is. For layers, being centred at zero is helpful, because then the updates of the weights don't all have the same sign.

**Then why is ReLU used so much?** It is cheap, and its slope of 1 doesn't make the gradient smaller. Batch norm takes care of the centring.

**Newer ones to name:** GELU in transformers, and SiLU (also called Swish), x · sigmoid(x), in EfficientNet.

F: Is ReLU linear? (No. Each half is a straight line, but the bend at 0 makes it non-linear.) | Why ReLU and not sigmoid in hidden layers? (The slope of sigmoid is at most 0.25, so gradients shrink with each layer.)

### 219
What is the dying ReLU problem?
> A neuron with ReLU that gets only negative values always says 0. And because the slope there is 0 as well, it gets no signal on how it could change. It is dead. This often happens after a step that was too large. A smaller learning rate or an activation that also lets a little of the negative through prevents it.

```drawing
relu-family
```

**In simple words:** an employee who has been told "no" too often and now says nothing at all. Nobody notices, and nobody corrects them.

**How to find out:** look at how many outputs of a layer are always 0. A few are normal. If it is more than half, something is wrong.

**"What is the problem with Leaky ReLU?"** It has one more number to choose (the slope), it isn't always better, and it no longer gives real zeros, which made ReLU networks sparse and quick.

### 79
What is the sigmoid function? How is tanh different?
> Both press any number into a narrow range, in the shape of an S. Sigmoid gives 0 to 1, which fits a probability. Tanh gives -1 to 1, so its middle is 0. At the ends, both curves are nearly flat, and where it is flat, there is hardly any learning signal. That is why they are rarely used inside deep networks.

```drawing
activations
```

**In simple words:** sigmoid answers "how much, from nothing to everything". Tanh answers "how much, and in which direction".

**Three values of the sigmoid to know:** 0 → 0.5, 2 → about 0.88, and −2 → about 0.12.

**The slope is at most 0.25** (at x = 0). After ten layers, at most 0.25 to the power of ten is left, which is about a millionth. That is why it isn't used in hidden layers any more.

**Where does it still belong?** In the output for yes/no questions, in segmentation masks with several labels per pixel, and in the gates of an LSTM.

## Output layer
### 80
What is softmax? Give the formula.
> The network gives a score to each class, for example 2, 1 and 0.1. But how likely is each? Softmax first makes all the scores positive with the e-function, which strongly favours the largest, and then divides by the sum. So everything adds up to 1, like slices of a cake.

```drawing
softmax
```

**In simple words:** an election. Each candidate's score is turned into a share of the votes, and all shares together are 100%.

**By hand for 2, 1, 0:** e² = 7.39, e¹ = 2.72, e⁰ = 1. The sum is 11.11. The shares are 0.67, 0.24 and 0.09.

**Why the exponential?** It makes everything positive and stretches the lead of the best one.

**Adding the same number to all scores changes nothing.** That is why programs subtract the largest score first. It avoids huge numbers.

T: The scores 2, 1 and 0 become 0.67, 0.24 and 0.09.
F: Why not divide by the sum directly? (Scores can be negative, and the sum can be 0.) | What does temperature do? (Dividing the scores by a temperature above 1 makes the result flatter, below 1 sharper.)

### 220
Softmax or sigmoid: when do you use which?
> It depends on whether the answers exclude each other. An animal is a cat or a dog: they compete for one cake, so softmax. A film can be funny and sad: each label gets its own yes or no, so sigmoid. If you use softmax there, one label takes away probability from another without reason.

```drawing
softmax-sigmoid
```

**In simple words:** softmax is a radio button, where you can choose only one. Sigmoid is a list of checkboxes.

**In segmentation this is an important decision.** If a pixel can belong to only one class, use softmax with a background class. If it can belong to several defects at once, or to none, use one sigmoid per class. "What if one pixel can belong to two classes?" is a typical question.

**The loss must fit:** softmax with `CrossEntropyLoss`, sigmoid with `BCEWithLogitsLoss`. Both expect raw scores.

F: What if you use softmax for multi-label data? (If two labels are true, they must share the 1, so neither can get close to 1.)

### 221
What are logits? How are they different from probabilities?
> Logits are the raw scores that come out of the last layer, before anybody makes probabilities of them. They can be -3 or 12. For the question "which class?", you don't need the conversion, because the largest score stays the largest. You need it only if you want to know how sure the model is.
**In simple words:** logits are the points in a game. Probabilities are the shares of the prize money.

**Where does the word come from?** For two classes, the logit is log(p / (1 − p)). A logit of 0 means 50%.

**Why keep the raw scores as long as possible?** The loss functions of PyTorch calculate more exactly with them. For an ensemble, on the other hand, one usually averages the probabilities, because the raw scores of different models have different sizes.
