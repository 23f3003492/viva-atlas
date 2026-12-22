# Embeddings and similarity | Numbers that carry meaning. | Prepare the data
@lesson
**An embedding is like an address on a map of meaning.** Words with a similar meaning live close together: "cat" is near "dog" and far from "invoice".

**Why not use the ID itself?** If "cat" is 5 and "dog" is 900, the numbers say nothing about meaning. An embedding gives each token a list of numbers, for example 300 of them, and the model **learns** these numbers.

**Three ways to turn text into numbers:**

| Way | Knows meaning? | Knows context? |
|---|---|---|
| Bag of words, TF-IDF | No, it counts words | No |
| Word2Vec, GloVe | Yes | No, one vector per word |
| BERT and similar | Yes | Yes, it depends on the sentence |

**How close are two embeddings?** Cosine similarity compares their directions: 1 means the same direction, 0 means unrelated.

```python
cat, dog, bill = torch.tensor([[2.0, 1.0], [4.0, 2.0], [-1.0, 2.0]])
print(round(F.cosine_similarity(cat, dog, dim=0).item(), 2))    # 1.0
print(round(F.cosine_similarity(cat, bill, dim=0).item(), 2))   # 0.0
```
@end

## Embeddings
### 43
What are embeddings, and why do we use them?
> An ID such as 4,821 says nothing about a word. An embedding gives it a place on a map with many directions, and words with a similar meaning live near each other. So the model can use what it knows about "good" for "great" as well. The places aren't written by anybody, they result from the training.

```drawing
word-map
```

**In simple words:** on a map, Delhi and Agra lie close together, and London is far away. An embedding is such a map, for words, sentences or pictures, only with hundreds of directions instead of two.

**How do similar things end up close together?** During training, words that appear in similar surroundings are pushed towards similar numbers. "Tea" and "coffee" are both drunk, hot and in cups.

**The famous example:** king − man + woman lands near queen. It works roughly, not exactly.

**What does a single number mean?** Usually nothing that you could name. Only the whole list, compared with others, has a meaning.

F: What is one-hot encoding? (A vector as long as the vocabulary with a single 1. All words are equally far apart, so it holds no meaning.)

### 214
What does nn.Embedding do?
> The name sounds complicated, but it is only a table. Row 17 contains the vector for token 17, and the layer looks it up. No calculation is needed. At the beginning, the rows are random. During training, they are shifted like all other weights, until similar words have similar rows.

```drawing
lookup
```

**In simple words:** a wardrobe with numbered drawers. You say "drawer 5", and you get what lies in it.

**Is it a multiplication?** Mathematically it is the same as a one-hot vector times a matrix. But looking up a row is much faster.

**The shape grows by one dimension:** (batch, length) goes in, and (batch, length, size) comes out.

**Number of weights:** 1,000 × 64 = 64,000. In small text models, this table is often the largest part.

```python
table = nn.Embedding(1000, 64, padding_idx=0)   # 1000 tokens, 64 numbers each
ids = torch.tensor([[5, 9, 0]])
print(table(ids).shape)          # torch.Size([1, 3, 64])
print(table(ids)[0, 2].sum())    # zero: the padding row
```
F: When is it better than pretrained embeddings? (With enough data and special vocabulary, such as product codes. With little data, pretrained ones are usually better.)

### 215
What is the difference between Word2Vec and BERT embeddings?
> "Bank" can be a house with money or the edge of a river. Word2Vec gives the word one single vector, a mixture of both. BERT looks at the neighbours first: next to "river" the same word gets another vector than next to "money". So one is a dictionary, and the other reads.

```drawing
two-banks
```

**In simple words:** Word2Vec is a dictionary with one entry for each word. BERT is a reader who looks at the whole sentence first.

**When is Word2Vec still useful?** When it must be small and fast, or as a start for your own LSTM.

**Both were trained without labels.** Word2Vec guesses a word from its neighbours or the other way round. BERT guesses hidden words from the whole sentence.

T: "I sat on the river bank" and "I went to the bank": Word2Vec gives both the same vector, BERT doesn't.

### 46
What is a sentence transformer? Why MiniLM?
> BERT gives a vector for every token, but often you want one for the whole sentence, so that you can compare sentences. A sentence transformer was trained for exactly that, with pairs that belong together. MiniLM is a small and quick version. For searching and comparing, it is nearly always enough.
**In simple words:** a librarian who gives every sentence a place on the shelf, so that similar ones stand next to each other.

**How is it trained?** With pairs. Sentences with the same meaning are pulled together, and different ones are pushed apart. This is called contrastive learning.

**The name tells you the size:** MiniLM is the small student model, L6 means 6 layers, and v2 is the version.

**Use:** search, finding duplicates, clustering, and the retrieval step in RAG.

