# BERT, RoBERTa and DeBERTa | Pretrained models that understand text. | Models
@lesson
**BERT learned language with a gap-filling game.** It read a huge amount of text with some words hidden, and had to guess them:

`The [MASK] is barking in the garden.` → dog

To win, it had to learn grammar and a lot about the world. We take this knowledge, add a small classifier on top, and train it a little on our own data. This is **fine-tuning**.

**The family:**

| Model | What is different |
|---|---|
| BERT | The original: guess hidden words, look in both directions |
| RoBERTa | The same architecture, trained better and longer |
| DistilBERT | A small student of BERT: faster, almost as good |
| DeBERTa | Treats the content and the position of words separately |
| Sentence-BERT | Trained so that similar sentences get similar vectors |

```python norun
from transformers import AutoTokenizer, AutoModelForSequenceClassification

name = "bert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(name)
model = AutoModelForSequenceClassification.from_pretrained(name, num_labels=2)

batch = tokenizer(["I love it", "It broke after a day"], padding=True, truncation=True, return_tensors="pt")
print(model(**batch).logits.shape)          # torch.Size([2, 2])
```

The new classifier is still untrained, so these scores mean nothing yet.
@end

## BERT
### 66
What is BERT, and how was it trained?
> BERT learned language by filling in gaps, like in school: "The cat sits on the `[MASK]`". To guess the word, you have to understand the whole sentence, to the left and to the right. After billions of such gaps, it knows a lot about language. For your own task, you only put a small layer on top.

```drawing
masked-word
```

**In simple words:** somebody reads a whole library and solves gap texts all the time. After that, they understand language so well that they learn your special task from a few hundred examples.

**The gap text:** "The [MASK] barks at the postman." To fill it in, the model must understand both sides.

**Why the strange 80/10/10?** If all the chosen words were `[MASK]`, the model would work only in sentences with gaps. The random and the unchanged words force it to look at every word.

**What do you add?** One dropout and one linear layer: 768 numbers in, the number of classes out. Together a few thousand weights, against 110 million.

F: What does the name mean? (Bidirectional Encoder Representations from Transformers.) | How exactly are words hidden? (15% are chosen. Of these, 80% become [MASK], 10% a random word, and 10% stay.)

### 266
How large is BERT-base?
> You should know a few numbers to get a feeling for the size. BERT-base has 12 rounds, 12 heads and 768 numbers per word, together about 110 million weights. That is a lot for your laptop and tiny compared with today's language models. And more than 512 pieces of text don't fit.
**In simple words:** twelve floors with twelve windows each.

**Where are the 110 million?** The word table has 30,500 × 768 = 23 million. Each block has about 7 million, times 12 is 85 million.

**In memory:** 110 million × 4 bytes = 440 MB. For training with Adam, plan at least four times as much, plus the activations.

### 267
Is BERT an encoder or a decoder? Why does that suit classification?
> To judge whether a review is positive, it helps to read it to the end before deciding. An encoder does exactly that: every word sees all the others. A decoder writes word by word and never sees what comes after. So BERT is a reader and not a writer.
**In simple words:** to judge a film, you watch it to the end first.

**The opposite is a decoder,** which must react while the film is running. That is right for writing, but a disadvantage for judging.

**And if you want a text as the answer?** Then BERT is the wrong tool. Use GPT or T5.

### 268
What does the CLS token do?
> Somebody has to speak for the whole sentence. BERT puts an additional token at the front that has no meaning of its own. In every round it listens to all the words, so at the end it has heard everything. But only during fine-tuning does it learn to make a good summary of it. That is why some prefer the average.
**In simple words:** the class speaker doesn't have an opinion of their own. They collect what everybody says.

**Why does an extra token work?** It has no meaning itself, so nothing in the text is preferred.

**Vision transformers** took over the idea: one additional token next to the patches. Others average all the patches.

### 269
What is the difference between BERT and an LSTM model?
> One reads word by word and knows only what is in your data. The other sees everything at once and has read half the internet before. So with little data, it is hardly a fair competition. The LSTM has another advantage: it is small, quick and fits everywhere.
**In simple words:** an experienced reader against a beginner who reads with a finger on the line.

**The fair comparison has three points:** knowledge (BERT is pretrained), size (110 million against 1 to 5), and way of reading (all at once against step by step).

**If the examiner asks "Which one is better?",** ask back: for which data and which device? With 2,000 texts, BERT wins. On a watch without internet, a small GRU does.

## Relatives
### 67
Compare BERT, RoBERTa and DeBERTa.
> Three siblings. BERT was the first. RoBERTa is the same model with better schooling: more text, longer, cleverer exercises. DeBERTa is built differently: it treats the meaning of a word and its place separately. For many classification tasks it is the strongest, but also the slowest.
**In simple words:** RoBERTa is the same pupil who studied longer and with better books. DeBERTa has a new way of reading.

