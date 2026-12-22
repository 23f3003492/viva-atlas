# Neural networks | Layers of small calculators. | Models
@lesson
**One neuron is almost logistic regression:** multiply each input by a weight, add everything up, and pass the sum through a curve called the **activation function**.

**A network connects many neurons in layers:**

```text
input layer  →  hidden layers  →  output layer
(features)      (find patterns)   (prediction)
```

**It learns in a loop:**

1. **Forward:** the data goes through and gives a prediction.
2. **Loss:** compare it with the correct answer.
3. **Backward (backpropagation):** calculate how much each weight caused the error.
4. **Update:** change the weights a little, with gradient descent.

One pass through all the training data is an **epoch**.

**Why the curves?** Without an activation function, ten layers do the same as one, because a line of a line is still a line.

```python
from sklearn.neural_network import MLPClassifier

net = Pipeline([("prep", preprocess),
                ("clf", MLPClassifier(hidden_layer_sizes=(32, 16), max_iter=1000, random_state=42))])
print(round(net.fit(X_train, y_train).score(X_test, y_test), 2))
```
@end

## The basics
### 688
What is a neural network?
> A neuron does something simple: it weighs its inputs, adds them up and passes on a signal. Alone that is nearly nothing. But if thousands are connected in layers, each layer can build on the previous one: first lines, then shapes, then faces. The network learns by comparing its answer with the right one and shifting all its weights a little.

```drawing
network
```

**In simple words:** a company with departments. The first receives the raw information, each passes on a summary to the next, and the last one decides. After a wrong decision, everybody hears how much they contributed to it, and they adjust.

**What one neuron does:** `output = activation(w1 × x1 + w2 × x2 + b)`. With a sigmoid as activation, a single neuron is exactly a logistic regression.

**Backpropagation** is the way back: the error is sent from the last layer to the first, and each weight learns its share of the blame.

### 152 153
How many hidden layers can a network have? What happens if you add more?
> Each layer can build something more complicated out of the results of the previous one. So more layers can do more. But the learning signal has to travel back through all of them and becomes weaker on the way, and more weights need more data. For tables, one or two hidden layers are nearly always enough.

```drawing
network
```

**In simple words:** more floors in a building allow for more rooms, but also mean more stairs, and the message from the top floor hardly reaches the ground floor.

**What "fading gradients" means:** the error is multiplied by small numbers on the way back. After many layers, almost nothing arrives. ReLU and shortcut connections were invented against this.

**Wide or deep?** Wide means many neurons in one layer. For tables, one or two layers with 50 to 200 neurons are a normal start.

### 510 1030
What is MLPClassifier, and why use it?
> scikit-learn also has a neural network, and it is used like any other model: fit and predict. You only say how many neurons are in which layer. Because it learns with gradients, you must scale. For experiments with tables it is enough. For images and large networks, there are other libraries.
**In simple words:** it is the small neural network in the scikit-learn toolbox. Practical for trying out, but not made for large images or graphics cards.

**Don't mix up the two MLPs.** The course is "Machine Learning Practice". The model is "Multi-Layer Perceptron". An examiner may play with this.

**A typical use:** `MLPClassifier(hidden_layer_sizes=(64, 32), early_stopping=True, random_state=42)`, inside a pipeline with a scaler. The two numbers are two hidden layers with 64 and 32 neurons.

### 2174
What is a perceptron?
> This is a neuron all by itself, the grandfather of all networks. It adds up weighted inputs and says yes or no. If it is wrong, it moves its weights a little. It can only draw one straight line. Problems that need two lines are impossible for it, and that is exactly why people invented several layers.

```drawing
neuron
```

**In simple words:** a doorman with a points system. Enough points, and you may come in.

**Its famous limit is XOR:** "either A or B, but not both". No straight line can separate these cases. With one hidden layer, it works.

| | Perceptron | Logistic regression |
|---|---|---|
| Output | 0 or 1 | A probability |
| Learns from | Only wrong rows | All rows |

**In scikit-learn,** `Perceptron()` exists as a class. It is a special case of `SGDClassifier`.

