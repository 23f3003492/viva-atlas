# The training loop | Five lines that every project has. | How a network learns
@lesson
**Learning to throw a ball at a target:** you throw, see how far you missed, work out what to change, and throw again. A network does the same thousands of times.

| Step | Code | Ball |
|---|---|---|
| Clear the old gradients | `optimizer.zero_grad()` | Forget the last throw |
| Predict | `scores = model(x)` | Throw |
| Measure the error | `loss = loss_fn(scores, y)` | How far did you miss? |
| Find the direction | `loss.backward()` | What should you change? |
| Update the weights | `optimizer.step()` | Change it a little |

```python
x = torch.randn(200, 4)
y = (x[:, 0] + x[:, 1] > 0).long()           # the rule the model must find
model = nn.Sequential(nn.Linear(4, 16), nn.ReLU(), nn.Linear(16, 2))
loss_fn = nn.CrossEntropyLoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=0.01)

for epoch in range(100):
    optimizer.zero_grad()
    scores = model(x)
    loss = loss_fn(scores, y)
    loss.backward()
    optimizer.step()

print(loss.item() < 0.2)                     # True
```

**Learn these five lines by heart.** Writing a training loop is one of the most common live tasks.
@end

## The five steps
### 81
Explain your training loop.
> Learning by doing, five steps in a loop. Forget the old notes (`zero_grad`). Try it (forward). See how wrong it was (loss). Find out what each weight contributed (backward). Improve a little (step). After each round through all the data comes a test on unknown examples, and the best version is saved.

```drawing
training-loop
```

**In simple words:** practise, get corrected, improve. Again and again.

**The five lines, which you should be able to write in your sleep:**

```python
model, loss_fn = nn.Linear(4, 2), nn.CrossEntropyLoss()
optimizer = torch.optim.Adam(model.parameters())
x, y = torch.randn(8, 4), torch.randint(0, 2, (8,))
optimizer.zero_grad()            # 1 forget the old gradients
output = model(x)                # 2 forward
loss = loss_fn(output, y)        # 3 how wrong?
loss.backward()                  # 4 who is to blame?
optimizer.step()                 # 5 improve
print(loss.item() > 0)
```

**This is the most important coding task,** together with a loss function and a small network. The examiner often stops you after the loop and asks, "And what would the validation look like?" Answer: "eval mode, no gradients, no backward and no step."

