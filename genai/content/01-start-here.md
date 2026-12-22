# How the project works | What you build, and the words you need first. | Start here
@lesson
**A deep learning project teaches a computer from examples.** You show it thousands of movie reviews marked "good" or "bad". It finds the patterns by itself, and then judges reviews that it has never seen.

**Every project follows the same path:**

1. **Look at the data:** what is one example, and what is its label?
2. **Turn it into numbers:** a network can't read text, pictures or sound, only numbers.
3. **Train a small model of your own**, often called the "scratch" model.
4. **Fine-tune a pretrained model:** one that has already learned from a huge amount of data.
5. **Compare them** with a score on data that they haven't seen.
6. **Explain your choices** in a report and in the viva.

**Words you will meet all the time:**

| Word | Meaning |
|---|---|
| Label | The correct answer for an example |
| Class | One of the possible answers |
| Weights | The numbers that the model learns |
| Loss | How wrong the model is. Lower is better |
| Epoch | One pass through all training data |
| Inference | Using the finished model |

**What to prepare for each level:**

- **Level 1:** your ID card, GitHub commits, W&B runs and the notebook. Then some theory and one or two small coding tasks.
- **Level 2:** a deeper talk, often built around your report. You explain, and the examiner stops you with "why?".
- **Coding:** a loss function, a convolution block or a small network, and a training or validation loop. Practise a little general Python too.
- **Theory:** optimizers, activation functions, the architecture of your own models, skip connections, batch norm, class imbalance and overfitting.

**Machine learning, deep learning, generative AI:** each one is a part of the one before. Deep learning is machine learning with neural networks of many layers. Generative AI is deep learning that creates something new, such as text or images.
@end

## The big picture
### 4
Explain your project and its problem statement.
> A project becomes clear with four things: what goes in, what comes out, how you notice whether it is good, and who is helped by it. A photo goes in, a mask comes out, the overlap is measured, and a factory finds its scratches faster. Together with one real example, a stranger understands it in half a minute.
**In simple words:** if a friend asked "what did you build?", you would answer in one sentence and then show an example. Start exactly like that.

**A template to fill in:** "The input is ___. The output is ___. It is a ___ task (classification, segmentation, ranking). It is scored with ___, because ___."

**Name the task type early,** because many examiners ask for it next: "Is it classification, detection or segmentation?" Classification gives one label for the whole input. Segmentation gives one label for each pixel.

**Know the shapes and the numbers:** the size of the input, the number of classes, and the number of examples. They are usually the first things you are asked.

**If the metric is unusual,** be able to explain each part of it and why a simple accuracy wouldn't be enough.

T: "The input is a customer review, the output is one of five emotions, and the score is macro F1. The review 'It broke after a day' should give anger. It helps a shop answer unhappy customers first."
F: What makes this problem hard? (Name one real thing you saw, such as sarcasm, noise or a rare class.)

### 5
Where could this project be used in real life?
> A model is useful only if it changes a decision. So don't ask "what can it do?", but "who would do something differently because of it?" A support team reads the angry messages first. An inspector looks only at the marked plates. Usually the model sorts, and a person decides the doubtful cases.
**In simple words:** who would pay for it, or whose work would become easier?

**An example from industry:** a camera above a production line marks scratches on steel. A worker checks only the marked plates instead of all of them. The model saves time, and the person still decides.

**Always add the limit.** "It was trained on photos from one factory. In another one with different light, it must be tested again." This shows that you think about real use.

**A follow-up at Level 2 is often:** "Which numbers would you watch after it is in use?" The answer has two parts: the quality (how many cases are missed) and the service (response time, errors).

W: Avoid "it can be used everywhere". One concrete use is more convincing.

### 201
What is the difference between AI, machine learning, deep learning and generative AI?
> These words are boxes inside each other. The largest is AI: anything that seems clever, also a program with fixed rules. Inside it is machine learning: rules learned from examples. Inside that is deep learning: learning with networks of many layers. And inside that is most of generative AI, which makes something new, such as texts or pictures.

