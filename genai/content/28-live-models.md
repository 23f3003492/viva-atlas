# Live coding: models | Write a network from an empty cell. | Viva and live coding
@lesson
**Every PyTorch model has the same frame.** Learn it once, and only the layers change:

```python
class Net(nn.Module):
    def __init__(self, inputs, hidden, classes):
        super().__init__()                       # never forget this line
        self.layers = nn.Sequential(
            nn.Linear(inputs, hidden),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden, classes),
        )

    def forward(self, x):
        return self.layers(x)                    # raw scores, no softmax

model = Net(inputs=10, hidden=32, classes=3)
print(model(torch.randn(4, 10)).shape)           # torch.Size([4, 3])
```

- `__init__`: which layers do you have?
- `forward`: in which order does the data go through them?

**Always test with a dummy batch,** as in the last line. If the shape is right, most mistakes are already excluded.

**If you get stuck,** say which shape goes in and which should come out. Then only the layer between them is missing.
@end

## Activations
### 153
Write sigmoid and ReLU from scratch. ~code
> Two bends in one line each. ReLU: whatever is below zero becomes zero. Sigmoid: press everything between 0 and 1. If you write them yourself, you see how little is behind the great names. Before running it, think about what should come out for -1, 0 and 1.

```drawing
relu-family
```

**In simple words:** two of the shortest formulas in deep learning.

**Try it with this list:** [−3, −1, 0, 1, 3]. ReLU gives [0, 0, 0, 1, 3], and sigmoid about [0.05, 0.27, 0.5, 0.73, 0.95]. Say the expected result *before* you run the code.

**With pure Python:** `[max(0, v) for v in x]`.

**"And in PyTorch?"** `torch.relu(x)`, `torch.sigmoid(x)`. `nn.ReLU()` is a layer that you create first. A common slip is `nn.sigmoid`, which doesn't exist.

```python
import numpy as np

def relu(x):
    return np.maximum(0, x)

def sigmoid(x):
    return 1 / (1 + np.exp(-np.clip(x, -500, 500)))     # the limit avoids an overflow

x = np.array([-2.0, 0.0, 3.0])
print(relu(x))                    # [0. 0. 3.]
print(sigmoid(x).round(2))        # [0.12 0.5  0.95]
```

### 293
Write softmax from scratch. ~code
> Three steps: raise e to the power of each score, add them up, divide by the sum. The trap is large scores, because e to the power of 1,000 is too large for any computer. If you first subtract the largest score from all of them, the same comes out and nothing overflows.
**In simple words:** make everything positive, and then turn it into shares.

**For a table with one row per example,** you need the axis: `e / e.sum(axis=-1, keepdims=True)`. Forgetting this is the most common mistake: then all rows together add up to 1.

```python
import numpy as np

def softmax(scores):
    e = np.exp(scores - np.max(scores))
    return e / e.sum()

print(softmax(np.array([2.0, 1.0, 0.0])).round(2))      # [0.67 0.24 0.09]
```

## Networks
### 154
Write a feed-forward network for yes/no classification. ~code
> The task gives you the sizes, and you only have to connect them: the output of one layer is the input of the next. For yes or no, one single number at the end is enough. The sigmoid is in the loss and not in the model. Test it with random numbers, and you see at once if the shapes fit.
**In simple words:** a funnel: 20 numbers go in, 64, 32, and one comes out.

**"A neural network for binary prediction"** is a typical task. If they want a class, put the same layers into `__init__` and return `self.net(x)` in `forward`.

**The three points that are checked:** the sizes fit together, there is an activation between the layers, and there is one output with the right loss.

```python
model = nn.Sequential(
    nn.Linear(20, 64), nn.ReLU(),
    nn.Linear(64, 32), nn.ReLU(),
    nn.Linear(32, 1),
)
x, y = torch.randn(16, 20), torch.randint(0, 2, (16, 1)).float()
scores = model(x)
print(scores.shape, nn.BCEWithLogitsLoss()(scores, y).item() > 0)     # torch.Size([16, 1]) True
```
F: How do you get the predicted class? (`(torch.sigmoid(scores) > 0.5)`, which is the same as `scores > 0`.)

### 155
Write one of your own models again, without looking. ~code
> Don't try to remember lines. Remember the picture. Every model has the same frame: in `__init__` lie the parts, and in forward you say in which order they are used. If you first write the shapes as comments, the code between them comes nearly by itself.
**In simple words:** practise until your hands know the way.

**The frame that is always the same:**

