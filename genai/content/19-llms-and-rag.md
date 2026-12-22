# LLMs, prompts and RAG | Models that write, and how to give them facts. | Models
@lesson
**An LLM is a very good "next word" guesser.** It reads your text, calculates how likely each possible next token is, picks one, adds it, and starts again.

**It can be wrong and sound sure.** It learned which text is likely, not which text is true. An invented answer is called a **hallucination**.

**RAG is an open-book exam.** Before the model answers, we search our own documents for the right pages and put them in front of it:

1. **Prepare:** cut the documents into chunks, turn each into an embedding, and store them.
2. **Search:** turn the question into an embedding and find the closest chunks.
3. **Answer:** give the question and the chunks to the LLM.

```python
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

chunks = ["The library opens at 9 in the morning.", "Lunch costs 60 rupees.", "The lab is closed on Sunday."]
question = "When does the library open?"

search = TfidfVectorizer(stop_words="english")       # simple stand-in for embeddings
scores = (search.fit_transform(chunks) @ search.transform([question]).T).toarray().ravel()
best = chunks[np.argmax(scores)]
print(f"Answer only from this text: {best}\nQuestion: {question}")
```
@end

## Large language models
### 69
How does an LLM generate text? Compare GPT and T5.
> A language model does only one thing: it guesses how the text goes on. One piece, then with this piece the next, and so on. From this simple game, whole essays arise. GPT is only a writer. T5 has a reader as well: it first reads the whole task and then writes the answer.

```drawing
next-token
```

**In simple words:** the word suggestions on your phone, only infinitely better. Always one more word, until the end sign comes.

**Follow it:** "The capital of France is" → "Paris" (0.92) → "The capital of France is Paris" → "." → end.

**Why can it answer questions if it only continues texts?** After the first training, it was trained again with questions and good answers, and people rated the answers. This is called instruction tuning and RLHF.

**What is a "context window"?** The largest amount of text that it can see at once, including its own answer.

F: Which LLMs do you know? (GPT, Claude, Gemini, Llama, Mistral, Qwen.) | Can T5 classify? (Yes. It writes the label as a word.)

### 277
What are temperature, top-k and top-p?
> After "The cat sits on the", many words are possible, with different probabilities. How daring should the choice be? Temperature is the courage: low takes nearly always the most likely, high also the unusual. Top-k and top-p first cross out the unlikely ones, so that courage doesn't turn into nonsense.

```drawing
temperature
```

**In simple words:** the temperature is the mood. Cold: always the same, safe answer. Hot: creative, and sometimes nonsense.

**"What is temperature in an LLM?"** With numbers: the scores 2 and 1 give 73% and 27%. At a temperature of 0.5, it is 88% and 12%. At 2, it is 62% and 38%.

**Which one for what?** Facts and code: 0 to 0.3. Stories and ideas: 0.7 to 1.

**Temperature 0** means always taking the most likely token. That is called greedy.

### 278
What is prompt engineering?
> Tell a new colleague "write something about this", and you get something. Tell them for whom, how long, in which form, and show an example, and you get what you need. It is the same with a language model. Nothing about its weights changes, you only explain the task better.
**In simple words:** the better you explain the task to a new colleague, the better the result.

**"Which prompting techniques do you know?"**

- **Zero-shot:** only the task.
- **Few-shot:** with some examples.
- **Chain of thought:** "Think step by step."
- **Role:** "You are a careful proofreader."
- **Fixed format:** "Answer only as JSON."

**What does "system prompt" mean?** The instruction that stands above the whole conversation and sets the role and the rules, before the user writes anything.

### 70
What are zero-shot and few-shot learning?
> "Is this review positive?" If you ask only that, it is zero-shot: the model has to understand the task from the words. If you first show three solved examples, it is few-shot. It learns nothing permanently. It only sees in the prompt what you mean.
**In simple words:** zero-shot: "Sort these letters into bills and advertising." Few-shot: "This is a bill, this is advertising. Now you."