F: Which line changes the weights? (`optimizer.step()`.) | Where is the gradient calculated? (In `loss.backward()`.) | What if you forget backward? (There are no new gradients, so the model doesn't learn.)

### 82
Why do we call zero_grad?
> PyTorch doesn't replace gradients, it adds them up. If you don't clear them, the correction for this batch still contains the corrections for all earlier ones, and the model runs in the wrong direction. It is like a calculator on which you forget to press C.
**In simple words:** you clear the blackboard before the next calculation. Otherwise the old numbers are added to the new ones.

**"Which line sets the gradients to zero?"** is a typical question. `optimizer.zero_grad()`.

**Where it may stand:** at the start of the loop or directly after `step`. Only not between `backward` and `step`, because then there would be nothing left to use.

**Newer versions of PyTorch** set the gradients to `None` instead of 0, which saves memory. The effect is the same.

F: When is adding useful? (For gradient accumulation: several small batches act like one large batch when the memory is small.)

### 87
What do loss.backward() and optimizer.step() do?
> The two are often mixed up. `backward` only thinks: it works out for each weight in which direction it should go and writes that down. It changes nothing. `step` acts: it reads the notes and moves the weights. If you leave out `step`, everything is calculated, and nothing is learned.
**In simple words:** `backward` writes the list of mistakes. `step` corrects them.

**Follow the example:** 3w − 6 with w = 1 is −3. Squared: 9. The gradient is 2 × (−3) × 3 = −18. The step is 1 − 0.1 × (−18) = 2.8. The best value would be 2, so it went a little too far. In the next step, it comes back.

**`loss.item()`** gives the loss as a normal number. If you collect `loss` itself in a list, PyTorch keeps the whole history of each batch, and the memory fills up.

```python
w = torch.tensor([1.0], requires_grad=True)
optimizer = torch.optim.SGD([w], lr=0.1)
loss = (3 * w - 6) ** 2
loss.backward()
print(w.grad.item(), w.item())             # -18.0 1.0
optimizer.step()
print(round(w.item(), 2))                  # 2.8
```

### 83
What is backpropagation? Where is the chain rule used?
> A team loses, and you want to know how much each person contributed to it. You begin at the end and go back: the goal was conceded because of this, that happened because of that. Backpropagation does this for each weight, layer by layer. The chain rule says how to combine it: the effects along the way are multiplied.
**In simple words:** a cake is too salty. You ask back along the chain: the baker, the person who weighed, the one who bought the salt. In the end everybody knows their share.

**The chain rule in one line:** if y depends on u and u depends on x, then dy/dx = dy/du × du/dx.

**Why backwards and not forwards?** There is only one loss, but there are millions of weights. Starting at the loss, one pass is enough for all of them.

**What must be stored?** The outputs of each layer from the forward pass. That is why training needs much more memory than prediction.

T: `loss = (wx - y)²` with w = 1, x = 3, y = 6. The outside gives 2 × (3 - 6) = -6, the inside gives x = 3. The gradient is -18, so w should grow.
F: Is backpropagation the same as gradient descent? (No. Backpropagation calculates the gradients. Gradient descent uses them to update the weights.)

### 225
What is the difference between forward and backward propagation?
> Two directions through the same network. Forwards: from the picture to the answer. That is all you need when using it. Backwards: from the error to the causes. That is needed only for learning. So a finished model runs only forwards and needs much less memory.
**In simple words:** forward is writing the exam. Backward is getting it corrected.

| | Forward | Backward |
|---|---|---|
| Direction | Input → output | Loss → input |
| Gives | Prediction, loss | Gradients |
| In inference | Yes | No |

**In PyTorch** you write only `forward`. The backward pass is worked out by itself, because PyTorch remembers each operation. This is called autograd.

### 303
What is autograd? What is a computation graph?
> You write only the forward part. Who works out the gradients? While you calculate, PyTorch secretly takes notes of every operation and draws a graph of it. With backward it walks through this graph in reverse. So you never have to work out a derivative yourself.

```python
a = torch.tensor(3.0, requires_grad=True)
b = a * a + 2 * a            # recorded: multiply, add
b.backward()
print(a.grad.item())         # 8.0, because 2a + 2 = 8
```

**In simple words:** a hiker drops breadcrumbs on the way in, and follows them on the way out.

**The graph is new for every batch** and is thrown away after `backward`. That is why a second `backward` on the same loss gives an error.

**How to take a tensor out of it:** `x.detach()`. You need this before `.numpy()`.

F: Do normal inputs have gradients? (No. Only tensors with `requires_grad=True`, and the weights of layers have that by default.)

### 304
What is gradient accumulation?
> You would like large batches, but the GPU has room for only 8 pictures. So you take 8, note the gradients, take the next 8, add them, and update the weights only after four rounds. For the model, this looks nearly like one batch of 32. You pay with time instead of memory.

```drawing
accumulation
```

```python
model, loss_fn = nn.Linear(4, 1), nn.MSELoss()
optimizer = torch.optim.SGD(model.parameters(), lr=0.1)
steps, updates = 4, 0
for i in range(8):
    x = torch.randn(8, 4)
    loss = loss_fn(model(x), x.sum(dim=1, keepdim=True)) / steps
    loss.backward()                              # adds to the old gradients
    if (i + 1) % steps == 0:
        optimizer.step(); optimizer.zero_grad(); updates += 1
print(updates)                                   # 2 updates for 8 small batches
```

**In simple words:** you collect the feedback of four small groups before you change your talk.

**What it doesn't repair:** batch norm still sees only the small batches.

## Data flow
### 84
What is the difference between a batch, an iteration and an epoch?
> You read a book in portions. One portion is a batch. After each portion, you learn something: an iteration. When you have read the whole book once, that is an epoch. With 1,000 pages in portions of 100, an epoch has ten iterations.

```drawing
batch-epoch
```

**In simple words:** a book with 1,000 words to learn. A batch is a page, an iteration is learning one page, and an epoch is once through the whole book.

**A question with a trap:** "How many times are the weights updated in 10 epochs?" 32 iterations × 10 = 320.

**`drop_last=True`** leaves out the last, smaller batch. Then it is 31 per epoch. It is useful with batch norm, because a batch with one or two examples gives poor statistics.

T: With 1,000 examples and a batch size of 32, an epoch has 1000 / 32 = 31.25, so 32 iterations.
F: How do you choose the number of epochs? (Set a generous limit and stop when the validation score no longer improves.)

### 226
How does the batch size affect training?
> If you ask 256 people before each decision, the direction is quite certain, but it takes room for all of them. If you ask 8, you decide faster and stagger a little. This staggering can even help not to get stuck. If you change the size a lot, the length of the steps has to change too.
**In simple words:** ask 5 people for the way, and you get different answers. Ask 500, and the average is reliable, but it takes longer to ask them all.

**With segmentation or large models,** you often can't choose freely. The image is so large that only 4 or 8 fit into the memory. Then you use gradient accumulation: calculate 4 small batches, and only then do the step.

**The learning rate grows with it.** A rule of thumb: twice the batch size, twice the rate. For Adam, less.

**Very small batches and batch norm** don't fit together well. Group norm or frozen batch norm layers help.

F: What do you do when the GPU runs out of memory? (Smaller batch with gradient accumulation, shorter inputs, mixed precision, or a smaller model.)

### 86
What do Dataset, DataLoader and collate_fn do?
> Three people in a kitchen. The Dataset knows where each ingredient lies and fetches one. The `DataLoader` puts together portions and mixes the order. The collate function makes sure that everything fits onto one plate, for example by filling up short texts. So the training loop only gets finished plates.
**In simple words:** the Dataset is the shelf, the DataLoader is the trolley that brings 16 items at a time, and the collate function packs them so that they fit into the trolley.

**The two methods that a Dataset needs:** `__len__` (how many) and `__getitem__` (give me number i). You may be asked to write them. A card in the training chapter shows it.

**`num_workers`** is the number of helpers that load data in advance. If the GPU waits for the pictures, raise it. `pin_memory=True` makes the way to the GPU quicker.

**Where does augmentation belong?** In `__getitem__`, so that each epoch gets new variations.

F: Why shuffle only the training data? (So the order isn't learned. For evaluation the order makes no difference.)

### 227
What are Trainer and TrainingArguments in Hugging Face?
> The training loop is always the same, so Hugging Face has packed it: the Trainer. You hand over the model, the data and a list of settings, and it does the rest. That is convenient. But inside, the same five steps are running, and if something goes wrong, you have to know them.
**In simple words:** an automatic gearbox. You still have to know how to drive, but you don't change the gears yourself.

**When not to use it:** if you have a special loss, several outputs or a segmentation task. Then your own loop is clearer. In vivas, your own loop is also easier to explain.

**What you must not say:** "The Trainer does everything, I don't know how." The next question is certain to be "Write the loop without it."

F: What does save_strategy="epoch" do? (It saves a checkpoint after each epoch.) | How do you keep the best model? (`load_best_model_at_end=True` with the metric to compare.)

## Modes and hardware
### 85
What is the difference between model.train() and model.eval()?
> Some layers behave differently in practice and in the exam. Dropout switches off neurons only while practising. Batch norm looks at the current batch while practising, and at saved values in the exam. `train()` and `eval()` only turn this switch. They don't train and don't test anything themselves.
**In simple words:** in training, the team practises with handicaps, such as two players missing. In the match, everybody plays.

**The classic mistake:** you forget `model.eval()` at prediction time. The same input then gives different results, and the score is lower than in the validation.

**"What happens to dropout during validation?"** Nothing is dropped. All neurons work.

**And back again:** after the validation, call `model.train()` before the next epoch. Otherwise dropout stays off for the rest of the training.

### 228
What does torch.no_grad() do?
> During the forward pass, PyTorch takes notes for a later backward. For a test, there is no backward, so the notes are a waste of memory. `no_grad` says: don't write anything down. It has nothing to do with dropout, so for testing you need both, `eval()` and `no_grad()`.
**In simple words:** switch off the camera when nobody is going to watch the recording.

**What you save:** without it, PyTorch keeps all intermediate results for a backward pass that never comes. With large images, this can be the difference between "works" and "out of memory".

**`torch.inference_mode()`** is a newer and slightly faster version. Its results can't be used for training any more.

**These two are often mixed up:** `eval()` changes the *behaviour* of layers. `no_grad()` changes the *bookkeeping*. For validation you need both.

### 88
What is CUDA? What does a gradient scaler do?
> CUDA is the connection between your program and the graphics card. The scaler belongs to calculating with fewer digits: that is faster, but tiny gradients are rounded to 0. So the loss is first multiplied by a large number, which makes the gradients visible, and before the update it is divided again.
**In simple words:** very small numbers would be rounded to 0 on a coarse scale. So you put everything under a magnifying glass, measure, and then divide by the magnification.

**"What is mixed precision?"** Calculate with 16 bits where it is harmless, and with 32 bits where exactness matters. It is often 1.5 to 2 times as fast and needs about half of the memory for the activations.

**The lines in your loop:**

```python norun
scaler = torch.amp.GradScaler("cuda")
with torch.amp.autocast("cuda"):
    loss = loss_fn(model(x), y)
scaler.scale(loss).backward()
scaler.step(optimizer)
scaler.update()
```

**If the examiner asks "show me",** search your notebook for `autocast`. Know where it is before the viva.

F: What error comes up when you forget to move the data? (Expected all tensors to be on the same device.)

### 229
How can you train faster with limited resources?
> Ask what costs the most, and save there. Fewer digits (mixed precision). Shorter texts. Fewer weights that learn (freezing, LoRA). A smaller model. And above all fewer useless attempts: test an idea on a tenth of the data before you spend a whole night on it.
**In simple words:** if you have only one hour of sports hall, you don't spend it on tying shoes.

**What helps most on Kaggle:** cache the prepared data, use mixed precision, start with small images and make them larger later, and save the best model after each epoch, so that a stop of the session doesn't destroy everything.

**Training elsewhere and loading the weights** was allowed in recent terms, if the training code and the logs were shown. Check your own rules.

**For the viva,** never start a long training shortly before. Keep a finished version with all outputs open.

### 305
What is the difference between DataParallel and DistributedDataParallel?
> You have two GPUs. With `DataParallel`, one is the boss: it distributes the work, collects the results, and the other waits. With `DistributedDataParallel` there is no boss. Each one works on its own and they only exchange their gradients. That is why the second is faster.

```drawing
gpu-boss
```

**In simple words:** one boss who hands out all the work and collects it again, or a team in which everybody works alone and only compares notes at the end.

**In code,** DataParallel is one line, `model = nn.DataParallel(model)`. The other one needs a start command and a special sampler, so that each GPU sees different data.

**On Kaggle with two GPUs,** students used both. If you did, know what happens to the batch size: with DataParallel, a batch of 32 becomes 2 × 16.

### 342
What is PyTorch? How is it different from TensorFlow and Keras?
> You could program a neural network with plain Python, but it would be slow, and you would have to work out all the gradients yourself. PyTorch takes over both: calculation on the graphics card and automatic gradients. Keras hides even more. With PyTorch you see each step, so you learn more.

**In simple words:** PyTorch is a manual gearbox, and Keras is an automatic one. Both cars reach the goal.

| | PyTorch | TensorFlow with Keras |
|---|---|---|
| Training | Own loop | `model.fit()` |
| Style | Like normal Python | More hidden inside |
| Often used in | Research, Hugging Face | Older production systems, phones |

**The parts of PyTorch to name:** `torch` (tensors), `torch.nn` (layers), `torch.optim` (optimizers), `torch.utils.data` (Dataset and DataLoader), and `torchvision` (images).

### 343
Why is a GPU faster than a CPU for deep learning?
> A professor can do anything, one thing after another. A thousand schoolchildren can only add and multiply, but all at the same time. A neural network consists of millions of simple multiplications that don't depend on each other. For that the schoolchildren are unbeatable: that is the GPU.

```drawing
cpu-gpu
```

**In simple words:** a CPU is one professor. A GPU is a stadium full of pupils who can only multiply, but all at the same time.

**What limits you is usually the memory of the GPU.** It must hold the weights, the gradients, the averages of Adam, and the outputs of every layer for the whole batch.

**Checks for your code:** `torch.cuda.is_available()`, and `next(model.parameters()).device`. If the GPU is hardly used, the loading of the data is too slow.

F: What is a TPU? (A chip by Google made only for such multiplications. Kaggle offers it too.)

### 344
What is a random seed? How do you make your results repeatable?
> A computer doesn't really roll dice. From a starting number it calculates a sequence that looks random. The same starting number gives the same sequence, and so the same starting weights and the same order. That is the only way to know whether an improvement was real or lucky.

```python
import random
import numpy as np

def set_seed(seed=42):
    random.seed(seed); np.random.seed(seed); torch.manual_seed(seed)

set_seed(); a = torch.rand(2)
set_seed(); b = torch.rand(2)
print(torch.equal(a, b))          # True
```

**In simple words:** the number of a shuffled deck of cards. Whoever takes the same number gets the same order.

**Why it matters for comparing:** if model B is 0.003 better, that can be pure luck of the seed. Two or three seeds give an honest picture.