### 2175
What is backpropagation?
> A team has lost, and everyone asks: how much was it my fault? Backpropagation answers that for each weight. It starts with the error at the end and goes back layer by layer: this neuron contributed this much, because that one gave it this. Then each weight knows in which direction it has to move.

**In simple words:** a wrong delivery. The shop asks the driver, the driver asks the warehouse, and the warehouse asks the packer. In the end, everybody knows their share of the mistake.

**The four steps of one training round:** forward (predict), loss (compare), backward (gradients), update (optimizer).

**Don't mix them up:** backpropagation *calculates* the gradients. Gradient descent *uses* them.

### 2176
What are dropout, vanishing gradients and batch normalisation?
> Three words around the same question: how does a deep network stay healthy? Dropout sends some neurons on a break at random, so that nobody becomes indispensable. Vanishing gradients is the disease: the learning signal dies out on the way back. Batch normalisation keeps the numbers in a sensible range, so the training runs calmly.

| Word | Problem or cure | In one line |
|---|---|---|
| Dropout | Cure for overfitting | Train with random gaps |
| Vanishing gradients | Problem | The first layers hardly learn |
| Exploding gradients | Problem | The steps become huge |
| Batch normalisation | Cure | Keeps the values in a sensible range |

**In simple words:** dropout is a football team that trains without two random players each time. So nobody becomes irreplaceable.

**Dropout is active only in training.** For predictions, all neurons work.

**Did you need this in MLP?** No. It belongs to deep learning, but the words come up in theory questions.

## Activation functions
### 156 691 37
What are activation functions, and why are they needed?
> If you put several straight lines one after the other, the result is still a straight line. So ten layers without activation can do no more than one. An activation function puts a bend into each neuron. Only with bends can a network draw curves, and so learn complicated patterns.

```drawing
activations
```

**In simple words:** if you put ten straight rulers one after another, you still get a straight line. You need a joint between them to go around a corner. The activation is the joint.

**The proof in one line:** 3 × (2 × x + 1) + 4 is 6x + 7. Two linear layers are just one linear layer.

**What to choose:** ReLU in the hidden layers, and in the output what the task needs: sigmoid for two classes, softmax for several, and nothing for a number.

| Function | Output | Usual place |
|---|---|---|
| ReLU | 0 and above | Hidden layers |
| Sigmoid | 0 to 1 | Output for two classes |
| Tanh | -1 to 1 | Some hidden layers |
| Softmax | Probabilities adding to 1 | Output for several classes |

### 155 154
What is ReLU? What are its input and output ranges?
> ReLU is the simplest bend: whatever is negative becomes 0, and whatever is positive stays as it is. That can be calculated in no time. And the slope for positive values is always 1, so the learning signal doesn't get weaker on the way back. With the sigmoid, it does.

```drawing
activations
```

**In simple words:** a door that opens only outwards. Positive values pass unchanged, and negative ones are stopped.

**Why is something so simple used everywhere?** It costs almost no calculation, and its slope is 1 for positive values. The sigmoid's slope is at most 0.25, so after ten layers at most 0.25 to the power of 10 is left: practically zero.

**To draw it:** a flat line on the left at 0, and from zero on a diagonal line upwards.

```text
ReLU(x) = max(0, x)
```
F: What is its problem? (A neuron that always gets negative input always gives 0 and stops learning. Leaky ReLU allows a small negative slope.)

### 690 468
Explain the tanh activation function.
> Tanh is an S-curve like the sigmoid, but it goes from -1 to 1 and through the middle at 0. So the outputs are sometimes positive and sometimes negative, and that makes learning easier for the next layer. Far outside, the curve is flat, and where it is flat, there is hardly anything left to learn from.
**In simple words:** the sigmoid says "how much, from nothing to everything". Tanh says "how much, and in which direction", from fully against to fully for.

**Why is centred on 0 better?** If all the values passed to the next layer are positive, its weights can only move up together or down together. With both signs, learning is more direct.

**The formula, if they ask:** (eˣ − e⁻ˣ) / (eˣ + e⁻ˣ).

```python
print(np.tanh([-2, 0, 2]).round(2))        # [-0.96  0.    0.96]
```