```drawing
ai-boxes
```

**In simple words:** four boxes, one inside the other. The largest is AI, inside it is machine learning, inside that deep learning, and inside that most of today's generative AI.

| | Example |
|---|---|
| AI without learning | A chess program with fixed rules |
| Machine learning | A tree model that predicts prices |
| Deep learning | A CNN that finds defects in photos |
| Generative AI | A model that writes a text or draws a picture |

**Where does your project belong?** In most terms it is deep learning, and it isn't generative, because it predicts labels. Say this openly if you are asked. The course has both words in its name.

### 74
What is the difference between generative and discriminative models?
> There are two ways to know about cats. One person can tell cats from dogs. Another can draw a cat. The first knows the border between the classes (discriminative), the second knows what a cat looks like (generative). Drawing is harder and contains more knowledge. BERT with a classifier is of the first kind, GPT of the second.

```drawing
border-or-picture
```

**In simple words:** a wine taster can say which of two wines is in the glass. A winemaker can also make a new bottle.

**In formulas:** a discriminative model learns P(label | input). A generative one learns how the inputs themselves are distributed, P(input) or P(input | label).

**Examples to name:**

| Discriminative | Generative |
|---|---|
| Logistic regression, CNN classifier, BERT with a classifier | GPT, VAE, GAN, diffusion models |

**"Which one is your model?"** A classifier or a segmentation network is discriminative, although U-Net is also used as a part *inside* diffusion models.

T: One learns to tell cats from dogs. The other learns to draw a cat.
F: Is naive Bayes generative? (Yes. It models how each class produces its features.)

### 202
How did models develop from simple neural networks to transformers?
> Every new kind of model was the answer to a weakness of the one before. Simple networks couldn't deal with order, so there were RNNs. Those forgot quickly, so there were LSTMs. Those read word by word and were slow, so there was attention and finally the transformer. If you know the weaknesses, you don't have to memorise the history.

```drawing
model-history
```

**In simple words:** each new model is the answer to a complaint about the one before.

**Tell it as a story:** "Plain networks didn't understand order. RNNs did, but they forgot. LSTMs remembered better, but were slow. Transformers look at everything at once, and that is fast on a GPU."

**The same happened for images:** plain CNNs couldn't be made very deep. ResNet solved it with shortcuts. Vision transformers then brought attention to pictures by cutting them into patches.

**Newer isn't always better.** For small data, a CNN or an LSTM can beat a transformer that starts from zero, because transformers have to learn from data what a CNN knows by design: that neighbours belong together.

| Model | What it added | What was still weak |
|---|---|---|
| Plain network | Learns non-linear patterns | Ignores position and order |
| CNN | Finds local patterns anywhere | Sees far context only through many layers |
| RNN | Reads a sequence and keeps a memory | Forgets early steps |
| LSTM, GRU | Gates that protect the memory | Must read one step at a time |
| Transformer | Attention: every token sees every other at once | Cost grows quickly with length |

### 14
What are the stages of a complete deep learning pipeline?
> A deep learning project is a factory with a fixed order. Raw material comes in, is cleaned, cut into portions and turned into numbers. The model makes a prediction, the loss checks it, and the weights are corrected, again and again. At the end, the best version is saved and used on new data. At each station you can ask: what comes in, and what goes out?

```drawing
dl-pipeline
```

**In simple words:** from the raw ingredients to the plate, with a taste test before serving.

**The two halves:** training runs forward, backward and update, again and again. Inference runs only forward, once.

**Name what must be the same in both halves:** the resizing, the normalisation, the tokenizer and the order of the classes. If one of them differs, the model gets inputs that it has never seen, and the score falls without any error message.

**After the model** there is often a step that many forget to mention: post-processing. For example a threshold, removing tiny spots from a mask, or turning the result into the format that the competition wants.

F: What is the pipeline in Hugging Face? (A shortcut for inference. It joins the tokenizer, the model and the step that turns its output into labels.)
