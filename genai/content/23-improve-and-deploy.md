# Ensembles and deployment | Better scores, and a model that others can use. | Evaluate and improve
@lesson
**Ask three doctors instead of one.** If they make different mistakes, their joint opinion is usually better. This is an **ensemble**.

**Deployment** means that others can use your model. A small web server waits for requests, runs the model and sends the answer back.

**Three rules for deployment:**

1. Load the model **once**, when the server starts, not for each request.
2. Use the **same preprocessing** as in training.
3. Switch to `model.eval()` and `torch.no_grad()`.

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()
model = nn.Linear(3, 2).eval()              # stands for your trained model

class Example(BaseModel):
    numbers: list[float]

@app.post("/predict")
def predict(example: Example):
    with torch.no_grad():
        p = torch.softmax(model(torch.tensor(example.numbers)), dim=0)
    return {"class": int(p.argmax()), "probability": round(p.max().item(), 3)}
```
@end

## Better scores
### 109
What is an ensemble? Did you use one?
> If you ask three doctors, the average is often better than each one alone, provided that they don't all make the same mistake. An ensemble does this with models. Best is an average of the probabilities, because then whoever is very sure has more weight. The price is three times the calculation.
**In simple words:** three doctors who don't always agree are together better than the best of them alone.

**"How did you choose the models for the ensemble?"** By the score *and* by the difference: a CNN and a transformer make different mistakes. Two similar U-Nets bring little.

**How is it done for masks?** Average the probabilities of each pixel, and only then use the threshold. If you use the threshold first, you lose the information about how sure each model was.

**Weights,** such as 0.6 and 0.4, are found on the validation part. Say how you found them.

F: Why didn't you use one? (An honest answer is fine: the gain was too small for the extra cost, or you had no time to test it.)

### 291
How would you improve your score further?
> The reflex is: a larger model. Usually something else is cheaper. First look at what goes wrong. Are there wrong labels? Are the rare classes missing? Are texts cut off? If you know the cause, you know the remedy. Then change one thing and measure.
**In simple words:** before you buy a faster car, look at where you lose the time.

**A good answer has an order:** "First larger images, because small defects are missed. Then a second fold, because one split is unreliable. Then an ensemble with a transformer."

**Don't say "train longer"** if your curve is already flat. The examiner has it in front of them.

**"What if you had more time?"** is the same question. Have three points ready.

### 326
What is test-time augmentation (TTA)?
> If you are unsure about something, you look at it from several sides. TTA does this: the picture is shown to the model normally and mirrored, and you take the average of both answers. With masks, you have to turn the answer back first. It costs time and nothing else.

```python
torch.manual_seed(0)
net = nn.Conv2d(1, 1, 3, padding=1)
image = torch.randn(1, 1, 8, 8)
with torch.no_grad():
    normal = torch.sigmoid(net(image))
    mirrored = torch.sigmoid(net(torch.flip(image, dims=[3])))
    result = (normal + torch.flip(mirrored, dims=[3])) / 2        # turn it back first