```python
class MyModel(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(8, 16), nn.ReLU(), nn.Linear(16, 3))
    def forward(self, x):
        return self.net(x)
print(MyModel()(torch.randn(2, 8)).shape)       # torch.Size([2, 3])
```

**Explaining a model and writing it are different skills.** Ten minutes of practice a day, for a week, solve this.

W: This is asked often. Practise your scratch model until you can write it in ten minutes.

### 156
Write a BiLSTM or GRU classifier. ~code
> Four parts in a row: words become vectors, the network reads them, some neurons take a break, and a last layer decides. The one place where nearly everybody stumbles: if it reads in two directions, the result is twice as long, and the last layer must know that.
**In simple words:** table → reader → a bit of forgetting → decision.

**The order of the lines** is the order of the data. Write the shape behind each line as a comment while you type.

**If you forget which hidden state is which,** use the average of the outputs: `output.mean(dim=1)`. It works too.

```python
class TextClassifier(nn.Module):
    def __init__(self, vocab_size, classes, size=64, hidden=32):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, size, padding_idx=0)
        self.lstm = nn.LSTM(size, hidden, batch_first=True, bidirectional=True)
        self.dropout = nn.Dropout(0.3)
        self.out = nn.Linear(2 * hidden, classes)

    def forward(self, ids):                                    # batch, length
        output, (h, c) = self.lstm(self.embedding(ids))
        last = torch.cat([h[-2], h[-1]], dim=1)                # both directions
        return self.out(self.dropout(last))

print(TextClassifier(1000, 5)(torch.randint(1, 1000, (4, 20))).shape)     # torch.Size([4, 5])
```
F: What changes for a GRU? (`nn.GRU`, and it returns `output, h` without a cell state.) | What about padded texts? (Use `pack_padded_sequence`, or pool with the mask.)

### 159
Write a simple CNN. ~code
> A simple CNN is a sandwich: look for patterns, bend, make smaller, and that twice. Then one average per map, so that it doesn't matter how large the picture was, and a layer that decides. The number of channels out must be the number in of the next one.

```drawing
cnn
```

**In simple words:** look, tidy up, shrink, look again, summarise, decide.

**"Write a conv layer: RGB in, 64 out, kernel 3, and run it."**

```python
conv = nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, stride=1, padding=1)
print(conv(torch.randn(1, 3, 128, 128)).shape)       # torch.Size([1, 64, 128, 128])
```

**Don't forget the batch dimension.** Say how many weights it has: (3 × 3 × 3 + 1) × 64 = 1,792.

```python
class SmallCNN(nn.Module):
    def __init__(self, classes=10):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 16, 3, padding=1), nn.BatchNorm2d(16), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(16, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(),
            nn.AdaptiveAvgPool2d(1),
        )
        self.classifier = nn.Linear(32, classes)

    def forward(self, x):
        return self.classifier(self.features(x).flatten(1))

print(SmallCNN()(torch.randn(4, 3, 32, 32)).shape)             # torch.Size([4, 10])
```

### 335
Write a double convolution block. ~code
> This little building block appears everywhere: twice "look for patterns, bring to size, bend". Why twice? Two small windows see as much as one large one, with fewer weights and one bend more. With kernel 3 and padding 1, the picture stays the same size, so you can use it anywhere.

```python
class DoubleConv(nn.Module):
    def __init__(self, inputs, outputs):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(inputs, outputs, 3, padding=1, bias=False), nn.BatchNorm2d(outputs), nn.ReLU(inplace=True),
            nn.Conv2d(outputs, outputs, 3, padding=1, bias=False), nn.BatchNorm2d(outputs), nn.ReLU(inplace=True),
        )
    def forward(self, x):
        return self.net(x)

print(DoubleConv(1, 64)(torch.randn(2, 1, 128, 128)).shape)       # torch.Size([2, 64, 128, 128])
```

**In simple words:** look, tidy up, decide, and all that twice.

**This is the most frequent smaller coding task.** It is also the first step of a complete U-Net.

**Questions that follow:** Why two? (The second one combines what the first found, and sees 5 × 5 pixels.) Why no bias? (Batch norm has its own shift.) What does `inplace=True` do? (It overwrites the input and saves memory.)

### 336
Write a small U-Net. ~code
> Don't write a U-Net from top to bottom. First the building block that repeats (double convolution). Then the way down: block, make smaller, block, make smaller. At the bottom one more block. Then up: enlarge, attach what was remembered on the way down, block. If you forget the attaching, it is no longer a U-Net.