**When few-shot instead of fine-tuning?** With only 5 to 20 examples, or if the task changes often.

**The price** is that the examples take up space in the window every time and cost money.

F: How does zero-shot classification work with BART? (It was trained to decide whether one sentence follows from another. Each label becomes a sentence such as "This text is about sport", and the best-fitting one wins.)

### 51
What is hallucination, and how do you reduce it?
> A language model writes what sounds likely, not what is true. Usually that is the same. If it doesn't know something, it goes on writing just as fluently, and that is a hallucination. The best remedy: give it the source, demand that it sticks to it, and allow it to say "I don't know".
**In simple words:** a pupil who would rather invent something than admit a gap.

**Why does it happen?** The model was trained to continue texts so that they sound right. Nobody taught it the difference between "I know this" and "this fits well".

**Typical cases:** invented books, wrong dates, links that don't exist.

**Three questions to check a system:** Is each claim supported by the source? Does it say "I don't know" when the source is empty? Does it stay the same if you ask twice?

### 319
What is RLHF?
> A model that has read the internet can write, but it doesn't know what people find helpful. So you show people two answers and ask: which one is better? From thousands of such judgements, a second model learns the taste of people. Then the language model practises until it meets this taste.

```drawing
rlhf
```

**In simple words:** an actor plays a scene in several ways, and the audience votes. Soon the actor knows what the audience likes.

**The three stages of an LLM:**

1. Pretraining: continue billions of texts.
2. Instruction tuning: questions with good answers.
3. RLHF or a similar method (such as DPO): prefer the better answer.

**The danger:** the model learns to please. That isn't the same as being right.

### 320
What are BLEU, ROUGE and perplexity?
> How do you give a mark for a text? With a translation, you compare it with one made by a person: how many word groups match (BLEU)? With a summary: how much of the important things is in it (ROUGE)? Perplexity asks something else: how surprised is the model by real text? The less, the better it knows the language.

| Metric | Task | Question |
|---|---|---|
| BLEU | Translation | How much of your output is in the reference? |
| ROUGE | Summary | How much of the reference is in your output? |
| Perplexity | Language model | How well does it guess the next word? |

**In simple words:** BLEU is like precision, and ROUGE is like recall.

**Their weakness:** "The film was great" and "The movie was excellent" share few words, although they mean the same.

### 346
What is a large language model (LLM)?
> Take a transformer, make it very large, let it guess the next word for months in half the internet. Something surprising happens: to guess well, it has to learn grammar, facts and a little logic. That is why it can do things that nobody trained it for, simply because you ask.

```drawing
next-token
```

**In simple words:** somebody has read a large part of the internet and is extremely good at continuing texts.

**"Large" means** billions of weights. BERT has 0.1 billion, a small Llama 8 billion, and the largest models hundreds.

**What it isn't:** a database. It doesn't look up facts. It produces the most likely continuation, and that is why it can invent things.

**Two kinds to distinguish:** a *base* model only continues texts. A *chat* or *instruct* model was also trained to follow instructions.

### 347
What is a context window?
> Think of a desk with limited room. On it lie the instructions, the conversation so far, the documents and also the answer that is being written. What doesn't fit falls off, and the model knows nothing about it. That is why long texts have to be cut, summarised or searched.

**In simple words:** the size of the desk. What doesn't fit on it must stay on the shelf.

**Is a larger one always better?** It costs more and takes longer. And some models pay less attention to what stands in the middle of a very long text. So sending only the relevant parts, as in RAG, often works better.

**With numbers:** BERT has 512 tokens. Many LLMs have 128,000 or more, which is a complete book.

### 348
What is quantisation?
> You can say "about 3.14" instead of "3.14159265". For most purposes that is enough and takes up less room. Quantisation stores the weights with fewer digits. A model that needed 14 GB then fits into 4, and it becomes only a little worse.