print(result.shape)                                               # torch.Size([1, 1, 8, 8])
```

**In simple words:** you look at a difficult picture again in the mirror. Sometimes you notice something new.

**"If you flip the image, what happens to the prediction?"** The mask is flipped too. If you forget to turn it back, you average two different places, and the result is worse than before.

**Which changes are allowed?** Only those that could also appear in training, and that you can undo.

### 327
What is an exponential moving average (EMA) of the weights?
> During training, the weights jump back and forth a little, because each batch pulls in a different direction. EMA keeps a second version that only follows slowly, like the average of the last thousand steps. It doesn't jump. So it is often slightly better than the most recent state.

```text
ema = 0.999 × ema + 0.001 × current weights
```

**In simple words:** not today's temperature, but the average of the last weeks.

**Compared with an ensemble:** a similar effect, but at prediction time only one model runs.

**Don't mix it up** with the averages inside Adam (those are about gradients) or the one in batch norm (that is about the data).

## Deployment
### 129
Your large model scores 0.86 and a simple one 0.84. Which one would you deploy?
> Two percent more, but fifty times slower and more expensive? That depends on what a mistake costs. With film tips, it doesn't matter. With a medical finding, it does. So the best model isn't the one with the highest score, but the one for which score, speed and costs fit together.
**In simple words:** a sports car is faster, but for the way to the supermarket a small car is enough.

**The calculation that convinces:** "At 1 million requests a day, 2% more mistakes are 20,000 people. The larger model costs 500 more a month. Is one avoided mistake worth more than 0.001?" So it depends on what a mistake costs.

**A combination is possible:** the small model decides the clear cases, and the large one only the uncertain ones.

### 130
How do you save and load your model?
> If you only save the weights, you have a brain without language. The model also needs its tokenizer, the names of the classes, the length and the threshold. If one of these is missing, it calculates something, only wrongly. So after loading, test an example whose answer you know.
**In simple words:** you freeze the finished meal and write the recipe on the lid.

**What belongs into the box:** the weights, the settings of the architecture, the class names, the size and normalisation of the input, and the thresholds.

**`state_dict` or the whole model?** Always the `state_dict`. The whole object depends on the exact file structure of your code, and breaks when you rename something.

**The best model or the last?** Save during training whenever the validation score has improved.

F: And with Hugging Face? (`save_pretrained` for the model and the tokenizer, then `from_pretrained` with the folder.)

### 292
How would you deploy your model?
> A model in a notebook helps only you. For others to use it, it needs a door (an API to which they can send something), a package in which everything it needs is included (Docker), and somebody who keeps watch (logs). For a demonstration, a small page with Gradio is enough.

```drawing
deploy
```

**In simple words:** the model is a cook. Deployment builds the counter, the menu and the bell, so that guests can order.

**"How would you deploy a model in production? How do you scale it?"** Know this even if your project has only a small demo. The steps:

1. A function: input → preprocessing → model → answer.
2. An API around it.
3. Everything in a container, so that it runs the same everywhere.
4. Several copies behind a load balancer when there are many users.
5. Watch it: errors, response times, and whether the inputs change.

**For the demo:** Gradio or Streamlit on Hugging Face Spaces. Open the page before the viva, because free pages fall asleep.

### 131
Your app becomes popular and crashes. What do you do?
> Don't buy the biggest server at once. First find out where the jam is: memory, processor, graphics card? Then there are four remedies: let fewer in at a time, form a queue and work in portions, open a second counter, and remember repeated answers.
**In simple words:** the restaurant is suddenly full. First look where it is stuck: at the door, in the kitchen, or at the cash desk.

**A sentence for each measure:** *queue*: nobody is sent away, everyone waits a little. *Batching*: cook ten soups at once. *Copies*: a second cook. *Cache*: the same order twice isn't cooked twice. *Quantisation*: a lighter pan.

**What should the user see?** Not an error, but "one moment please".

F: What is quantisation? (Storing the weights with fewer bits, such as 8 instead of 32. The model is smaller and often faster, with a small loss in quality.)

### 328
What is model drift? What do you watch after deployment?
> A model is a photo of the past. New slang appears, new products, new cameras. The model goes on answering confidently, but it gets worse, and there is no error message. So somebody has to look regularly: are the answers still right, and do the inputs still look like they used to?

```drawing
drift
```

**In simple words:** a map from 1990 is still beautiful, but the roads have changed.

| Kind | Example |
|---|---|
| Data drift | A new camera makes brighter pictures |
| Concept drift | People now use a word ironically |

**"Which KPIs would you watch?"** For the service: response time, number of requests, share of errors, costs. For the quality: precision and recall on a checked sample, and how often a person corrects the model. For the business: time saved, complaints.

**How do you notice it without labels?** Compare the inputs and the predictions with those of last month. If the model suddenly says "defect" twice as often, look closer.

### 329
What is an API? What do Docker, Gradio and Streamlit do?
> Three tools for three questions. How do other programs talk to my model? Through an API. How does it run on somebody else's computer? In a Docker container, which brings everything along. How does a person try it out? On a small page that Gradio or Streamlit build in a few lines.

```drawing
deploy
```

```python norun
import gradio as gr

def predict(image):
    mask = run_model(image)            # the same preprocessing as in training
    return mask

gr.Interface(predict, inputs="image", outputs="image").launch()
```

**In simple words:** the API is the service hatch for other kitchens. Gradio is the counter for guests. Docker is the lorry that brings the complete kitchen.

**A sentence for the viva:** "My demo loads the weights once at the start, and not for every request."

**Why do demos fail?** Free pages fall asleep. Open yours before the viva, and leave the tab open.