```python
def double(i, o):
    return nn.Sequential(nn.Conv2d(i, o, 3, padding=1), nn.BatchNorm2d(o), nn.ReLU(),
                         nn.Conv2d(o, o, 3, padding=1), nn.BatchNorm2d(o), nn.ReLU())

class SmallUNet(nn.Module):
    def __init__(self, channels=1, classes=4):
        super().__init__()
        self.down1, self.down2 = double(channels, 32), double(32, 64)
        self.middle = double(64, 128)
        self.pool = nn.MaxPool2d(2)
        self.up2, self.dec2 = nn.ConvTranspose2d(128, 64, 2, stride=2), double(128, 64)
        self.up1, self.dec1 = nn.ConvTranspose2d(64, 32, 2, stride=2), double(64, 32)
        self.out = nn.Conv2d(32, classes, 1)
    def forward(self, x):                                        # 1 × 128 × 128
        a = self.down1(x)                                        # 32 × 128 × 128
        b = self.down2(self.pool(a))                             # 64 × 64 × 64
        m = self.middle(self.pool(b))                            # 128 × 32 × 32
        y = self.dec2(torch.cat([self.up2(m), b], dim=1))        # 64 + 64 channels in, 64 out
        y = self.dec1(torch.cat([self.up1(y), a], dim=1))        # 32 + 32 channels in, 32 out
        return self.out(y)                                       # 4 × 128 × 128, raw scores

net = SmallUNet()
print(net(torch.randn(2, 1, 128, 128)).shape)                    # torch.Size([2, 4, 128, 128])
print(sum(p.numel() for p in net.parameters()))                  # 467332
```

**In simple words:** go down the stairs and take a photo on each floor. On the way up, compare with the photo of the same floor.

**How to write it under pressure:** first `double`, then the list of parts in `__init__`, then `forward` with the shapes as comments. Two levels are enough. Say: "The original has four."

**The place where most mistakes happen:** the decoder block gets *twice* the channels, because the skip connection is joined. `double(128, 64)` and not `double(64, 64)`.

**What to say at the end:** "There is no sigmoid here, because BCEWithLogitsLoss has it inside."

F: What size must the image have? (It must be divisible by 4 here, because it is halved twice. With four levels, by 16.)

## Attention
### 157
Calculate attention from Q, K and V. ~code
> The formula is four small steps. Compare every question with every key (a matrix product). Divide, so that the numbers stay calm. Make shares of them (softmax). Mix the contents with these shares. If you say each step aloud, you write one line for each.

```drawing
attention-steps
```

**In simple words:** compare, scale, share out, mix. Three lines.

**What `transpose(-2, -1)` does:** it swaps the last two dimensions, whatever stands in front of them (batch, heads).

**With a mask:** `scores = scores.masked_fill(mask == 0, float("-inf"))` before the softmax.

```python
def attention(q, k, v):
    scores = q @ k.transpose(-2, -1) / k.size(-1) ** 0.5
    return torch.softmax(scores, dim=-1) @ v

q, k, v = (torch.randn(2, 5, 8) for _ in range(3))
print(attention(q, k, v).shape)                                # torch.Size([2, 5, 8])
print(torch.allclose(attention(q, k, v), F.scaled_dot_product_attention(q, k, v), atol=1e-5))    # True
```

### 158
Calculate the mean of the real tokens only. ~code
> You want the average of a class, but some chairs are empty. If you count them, the average is too low. So multiply by the mask, so that empty places become 0, add up, and divide by the number of people really present, not by the number of chairs.

```drawing
pooling-kinds
```

**In simple words:** the average of those who are present, and not of the empty chairs.

**What happens in `unsqueeze(-1)`?** The mask (2, 4) becomes (2, 4, 1), so that it can be multiplied with (2, 4, 3).

**Without the mask,** the first text would have the same mean here, because everything is 1. Use random numbers if you want to show the difference.

```python
hidden = torch.ones(2, 4, 3)
mask = torch.tensor([[1, 1, 0, 0], [1, 1, 1, 1]])

m = mask.unsqueeze(-1).float()                       # batch, length, 1
mean = (hidden * m).sum(dim=1) / m.sum(dim=1).clamp(min=1e-9)
print(mean.shape, mean[0])                           # torch.Size([2, 3]) tensor([1., 1., 1.])
```

### 337
Write multi-head self-attention. ~code
> Multi-head doesn't mean that you need several networks. You make one large Q, K and V and cut them into slices, one per head. Then all of them calculate at the same time, and in the end the slices are glued together again. The difficult part isn't the idea but the order of the dimensions.

```drawing
multi-head
```

