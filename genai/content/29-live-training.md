# Live coding: training | The loop, evaluation, and saving. | Viva and live coding
@lesson
**The most important coding task: "Write a training loop."** Write it once a day in the week before your viva.

**Remember it as Z-F-L-B-S:** **z**ero, **f**orward, **l**oss, **b**ackward, **s**tep.

```python
from torch.utils.data import DataLoader, TensorDataset

x = torch.randn(300, 4)
y = (x.sum(dim=1) > 0).long()
train_loader = DataLoader(TensorDataset(x[:240], y[:240]), batch_size=32, shuffle=True)
val_loader = DataLoader(TensorDataset(x[240:], y[240:]), batch_size=32)

model = nn.Sequential(nn.Linear(4, 16), nn.ReLU(), nn.Linear(16, 2))
loss_fn = nn.CrossEntropyLoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=0.01)

for epoch in range(5):
    model.train()
    total = 0
    for xb, yb in train_loader:
        optimizer.zero_grad()              # Z
        scores = model(xb)                 # F
        loss = loss_fn(scores, yb)         # L
        loss.backward()                    # B
        optimizer.step()                   # S
        total += loss.item() * len(xb)

    model.eval()
    right = 0
    with torch.no_grad():
        for xb, yb in val_loader:
            right += (model(xb).argmax(dim=1) == yb).sum().item()
    print(epoch + 1, round(total / 240, 3), round(right / 60, 2))
```
@end

## The loop
### 164
Write a training loop. ~code
> Five steps, always in this order: clear, predict, measure, find the causes, improve. If you understand why they come in this order, you can't swap them. You can only improve when you know the causes, and you only know those when you have measured.

```drawing
training-loop
```

**In simple words:** the heart of every project. You should be able to write it without looking.

**If the examiner says "only one epoch",** leave out the outer loop.

**What you can say while typing:** "Train mode, because of dropout and batch norm. Data to the device. Gradients to zero. Forward, loss, backward, step. I add up the loss for the average."

**For segmentation, nothing changes** except the names: images and masks, and the loss is BCE plus Dice.

**The scheduler:** say whether you call it after each batch or after each epoch.

```python
from torch.utils.data import DataLoader, TensorDataset

def train(model, loader, loss_fn, optimizer, scheduler=None, epochs=3, device="cpu"):
    model.to(device)
    for epoch in range(epochs):
        model.train()
        total = 0
        for xb, yb in loader:
            xb, yb = xb.to(device), yb.to(device)
            optimizer.zero_grad()
            loss = loss_fn(model(xb), yb)
            loss.backward()
            optimizer.step()
            if scheduler:
                scheduler.step()                       # here: once per batch
            total += loss.item() * len(xb)
        print(epoch + 1, round(total / len(loader.dataset), 3))

x = torch.randn(64, 4)
loader = DataLoader(TensorDataset(x, (x[:, 0] > 0).long()), batch_size=16, shuffle=True)
model = nn.Linear(4, 2)
train(model, loader, nn.CrossEntropyLoss(), torch.optim.Adam(model.parameters(), lr=0.05))
```
F: Why multiply the loss by the batch length? (The loss is an average per batch. The last batch can be smaller, so this gives the exact average per example.)

### 165
Fill in the missing lines of a model and a training loop. ~code
> In a text with gaps, you don't look for the missing word but for what must be there. A model needs its `super().__init__()`, matching sizes and a return. A loop needs its five steps. If you go through this list, you find nearly every gap.
**In simple words:** a gap text for people who know the recipe.

**A tip:** don't read from top to bottom. Go through the five steps and look for each one. What is missing is noticed at once.

**Typical gaps:** the `return` in `forward`, the call `super().__init__()`, or `.to(device)` for the labels.