**Why did they drop the "next sentence" task?** It was too easy. The model learned to recognise the topic instead of the connection.

**Which one to choose?** For English classification, DeBERTa-v3 usually has the best score but is slow. DistilBERT is the quickest. RoBERTa lies between them.

**"Do you know other pretrained models?"** ALBERT (shares weights between layers), ELECTRA (finds replaced words), XLM-R (many languages).

| | BERT | RoBERTa | DeBERTa |
|---|---|---|---|
| Masking | Fixed once | New in every pass | New in every pass |
| Next sentence task | Yes | No | No |
| Tokenizer | WordPiece | Byte-level BPE | v3: SentencePiece |
| Position | Added to the word | Added to the word | Separate, relative |
| Main gain | The first of its kind | More data, larger batches | Better use of word order |
F: What is a weakness of RoBERTa? (It is as heavy as BERT, also limited to about 512 tokens, and needs its own tokenizer.)

### 62
What is disentangled attention in DeBERTa?
> BERT mixes two pieces of information into one vector: what a word means and where it stands. Once mixed, they are hard to separate. DeBERTa keeps them apart and asks both questions separately: does the meaning fit, and does the distance fit? So it can learn that "deep" is important for "learning" above all when it stands directly before it.
**In simple words:** on a seating plan, BERT writes the name and the seat number on top of each other in one box. DeBERTa keeps two lists, so it can ask "who?" and "how far away?" separately.

**The three parts of the score:** content ↔ content, content ↔ position, and position ↔ content. "Position ↔ position" is left out, because it brings nothing.

**You don't need the formula.** Be able to say why it helps: word order is used in each layer, and not only once at the entrance.

F: What does the name mean? (Decoding-enhanced BERT with disentangled attention.) | What is new in version 3? (It is trained to spot replaced words instead of guessing hidden ones, which uses the data better.)

### 270
Why did your pretrained model perform better than your scratch model?
> One comes to your exam after ten years of reading, the other started yesterday with only your exercise book. Of course the first knows more words, more connections, more exceptions. Show it with an example: a sentence with a rare word that only the pretrained model understands.
**In simple words:** a person who has read a thousand books learns a new game faster than a baby.

**For images it is the same:** a ResNet that has seen 1.2 million photos already knows edges, curves and textures. It only has to learn what a scratch looks like.

**Be careful with the comparison:** often the scratch model was also trained for fewer epochs or with smaller images. Name all the differences.

**A possible surprise:** a scratch U-Net can be close to the pretrained one. The reason: greyscale steel photos look nothing like holiday photos, so the head start is smaller.

F: When could the scratch model win? (With very special data, a lot of examples, or strict limits on size and speed.)

### 68
What is knowledge distillation? What is DistilBERT?
> A good teacher doesn't only say "wrong", but "that was nearly right". A large model does this too: it says 70% dog, 25% wolf, 0.1% car. That contains more than the bare label "dog". A small model learns from these answers and becomes nearly as good. DistilBERT was made like this, with half of the layers.

```drawing
distillation
```

**In simple words:** a professor doesn't only say "B is right". They say "B is right, but C was a good thought". The pupil learns more from that than from the answer key.

**How it works in the loss:** one part compares the pupil with the teacher's soft probabilities, and the other with the true label.

**The temperature** makes the teacher's probabilities softer, so that the small differences between the wrong answers become visible.

### 271
What is the difference between BERT and Sentence-BERT?
> If you want to compare 1,000 sentences with each other, BERT would have to read each pair together, about 500,000 times. Sentence-BERT reads each sentence only once and gives it a vector. After that, comparing is only calculating with numbers. So hours become seconds.

```drawing
bi-cross
```

**In simple words:** BERT must read two CVs side by side for each comparison. Sentence-BERT gives each CV a few key numbers and compares only these.

**The famous calculation:** finding the most similar pair among 10,000 sentences needs about 50 million comparisons. With BERT, this takes days. With saved vectors, it takes seconds.

### 272
What is the difference between a bi-encoder and a cross-encoder?
> Two ways of finding a suitable book. Bi-encoder: every book has a short description that was written beforehand, and you compare your wish with it. Fast, but rough. Cross-encoder: you read each book with your wish in mind. Precise, but slow. So first choose 50 with the first, and then sort them with the second.

```drawing
bi-cross
```

**In simple words:** the first is the pre-selection by CV, and the second is the interview.

**In numbers:** out of 1 million texts, the bi-encoder picks 50 in a fraction of a second. The cross-encoder reads these 50 carefully and puts them in order.

**In RAG systems,** the second step is called *reranking*.