```python
class SelfAttention(nn.Module):
    def __init__(self, size, heads):
        super().__init__()
        assert size % heads == 0
        self.heads = heads
        self.qkv, self.out = nn.Linear(size, 3 * size), nn.Linear(size, size)
    def forward(self, x):                                            # batch, length, size
        b, n, d = x.shape
        q, k, v = self.qkv(x).view(b, n, 3, self.heads, d // self.heads).permute(2, 0, 3, 1, 4)
        weights = torch.softmax(q @ k.transpose(-2, -1) / (d // self.heads) ** 0.5, dim=-1)
        return self.out((weights @ v).transpose(1, 2).reshape(b, n, d))

print(SelfAttention(64, 8)(torch.randn(2, 10, 64)).shape)            # torch.Size([2, 10, 64])
```

**In simple words:** the same three lines as normal attention, only for eight small groups at the same time.

**What stays the same:** the shape. What goes in as (2, 10, 64) comes out as (2, 10, 64). That is why the blocks can be stacked.

**If you only need the result:** `nn.MultiheadAttention(64, 8, batch_first=True)`.

**To make a complete block of it:** add layer norm, the residual connection, and a small network with `Linear → GELU → Linear`.

## Other tasks
### 160
Create two masks and calculate the Dice loss. ~code
> Lay two masks on top of each other and count: how many pixels are 1 in both? That is the overlap. Twice this, divided by both sizes, is Dice. If both masks are empty, you would divide zero by zero. A tiny number on both sides prevents that.

```drawing
dice
```

**In simple words:** twice the common part, divided by both parts together. One minus that is the loss.

**This is the number one coding task.** Learn the version that you would really use in training:

```python
def dice_loss_logits(scores, target, eps=1e-6):
    p = torch.sigmoid(scores).flatten(1)               # probabilities, one row per picture
    t = target.float().flatten(1)
    overlap = (p * t).sum(dim=1)
    return (1 - (2 * overlap + eps) / (p.sum(dim=1) + t.sum(dim=1) + eps)).mean()

scores = torch.randn(4, 1, 16, 16, requires_grad=True)
target = torch.randint(0, 2, (4, 1, 16, 16))
loss = dice_loss_logits(scores, target)
loss.backward()                                        # it works in training
print(0 < loss.item() < 1, scores.grad is not None)    # True True
```

**Common mistakes:** forgetting the sigmoid, passing normal numbers instead of tensors, and dividing before adding up.

**Be ready to call it with an example,** because examiners ask for that as well.

```python
def dice_loss(a, b, small=1e-6):
    overlap = (a * b).sum()
    return 1 - (2 * overlap + small) / (a.sum() + b.sum() + small)

a = torch.tensor([[1.0, 1.0], [0.0, 0.0]])
b = torch.tensor([[1.0, 0.0], [1.0, 0.0]])
empty = torch.zeros(2, 2)
print(round(dice_loss(a, b).item(), 2), round(dice_loss(empty, empty).item(), 2))    # 0.5 0.0
```

### 161
Load an audio file and draw a mel spectrogram. ~code
> From a file to a picture in four steps: load it with a fixed sampling rate, break it down into tones, convert to decibels, draw. If you leave out the decibels, you see almost nothing, because the quiet parts are black.
**In simple words:** load, draw as a picture, convert the brightness, show.

**The arguments to know:** `sr` (sampling rate), `n_fft` (window), `hop_length` (step), `n_mels` (number of bands).

**Without the conversion to decibels,** the picture is nearly black, because a few loud points dominate everything.

```python norun
import librosa, librosa.display
import matplotlib.pyplot as plt
import numpy as np

sound, rate = librosa.load("clip.wav", sr=16000)
mel = librosa.feature.melspectrogram(y=sound, sr=rate, n_fft=1024, hop_length=256, n_mels=64)
decibels = librosa.power_to_db(mel, ref=np.max)

librosa.display.specshow(decibels, sr=rate, hop_length=256, x_axis="time", y_axis="mel")
plt.colorbar(label="dB")
plt.title("Mel spectrogram")
plt.show()
```

### 162
Mix two sounds and play the result. ~code
> Mixing sounds is simply adding numbers. But they must be measured equally often and be equally long, or they don't fit together. And the sum can become too loud: above 1 the peaks are cut off, and it crackles. So divide by the largest value.
**In simple words:** add two waves, and turn the volume down if it gets too loud.

**Why must the largest value be 1?** Audio files store numbers between −1 and 1. Everything above is cut off, and that crackles.

**This is also augmentation:** a quiet piece of another sound in the background.