F: How do you notice a missing backward? (The loss doesn't fall, and `.grad` is None.) | And a missing step? (Gradients exist, but the weights stay the same.) | And a missing zero_grad? (The loss jumps or grows, because old gradients are added.)

### 166
Write the validation step, and detect overfitting from two lists of losses. ~code
> Checking looks like training without learning: no gradients, no update, and dropout off. For overfitting, look at two rows of numbers. If one goes down and the other up again, the model has begun to learn by heart. The turning point is where you should have stopped.
**In simple words:** the test after the lesson. Nobody learns anything during it.

**"Code the validation loop of your scratch model, and return the average loss."** It is the training loop without three lines: no `zero_grad`, no `backward`, no `step`. And two lines are added: `model.eval()` and `no_grad`.

**What to return for segmentation:** the average loss and the average Dice, calculated with a threshold of 0.5.

```python
@torch.no_grad()
def evaluate(model, loader, loss_fn):
    model.eval()
    total = right = count = 0
    for xb, yb in loader:
        scores = model(xb)
        total += loss_fn(scores, yb).item() * len(xb)
        right += (scores.argmax(dim=1) == yb).sum().item()
        count += len(xb)
    return total / count, right / count

def overfits(train_loss, val_loss, epochs=2):
    if len(val_loss) <= epochs:
        return False
    rising = all(val_loss[-i] > val_loss[-i - 1] for i in range(1, epochs + 1))
    return rising and train_loss[-1] < train_loss[-epochs - 1]

print(overfits([0.9, 0.6, 0.4, 0.2], [0.8, 0.6, 0.7, 0.9]))      # True
print(overfits([0.9, 0.6, 0.4, 0.2], [0.8, 0.6, 0.5, 0.4]))      # False
```

### 167
Set up Adam with a loss that handles uneven classes. ~code
> The rarer a class, the more expensive its mistakes should be. The formula does exactly that: a class that is half as frequent gets twice the weight. Pay attention to the order, because the loss knows only numbers and not names.
**In simple words:** the rarer a class, the more each of its examples counts.

**By hand:** 100 examples, 3 classes. Class 0: 100 / (3 × 80) = 0.42. Class 2: 100 / (3 × 5) = 6.67.

**With a GPU,** the weights must be moved too: `weights.to(device)`. Otherwise you get the "same device" error.

```python
labels = torch.tensor([0] * 80 + [1] * 15 + [2] * 5)
counts = torch.bincount(labels)                          # position 0 is class 0
weights = len(labels) / (len(counts) * counts)
print(weights.round(decimals=2))                         # tensor([0.4200, 2.2200, 6.6700])

model = nn.Linear(4, 3)
loss_fn = nn.CrossEntropyLoss(weight=weights)
optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)
```
F: How would you write the Adam update itself? (Keep the running average of the gradients and of their squares, correct both for the start at 0, and subtract `lr × m / (√v + 1e-8)`.)

### 340
Write your own Dataset class and a DataLoader. ~code
> A `DataLoader` asks a Dataset only two things: how many do you have, and may I have number 7? So your class needs an answer to both, and before that a place where it remembers where everything is. Everything else, mixing and packing into portions, is done by the `DataLoader`.

```python
from torch.utils.data import DataLoader, Dataset

class Pictures(Dataset):
    def __init__(self, images, masks, train=True):
        self.images, self.masks, self.train = images, masks, train
    def __len__(self):
        return len(self.images)
    def __getitem__(self, i):
        image, mask = self.images[i], self.masks[i]
        if self.train and torch.rand(1) < 0.5:                 # the same change for both
            image, mask = image.flip(-1), mask.flip(-1)
        return image.float() / 255, mask.float()

data = Pictures(torch.randint(0, 255, (20, 1, 32, 32)), torch.randint(0, 2, (20, 1, 32, 32)))
loader = DataLoader(data, batch_size=8, shuffle=True)
image, mask = next(iter(loader))
print(len(data), len(loader), image.shape)                     # 20 3 torch.Size([8, 1, 32, 32])
```

**In simple words:** a waiter who knows how many dishes there are, and can bring you number 7.

**Why load in `__getitem__` and not in `__init__`?** So that only the pictures of the current batch are in memory.

**The two points that examiners check:** the image and the mask get the *same* random change, and the augmentation is only active in training.

### 341
Write one training step with an optimizer, a scheduler and mixed precision. ~code
> It is the normal loop with two helpers. `autocast` calculates with fewer digits, and the scaler makes sure that small gradients aren't lost. Because the scaler has multiplied the loss, it also has to do the step itself. The scheduler comes at the very end. Create all of them once, before the loop.

```python
device = "cuda" if torch.cuda.is_available() else "cpu"
model = nn.Linear(8, 1).to(device)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=0.01)
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=20)
scaler = torch.amp.GradScaler(device, enabled=device == "cuda")
x, y = torch.randn(16, 8).to(device), torch.ones(16, 1).to(device)

for step in range(20):
    optimizer.zero_grad()
    with torch.amp.autocast(device, enabled=device == "cuda"):
        loss = nn.functional.binary_cross_entropy_with_logits(model(x), y)
    scaler.scale(loss).backward()
    scaler.step(optimizer)
    scaler.update()
    scheduler.step()
print(scheduler.get_last_lr()[0] < 1e-6)          # True: the rate has fallen to 0
```

**In simple words:** the same five steps, with a gearbox (scheduler) and a turbo (mixed precision).

**If only "optimizer and cosine annealing" is asked,** leave out the scaler. Those are two lines. Know them by heart.

**Say why each part is there:** AdamW for its own step per weight, cosine for a calm end, and the scaler against gradients that would be rounded to 0.

## Load and save
### 168
Load a pretrained model and run one example. ~code
> A model from Hugging Face always comes with its tokenizer, under the same name. Text in, tensors out, through the model without gradients, and then you look up which class has the highest score. If you mix two names, everything runs, and nonsense comes out.
**In simple words:** borrow a finished model, give it a sentence, and read the answer.

**For an image model from torchvision:**

```python norun
import torch, torch.nn as nn, torchvision
model = torchvision.models.resnet34(weights="IMAGENET1K_V1")
model.fc = nn.Linear(model.fc.in_features, 4)          # my 4 classes
print(model(torch.randn(1, 3, 224, 224)).shape)        # torch.Size([1, 4])
```

**Be careful with capital letters.** `resnet34` is the function. `ResNet34` gives an error.

```python norun
from transformers import AutoTokenizer, AutoModelForSequenceClassification

name = "distilbert-base-uncased-finetuned-sst-2-english"
tokenizer = AutoTokenizer.from_pretrained(name)
model = AutoModelForSequenceClassification.from_pretrained(name).eval()

inputs = tokenizer("I really enjoyed it", return_tensors="pt")
with torch.no_grad():
    probabilities = model(**inputs).logits.softmax(dim=-1)[0]
print(model.config.id2label[int(probabilities.argmax())], round(probabilities.max().item(), 3))
```
F: And for audio? (`AutoFeatureExtractor` and `AutoModelForAudioClassification`, with the sampling rate that the model expects.)

### 169
Save a model and optimizer, and load them again. ~code
> If you want to go on later, the weights aren't enough. The optimizer has a memory too, and without it the training stumbles at the restart. So save both. When loading, you first need the same empty model, into which the weights are filled. Then check with an example.
**In simple words:** save the game, and go on playing tomorrow.

**On Kaggle, sessions end after some hours.** With a checkpoint after each epoch, you lose at most one epoch.

**What `weights_only=True` does:** it loads only numbers and no foreign code. That is safer.

**If the names don't fit** ("Missing key(s) in state_dict"), the model was built differently from when it was saved.

```python
import os, tempfile

path = os.path.join(tempfile.mkdtemp(), "checkpoint.pt")
model = nn.Linear(4, 2)
optimizer = torch.optim.Adam(model.parameters())
torch.save({"model": model.state_dict(), "optimizer": optimizer.state_dict(), "epoch": 3}, path)

saved = torch.load(path, weights_only=True)
again = nn.Linear(4, 2)
again.load_state_dict(saved["model"])
again.eval()                                             # dropout off for predictions
x = torch.randn(1, 4)
print(torch.equal(model(x), again(x)), saved["epoch"])   # True 3
```
F: Why save the optimizer too? (To continue training. Adam's running averages would be lost otherwise. For predictions, the model is enough.)