F: Why not plain BERT? (Its raw outputs weren't trained so that cosine similarity reflects meaning.)

### 216
What are mean pooling and CLS pooling?
> You have ten vectors, one per token, and need one for the sentence. CLS pooling takes the first, which is a kind of class speaker. Mean pooling asks everybody and takes the average. The empty places mustn't be counted, or they would dilute the average.

```drawing
pooling-kinds
```

**In simple words:** a whole class wrote answers, and you need one summary. Either you ask the class speaker (CLS), or you take the average of all (mean).

**Which is better?** Before fine-tuning, usually the mean, because the CLS vector hasn't learned to summarise yet. After fine-tuning, both are close.

**The most common mistake** is to average over the padding too. A short text would then get a vector that is mostly "nothing".

F: Why is the token count limited to a small minimum in the code? (To avoid dividing by zero when a text has no real tokens.)

### 217
How do you choose the embedding size?
> The length of the vector decides how many shades of meaning have room. With 10 numbers, everything is coarse. With 1,000, there is space for much, but it has to be filled with a lot of data. For your own small model, 100 to 300 is common. With a pretrained one, the question doesn't arise, because the size is built in.
**In simple words:** how many questions do you need to describe a person? Three are too few, and 5,000 are no longer useful.

**A rule from practice:** small vocabulary and little data → 64 to 128. Larger data → 256 to 300. Beyond that, you should have a good reason.

**With attention, one more condition:** the size must be divisible by the number of heads. 768 / 12 = 64 works, 768 / 10 doesn't.

## Similarity and word counts
### 45
What is cosine similarity?
> A short and a long text about football should count as similar, although one contains many more words. If you measure the distance, they are far apart. If you compare only the direction in which the vectors point, they agree. Cosine similarity does this: 1 means same direction, 0 has nothing to do with each other, -1 opposite.

```drawing
cosine
```

**In simple words:** two people point with their arms. Cosine asks only whether they point in the same direction, not how long their arms are.

**By hand:** (1, 0) and (1, 1): the dot product is 1, the lengths are 1 and 1.41, so the result is 0.71. That is an angle of 45 degrees.

**How to read it:** near 1 is very similar, near 0 is unrelated, and negative is opposite. For real sentence models, even unrelated sentences often have 0.1 to 0.3, so choose the limit with examples.

**You may be asked to write it.** With NumPy: `a @ b / (np.linalg.norm(a) * np.linalg.norm(b))`.

F: What if a vector is all zeros? (The formula would divide by zero, so you define the result as 0.) | How is it different from the dot product? (The dot product also grows with the length. For vectors of length 1, both are equal.)

### 47
What is TF-IDF? Give the formula.
> Which words are typical of a text? Not the most frequent ones, because "the" always wins. They are the words that appear often here and rarely elsewhere. TF counts how often a word occurs here, IDF rewards rarity, and the product finds the characteristic ones.

```drawing
tf-idf
```

**In simple words:** in a cookbook, "add" is on every page and tells you nothing. "Saffron" is on two pages, and there it says a lot.

**By hand:** a word appears 3 times in a text of 100 words: TF 0.03. It is in 10 of 1,000 texts: IDF is log(100) = 4.6. The product is 0.14.

**Libraries use slightly different formulas** (they add 1 in some places), so your number may differ from the program's. The idea is the same.

**Why keep such a simple method in mind?** Because it is a very good baseline. If your transformer is only a little better, that is an important result.

T: In 100 documents, "the" is in all: log(100/100) = 0, so its score is 0. "Violin" is in 1: log(100/1) = 4.6.
F: What happens without IDF? (Common words such as "the" get the highest scores.) | How is it different from an embedding? (TF-IDF has one column per word, mostly zeros, and knows no meaning. An embedding is short and dense.)

### 218
What is bag of words?
> Take a text, cut out all the words, throw them into a bag and count. That is bag of words. It is fast and often good enough. But the order is gone: "dog bites man" and "man bites dog" have the same bag, though one of them would be in the newspaper.
**In simple words:** you cut the text into words, throw them into a bag and shake it.

**Where it is good enough:** topics. A text with "goal", "referee" and "stadium" is about football, in whatever order.

**Where it fails:** feelings and negation. "Not bad, really good" and "not good, really bad" contain the same words.

**Pairs of words (bigrams)** repair part of it, because "not good" becomes a token of its own.

### 48
What is BM25?
> You search for "battery". Is a document that contains the word twenty times ten times better than one with two? Probably not. BM25 takes this into account: each repetition counts less than the one before. And long texts get no advantage just because they contain more words. It finds exact words, embeddings find meaning, so both together are strong.
**In simple words:** a fairer judge than TF-IDF. The tenth time that you say the same word, it doesn't impress any more, and a long speech doesn't win only because it is long.

**The two settings:** k1 says how quickly repetition stops counting (about 1.2 to 2), and b says how strongly long texts are penalised (about 0.75).

**Together with embeddings:** BM25 finds the exact part number "AX-4711", and embeddings find "a broken screen" when you ask for a "cracked display". Using both is called hybrid search.
