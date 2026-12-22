# Neural networks from zero | What a layer does, and how to count its weights. | Start here
@lesson
**A neuron is a tiny voter.** It looks at some numbers, decides how important each one is, and gives one number back.

**With numbers:** should we go for a walk? Sunshine is 1 and wind is 0.5.

- The neuron finds sunshine good (weight 2) and wind bad (weight -1).
- It starts with a small mood of its own (bias 0.5).
- `1 × 2 + 0.5 × (-1) + 0.5 = 2`. A high number means yes.

**A layer** is many neurons looking at the same inputs. **A network** is a row of layers: the output of one is the input of the next. Training means finding good weights and biases.

**A tensor is a box of numbers.** Its shape says how many there are in each direction. Shapes explain most errors, so always print them.

```python setup
import torch
import torch.nn as nn
import torch.nn.functional as F

torch.manual_seed(42)      # the same random numbers every time
```

```python
layer = nn.Linear(4, 3)    # 4 numbers in, 3 numbers out
x = torch.randn(8, 4)      # 8 examples with 4 numbers each
print(layer(x).shape)      # torch.Size([8, 3])
```

The later examples also start with these imports.
@end

## The parts
### 75
What is a neural network, and how does it work?
> A single neuron does very little: it weighs its inputs, adds them up and passes on the result with a bend in it. The power comes from the layers. The first ones see simple things such as edges, the next ones put them together to shapes, and the last ones to objects. Learning means shifting all the weights a little until the answers are right.

```drawing
network
```

**In simple words:** a chain of filters. The first notices simple things, such as an edge or a single word. The next ones combine them, until the last can say "this is a scratch" or "this person is angry".

**One neuron by hand:** inputs 2 and 3, weights 0.5 and −1, bias 1. The sum is 2 × 0.5 + 3 × (−1) + 1 = −1. ReLU makes it 0.

**"What happens if I pass one input through the network?"** In training: forward pass, loss, backward pass, update. In use: only the forward pass.

**Why "deep"?** Because there are many layers. Each one makes the description a little more abstract.

F: Why is it called a neuron? (The idea was loosely inspired by brain cells, which fire when their inputs are strong enough. It is only a rough comparison.) | What is an MLP? (A multilayer perceptron: a network with only fully connected layers and activations.)

### 203
What do weights and biases do?
> Imagine deciding whether to go to a party. How much each thing counts, music, friends, distance, is a weight. How much you like going out in general, whatever the circumstances, is the bias. A neuron decides in the same way: inputs times weights, plus bias. Both numbers are learned.

```drawing
neuron
```

**In simple words:** the weights are how much you listen to each adviser. The bias is your own mood before anybody speaks.

**An example:** will you go to the cinema? Good film +2, rain −1, and you like going out in general: +0.5. These are two weights and a bias.

**Without a bias,** every line would have to go through zero. The network could still learn something, but it would need more neurons.

**Where are they in code?** `layer.weight` and `layer.bias`. In a layer right before batch norm, the bias is often switched off (`bias=False`), because batch norm has its own shift.

### 204
How are the weights initialised? Why not with zeros?
> If all the neurons in a layer begin with the same weights, they all learn the same thing, and a hundred of them are worth no more than one. So they start with small random numbers. "Small" has to be right too: if they are too large, the values grow from layer to layer, and if they are too small, they fade away.
**In simple words:** if all students in a group start with the same idea and always hear the same criticism, they always stay the same. You have only one student, copied many times. Random starts make them different.

**Why is the size important?** In 20 layers, a signal that shrinks to 80% in each one is at 1% in the end. One that grows by 20% is 38 times as large.

**What He and Xavier do:** they choose the spread of the random numbers by the number of inputs of a layer, so that the signal keeps about the same strength.

**PyTorch does something sensible by default,** so in most projects you didn't have to set it. For a pretrained model, only the new last layer starts at random.

### 205
What is a tensor? What do the dimensions of your input mean?
> A single number, a row, a table, a stack of tables: a tensor is the general word for all of them. The dimensions tell you how to read it. An image batch of (32, 3, 224, 224) means: 32 images, 3 colours, 224 high, 224 wide. If you can read a shape like a sentence, you find most errors in deep learning.

```drawing
tensor-shapes
```

**In simple words:** a single number is a point, a list is a line, a table is a square, and a stack of tables is a cube. All of them are tensors.

**Read a shape aloud:** `(16, 3, 224, 224)` means "16 images, 3 colours, 224 high, 224 wide".

**The most common error in live coding is about shapes:** "mat1 and mat2 shapes cannot be multiplied". Print the shape before the line that fails, and you nearly always see the reason.

**Useful commands:** `x.shape`, `x.unsqueeze(0)` adds a dimension, `x.squeeze()` removes those of size 1, `x.permute(...)` changes the order, and `x.view(...)` or `x.reshape(...)` changes the form.