```python
weights = torch.tensor([-1.0, 0.31, 0.5, 1.0])
scale = weights.abs().max() / 127                       # 8 bits: whole numbers from -127 to 127
small = (weights / scale).round().to(torch.int8)
print(small.tolist())                                   # [-127, 39, 64, 127]
print((small * scale).round(decimals=2))                # tensor([-1.0000,  0.3100,  0.5000,  1.0000])
```

**In simple words:** you write the prices without the cents. The bill is nearly the same, and the list is much shorter.

**By hand:** 7 billion weights × 4 bytes = 28 GB. With 8 bits 7 GB, and with 4 bits 3.5 GB.

F: What is pruning? (Removing weights or whole channels that hardly matter.)

### 349
What are greedy search and beam search?
> You are looking for the way through a labyrinth. Greedy always takes the way that looks best right now, and sometimes ends up in a dead end. Beam search follows the best five at the same time and decides later. For a translation that is good. For a story, it becomes boring, and there chance is more interesting.

```drawing
beam-search
```

**In simple words:** greedy takes the best-looking road at every crossing. Beam search sends out four scouts and chooses the one who arrives best.

**An example:** "nice" (0.5) is more likely than "dog" (0.4) as the next word. But "nice woman" has 0.5 × 0.4 = 0.20, and "dog runs" 0.4 × 0.9 = 0.36. Greedy misses the second one.

## RAG
### 49
What is RAG? Explain its steps.
> An exam with an open book. The model doesn't have to know everything, it only has to find the right page and answer from it. RAG does it like this: the documents are cut into pieces and turned into vectors. A question comes, the most similar pieces are found and put into the prompt, and the answer is written from them.

```drawing
rag
```

**In simple words:** an open-book exam. The LLM may look things up before it answers.

**The steps for a drawing:**

```text
once:       documents → chunks → embeddings → store
each time:  question → embedding → find the 5 closest → prompt with question + chunks → LLM → answer
```

**What stands in the prompt?** "Answer only with the following text. If it isn't in there, say so. Text: … Question: …"

**What can go wrong?** Bad cuts, the wrong chunk found, or the right chunk ignored. So test the search separately from the answer.

F: What is the most important part? (The search. If the right chunk isn't found, the best LLM can't answer correctly.) | Which two models does it need? (An embedding model for the search and an LLM for the answer.)

### 279
RAG or fine-tuning: when do you use which?
> Does somebody lack knowledge or an ability? For knowledge, you give them the book (RAG), and if something changes, you exchange a page. For an ability, such as a certain tone or a format, you let them practise (fine-tuning). Both together work too.
**In simple words:** RAG gives somebody a reference book. Fine-tuning sends them on a course.

**Examples:** the price list of a shop changes daily → RAG. All answers should sound like your customer service → fine-tuning.

**A frequent misunderstanding:** fine-tuning is a poor way to teach facts. The model learns the style quickly and the facts badly, and you can't delete a fact later.

### 50
How do you cut documents into chunks?
> If you cut a book into single sentences, you find exactly the right place, but the context is missing. If you cut it into chapters, everything is there and also a lot that doesn't belong. A good piece contains exactly one idea, often a paragraph. If the pieces overlap a little, no sentence is lost at the cut.

```drawing
chunks
```

**In simple words:** you cut a cake so that each piece has a bit of everything, and no strawberry is cut in half.

**A good start:** 300 to 500 tokens with an overlap of about 10%. Then test with 20 real questions whether the right piece is found.

**What improves a chunk:** its heading. "Section 4: Returns" in front of the text helps the search a lot.

### 280
What is a vector database? How are the embeddings stored?
> In a normal database you ask for "exactly this name". Here you ask for "what is similar in meaning?" The texts are stored as vectors, and the nearest ones are searched for. With a few thousand you can compare with all. With millions, you sort them into neighbourhoods first and search only there: a little less exact and much faster.
**In simple words:** a librarian who has sorted the books by meaning and not by the alphabet.

**What does "approximate" mean?** It searches only in the shelves that are probably right. In rare cases, the best book stands somewhere else.