```python
import numpy as np

rate = 16000
time = np.arange(rate) / rate
voice, drum = np.sin(2 * np.pi * 220 * time), 0.8 * np.sin(2 * np.pi * 330 * time)
length = min(len(voice), len(drum))
mix = voice[:length] + drum[:length]
mix = mix / max(1.0, np.abs(mix).max())
print(np.abs(mix).max() <= 1)              # True
# In a notebook: from IPython.display import Audio; Audio(mix, rate=rate)
```

### 163
Load Iris, train a decision tree and explain the plot. ~code
> A tree can explain itself, and that is rare among models. Each box says what is asked, how mixed the group is, how many examples are in it, and what the majority is. Go through the picture with one flower from top to bottom, and you have understood the model.
**In simple words:** a small classical task to see whether you know scikit-learn as well.

**Read a box aloud:** "Is the petal length at most 2.45? Gini 0.667, 120 examples, 40 of each class."

**Why no scaling?** A tree compares one feature with a limit. The unit doesn't matter.

```python
import matplotlib.pyplot as plt
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, plot_tree

iris = load_iris()
X_train, X_test, y_train, y_test = train_test_split(
    iris.data, iris.target, test_size=0.2, stratify=iris.target, random_state=42)
tree = DecisionTreeClassifier(max_depth=2, random_state=42).fit(X_train, y_train)
print(round(tree.score(X_test, y_test), 2), round(tree.tree_.impurity[0], 3))

plot_tree(tree, feature_names=iris.feature_names, class_names=list(iris.target_names), filled=True)
plt.show()
```
T: At the top there are 40 flowers of each class: 1 - 3 × (1/3)² = 0.667.

### 338
Write binary cross-entropy and focal loss from scratch. ~code
> Behind both losses there is the same thought: look at the probability of the right answer and punish it when it is small. Focal loss adds a factor that fades out the easy cases. The logarithm of 0 is infinite, so the probabilities have to stay a little away from 0 and 1.

```python
def bce(scores, y):
    p = torch.sigmoid(scores).clamp(1e-7, 1 - 1e-7)
    return -(y * p.log() + (1 - y) * (1 - p).log()).mean()

def focal(scores, y, gamma=2.0):
    p = torch.sigmoid(scores).clamp(1e-7, 1 - 1e-7)
    right = torch.where(y == 1, p, 1 - p)                 # probability of the correct answer
    return -((1 - right) ** gamma * right.log()).mean()

scores, y = torch.tensor([2.0, -1.0, 0.5]), torch.tensor([1.0, 0.0, 0.0])
print(torch.isclose(bce(scores, y), F.binary_cross_entropy_with_logits(scores, y)).item())      # True
print(focal(scores, y).item() < bce(scores, y).item())                                          # True
```

**In simple words:** BCE counts every mistake. Focal loss forgives the easy ones.

**To combine it with Dice:** `loss = bce(scores, y) + dice_loss(scores, y)`. Learn this sum too.

**With gamma = 0,** focal loss is exactly BCE. This is a good way to test your code.

### 339
Write run-length encoding and decoding for a mask. ~code
> Encoding means finding the places where something changes: from 0 to 1 a run begins, from 1 to 0 it ends. The zero at both ends makes sure that a run at the edge is noticed too. Decoding goes the other way. The best test is to do both in a row and see if the same comes out.

```drawing
run-length
```

```python
import numpy as np

def encode(mask):
    flat = np.concatenate([[0], mask.flatten(order="F"), [0]])      # "F": column by column
    changes = np.where(flat[1:] != flat[:-1])[0] + 1                # places counted from 1
    changes[1::2] -= changes[::2]                                   # end → length
    return " ".join(map(str, changes))

def decode(code, shape):
    flat = np.zeros(shape[0] * shape[1], dtype=np.uint8)
    numbers = list(map(int, code.split()))
    for start, length in zip(numbers[::2], numbers[1::2]):
        flat[start - 1:start - 1 + length] = 1
    return flat.reshape(shape, order="F")

mask = np.array([[0, 1, 1], [0, 1, 0], [1, 1, 0]], dtype=np.uint8)
code = encode(mask)
print(code)                                                  # 3 5
print(np.array_equal(decode(code, mask.shape), mask))        # True
print(repr(encode(np.zeros((2, 2), dtype=np.uint8))))        # ''
```

**In simple words:** write down only where the black begins and how long it goes on.

**Follow the example:** read column by column: 0 0 1, 1 1 1, 1 0 0. The ones start at place 3 and go on for 5.

**If the examiner wants the simpler version,** use a loop over a list of zeros and ones. For letters ("aaabb" → "a3b2"), see the card in the Python chapter.

**Know these three words:** *flatten* makes one long row, `order="F"` means column by column, and `[::2]` takes every second value.