**What is the difference from NumPy?** A tensor can live on the GPU and can remember how it was made, for the gradients.

| Data | Usual shape |
|---|---|
| Token IDs | batch, length |
| Embedded text | batch, length, embedding size |
| Images | batch, channels, height, width |
| Class scores | batch, classes |

### 206
What is the difference between a parameter and a hyperparameter?
> Who chooses the number? If the network finds it out during training, it is a parameter: all the weights and biases, often millions. If you set it beforehand, it is a hyperparameter: the learning rate, the batch size, the number of layers. So the second kind are the rules by which the first kind is learned.
**In simple words:** the recipe says 180 degrees and 40 minutes: hyperparameters. What happens inside the cake is up to the oven: parameters.

**A quick test:** is it changed by `optimizer.step()`? Then it is a parameter. Do you write it in the settings? Then it is a hyperparameter.

**Borderline cases:** the running averages in batch norm are neither. They are not learned with gradients, but calculated during training. PyTorch calls them buffers.

### 296
What are the most important tensor operations in PyTorch?
> A tensor is often right in its content but wrong in its form. Then you don't change the numbers, only the arrangement: put them into another shape, swap two dimensions, add an empty one, glue two tensors together. These few operations are the everyday work, and nearly every error message in live coding is about one of them.

```python
x = torch.arange(12)
print(x.view(3, 4).shape, x.view(3, -1).shape)             # both (3, 4); -1 means "work it out"
image = torch.zeros(64, 48, 3)
print(image.permute(2, 0, 1).shape)                        # torch.Size([3, 64, 48]), channels first
print(image.unsqueeze(0).shape)                            # torch.Size([1, 64, 48, 3])
a, b = torch.zeros(2, 5), torch.zeros(2, 5)
print(torch.cat([a, b], dim=0).shape, torch.stack([a, b]).shape)      # (4, 5) and (2, 2, 5)
```

**In simple words:** the numbers stay the same. You only arrange them in other boxes.

| Operation | What it does |
|---|---|
| `view`, `reshape` | New form, same order of numbers |
| `permute`, `transpose` | Swaps dimensions |
| `cat` | Joins along an existing dimension |
| `stack` | Joins along a new dimension |
| `*` and `@` | Place by place, and matrix product |

**The mistake with images:** `view` instead of `permute`. The shape is then right, but the picture is completely mixed up.

**Broadcasting** means that PyTorch stretches a small tensor to fit a large one, such as `(8, 3, 1, 1)` and `(8, 3, 64, 64)`.

F: What is the difference between `view` and `reshape`? (`view` needs the numbers to lie next to each other in memory. `reshape` makes a copy if they don't.)

## Size
### 76
How do you calculate the number of trainable parameters?
> Count the connections. If 100 inputs meet 50 neurons, each neuron has 100 weights and one bias: 100 × 50 + 50 = 5,050. An embedding is just a table, so rows times columns. If you do this for every layer and add it up, you have the size of the model. PyTorch can check whether you calculated correctly.

```drawing
count-weights
```

**In simple words:** count the cables between two rows of lamps, and add one switch for each lamp in the second row.

**A typical question:** "4 inputs, one hidden layer with 6 neurons, 3 outputs, with bias. How many parameters?" 4 × 6 + 6 = 30, and 6 × 3 + 3 = 21. Together **51**.

**For a convolution:** (kernel height × kernel width × input channels + 1) × output channels. For 3 × 3, 3 input channels and 64 filters: (27 + 1) × 64 = 1,792. The size of the image doesn't matter.

**What has none:** ReLU, pooling, dropout, flatten, and softmax.

**Batch norm** has 2 for each channel: scale and shift.

```python
net = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
print(sum(p.numel() for p in net.parameters() if p.requires_grad))   # 418
```
T: 10 × 32 + 32 = 352, and 32 × 2 + 2 = 66. Together that is 418.
F: How does a larger embedding change the count? (The embedding table grows, and so does the layer that reads it.) | Does ReLU have parameters? (No.)

### 207
How do you choose the number of layers and neurons?
> There is no formula, but there is a procedure. The two ends are given: the input by the data, the output by the number of classes. In between, begin small. Can the network learn a few examples by heart? If not, it is too small, or there is a mistake. Then make it larger, as long as the validation score rises.
**In simple words:** you choose the size of a suitcase by the length of the journey, not by a formula.

**A practical way:** begin with a model that is known to work for this kind of data. Check that it can learn 10 examples by heart. If it can't, it is too small or something is broken. Then train on everything and watch the gap to the validation score.

**Deeper or wider?** Deeper lets it combine patterns in more steps. Wider lets it know more patterns at each step.

**An honest answer is fine:** "I took 64, 128, 256, because U-Nets usually double the channels. I didn't test other sizes because of the GPU time."