**Do you always need one?** For a few thousand texts, no. A NumPy matrix and one multiplication are enough. This is an answer that shows judgement.

### 52
What does IndexFlatL2 in FAISS do?
> The name says everything. "Flat": there is no sorting, every vector is compared, so the result is exact and takes long with many. "L2": the distance is measured as the crow flies, so small is good. If you prefer to compare directions, you take the version with IP, and there large is good.
**In simple words:** flat: ask every person in the town. L2: measure the distance with a ruler.

**How long does it take?** For 1 million vectors with 384 numbers, about 0.1 seconds. That is often good enough. Above that, `IndexIVFFlat` or `IndexHNSWFlat` are quicker.

**Remember the direction:** for a distance, small is good. For a similarity, large is good. Mixing them up gives you the *worst* results.

F: Do both give the same order? (Yes, if all vectors have length 1.)

### 53
What is an AI agent? How would it use a REST API?
> A language model can only write. An agent gives it hands. It says: "I would like to look up the weather in Pune", your program does that and gives it the result, and it goes on thinking. This repeats until the task is done. Because it can also want nonsense, your program checks every step.

```drawing
agent
```

**In simple words:** a normal LLM is an adviser who only talks. An agent has a phone and a computer, and does things.

**One round:** the goal → "I need the weather" → call the weather tool → result "rain" → "then I'll suggest the museum" → done.

**The dangers to name:** it can run in circles (limit the steps), do something expensive (ask before important actions), or be fooled by a text that it reads (instructions hidden in a web page).

W: Limit the number of steps, and ask a person before it does anything that can't be undone.

## Models that create images

### 321
What is an autoencoder? What is a latent space?
> Pack a suitcase that is far too small, and then unpack it so that everything is there again. That only works if you find out what is really important. An autoencoder learns this: press together, rebuild, compare. In the middle there is a short code. Similar things have similar codes, and this map is the latent space.

```drawing
autoencoder
```

```python
auto = nn.Sequential(nn.Linear(784, 32), nn.ReLU(), nn.Linear(32, 784))      # 784 → 32 → 784
x = torch.rand(4, 784)
print(auto(x).shape, nn.MSELoss()(auto(x), x).item() > 0)       # torch.Size([4, 784]) True
```

**In simple words:** describe a face in five words, so that a friend can draw it. The five words are the latent code.

**What is it used for?** Removing noise, compressing, and finding unusual cases: what the model can't rebuild well is probably a defect.

**How is it different from a U-Net?** It looks similar, but has no skip connections. With them, the network could simply copy the input and would learn nothing.

### 322
What is a VAE? What is a GAN?
> Two ways of inventing pictures. The VAE learns a map on which each picture is a small cloud, and you can take a new point from it. The GAN is a competition between a forger and a detective: one paints fakes, the other tries to expose them, and both get better. The GAN often makes sharper pictures but is difficult to train.

```drawing
gan
```

| | VAE | GAN |
|---|---|---|
| Trained by | Rebuilding, plus keeping the clouds in order | A competition |
| Pictures | A bit blurred | Sharp |
| Training | Stable | Difficult |

**In simple words:** a GAN is a forger against a detective. In the end, the forgeries are excellent.

**What is "mode collapse"?** The forger finds one picture that always works and paints only that one.

**Know both,** even if your project has nothing to do with them. Two sentences for each are enough.

### 323
What is a diffusion model?
> A sculptor sees the figure in the block of marble and takes away what is too much. A diffusion model does it with noise. In training, it sees pictures that become more and more noisy, and learns to recognise the noise. Later, it starts with pure noise and removes a little in each step, until a picture is left.

```drawing
diffusion
```

**In simple words:** a sculptor who looks at a block of random dots and removes a little of what doesn't belong there, again and again.

**Which network does the work?** Often a U-Net, the same architecture as in segmentation. That is a nice sentence for the viva.

**Compared with a GAN:** calmer training and more variety, but slower, because it needs many steps.
