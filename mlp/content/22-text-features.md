# Text: tokens, n-grams and TF-IDF | How a model reads words. | Models
@lesson
**A model can't read. It can count.** So we turn each text into a row of numbers.

**Step 1: split the text into words.** "Good food, good price" → good, food, good, price. This is **tokenization**.

**Step 2: count them.** One column for each word. But "the" appears everywhere and says nothing.

**Step 3: weigh them with TF-IDF.** A word gets a high value if it is frequent **in this text** and rare **in the other texts**.

```python
from sklearn.feature_extraction.text import TfidfVectorizer

texts = ["good food good price", "bad food", "good service"]
tfidf = TfidfVectorizer()
table = tfidf.fit_transform(texts)
print(table.shape)                                 # (3, 5): 3 texts, 5 different words
print(tfidf.get_feature_names_out())
print(table.toarray().round(2))
```

In "bad food", the word "bad" gets a higher value than "food", because "food" is also in another review.

**Then use a simple model.** Logistic regression or linear SVM on TF-IDF is a strong start for text.
@end

## Preparing text
### 241
What is tokenization?
> A computer sees a text as one long chain of letters. Before you can count anything, you have to cut it into pieces. These pieces are the tokens, mostly words, sometimes parts of words. It sounds simple, but "don't" already raises the question: one piece or two?
**In simple words:** you cut a sentence into Lego bricks, so that you can count and compare them.

**Example:** "I can't wait!" becomes, depending on the tool, `i`, `can't`, `wait` or `can`, `'t`, `wait`, `!`. So there isn't only one right way.

**In scikit-learn,** the vectorizer does it for you. By default it makes everything lower-case and ignores words with only one letter.

### 240 239
Why remove stop words? Can you use your own list?
> Words such as "the" stand in every text. So they say nothing about whether a review is good or bad, and only take up space. But be careful: "not" is on many of these lists too. If you delete it, "not good" becomes "good". So look at the list before you use it.
**In simple words:** if you want to know what a letter is about, you don't count how often "the" appears.

**Why you shouldn't just use a ready-made list:** the English list in scikit-learn contains "not", "no" and "very". For reviews, those are the important words.

**An alternative without a list:** `max_df=0.9` drops the words that appear in more than 90% of the texts. It finds the unimportant words of *your* data by itself.

```python
from sklearn.feature_extraction.text import CountVectorizer

counter = CountVectorizer(stop_words=["the", "is"])
counter.fit(["the food is not good"])
print(counter.get_feature_names_out())        # ['food' 'good' 'not']
```

### 238 237
What is a word cloud, and where is it useful?
> A word cloud shows at a glance what people talk about: the larger a word, the more often it occurs. It is a good door opener and a bad measuring tool, because nobody can say if one word is twice as large as another. For comparing, take bars.
**In simple words:** it is a poster and not a measuring instrument.

**Its weaknesses:** long words look more important because they take more space, the colours mean nothing, and nobody can say whether one word is twice as frequent as another.

**When it is useful:** at the beginning, to see whether the text was cleaned well. If "br" or "http" is large in the picture, some rubbish is still left in the text.

### 2170
What is the difference between stemming and lemmatization?
> "Run", "runs" and "running" mean the same thing, but for a computer they are three words. Stemming simply cuts off the end, which is quick and sometimes ugly ("studies" becomes "studi"). Lemmatization looks in the dictionary and finds the real basic form. It is slower but correct.

| Word | Stem | Lemma |
|---|---|---|
| studies | studi | study |
| running | run | run |
| better | better | good |

**In simple words:** stemming is scissors, lemmatization is a dictionary.

**Why do it at all?** "run", "runs" and "running" would otherwise be three columns with the same meaning.

**In your project:** NLTK and spaCy, which are often used for this, weren't allowed in the latest term. Check the list of allowed libraries. Character n-grams bring a similar effect without them.

### 2171
How do you clean text before using it in a model?
> Cleaning means removing differences that mean nothing: capital letters, HTML remains, double spaces. But every step can also remove something important. "GREAT!!!" says more than "great". So don't clean by habit. Test whether it helps.

```python
texts = pd.Series(["GREAT!!  <br> Buy at http://x.com", "Not good..."])
clean = (texts.str.lower()
         .str.replace(r"<[^>]+>|https?://\S+", " ", regex=True)
         .str.replace(r"[^a-z\s]", " ", regex=True)
         .str.replace(r"\s+", " ", regex=True).str.strip())
print(clean.tolist())            # ['great buy at', 'not good']
```

**In simple words:** wash the vegetables, but don't throw away the peel if the vitamins are in it.

**Test each step.** In reviews, "GREAT!!!" is stronger than "great". If you remove both, you lose this signal.

## TF-IDF
### 73 157
What is TF-IDF? Write its formula.
> Which words describe a text best? Not the most frequent ones, because those are "the" and "and". They are the ones that appear often here and rarely elsewhere. TF counts how often a word is in this text. IDF rewards rarity. Multiplied, they give the words that are typical of this text.

```drawing
tf-idf
```

**In simple words:** in a cookbook, the word "add" is on every page and tells you nothing. The word "saffron" is on two pages, and there it says a lot.

**By hand:** a text has 100 words, and "saffron" appears 5 times: TF is 0.05. There are 1,000 texts, and 10 contain it: IDF is log(100), about 4.6. The product is 0.23. For "add", in all 1,000 texts, IDF is log(1) = 0, so the result is 0, however often it appears.

**Compared with simple counts:** counting favours common words. TF-IDF favours the special ones.

```text
TF(word, text)  = count of the word in the text / words in the text
IDF(word)       = log(number of texts / texts with the word)
TF-IDF          = TF × IDF
```
scikit-learn uses the plain count for TF and `log((1 + n) / (1 + df)) + 1` for IDF, and then scales each row to length 1. So its numbers differ from a calculation by hand.

### 624 623
What is an n-gram?
> "Not good" contains "good". If you count only single words, you overlook the "not". With pairs of words (bigrams), "not good" becomes a feature of its own, and a bit of the word order is kept. But longer groups quickly become so rare that each one occurs only once.
**In simple words:** single words are loose beads. Bigrams are pairs on a string, so you still see what stood next to what.

**Why not always use long ones?** With 10,000 different words, there are up to 100 million possible pairs. Most appear once and teach the model nothing. `min_df=2` or more keeps the size under control.

**`ngram_range=(1, 2)`** means single words *and* pairs. `(2, 2)` means only pairs.

```python
from sklearn.feature_extraction.text import CountVectorizer

print(CountVectorizer(ngram_range=(1, 2)).fit(["not good food"]).get_feature_names_out())
# ['food' 'good' 'good food' 'not' 'not good']
```

### 622
What is the difference between word-level and character-level TF-IDF?
> You can cut a text into words or into small groups of letters. Words are easy to explain, but every typing mistake is a new, unknown word. With letters, "awesome" and "awsome" still share most of their pieces. That gives many more columns. Together, the two often work best.
**In simple words:** word-level looks at whole words. Character-level looks at syllables, so "goood" and "good" still look alike.

**Example with three letters:** "good" becomes "goo" and "ood". The misspelled "goood" shares both of them. At word level, the two would be complete strangers.

**When it pays off:** tweets, product names, and texts that mix languages, such as Hindi written in Latin letters.

### 620 619
What are the important parameters of TfidfVectorizer? Why limit it to 50,000 features?
> Without limits, each word that ever occurs becomes a column, also every typing mistake. The settings are sieves. `min_df` throws out what is too rare, `max_df` what is everywhere, and `max_features` keeps only the most frequent. So the model becomes smaller, quicker, and usually not worse.
**In simple words:** you decide how thick the dictionary is, and which words don't deserve a place in it.

**A good start for a small project:** `TfidfVectorizer(ngram_range=(1, 2), min_df=2, max_features=20000, sublinear_tf=True)`.

**What sublinear means:** a word that appears 10 times isn't ten times as important as one that appears once. With this setting, the count is replaced by 1 + log(count).

**Fit it only on the training texts.** The dictionary and the IDF values are learned from the data.

### 670
Which models can you use for sentiment analysis?
> To find out if a review is positive, you often don't need to understand it. Words such as "great" and "boring" give it away. So TF-IDF with a simple linear model is amazingly good and very fast. Only when it depends on the context, on irony or on "not bad at all" is a model such as BERT worth the effort.
**In simple words:** start with the simple tool that is surprisingly good, and take the big machine only if you need it.

**Why linear models are so strong here:** with 20,000 words as columns, the classes can nearly always be separated by a flat boundary. The weights are also easy to read: "excellent" gets a large positive one, "refund" a negative one.

**What they can't understand** is order and irony. "Not bad at all" contains two negative words and is a compliment.

F: Why not random forest? (The TF-IDF table has thousands of mostly empty columns. Linear models handle that better and faster.)

### 2172
What is the difference between bag of words (CountVectorizer) and TF-IDF?
> Bag of words throws all the words of a text into a bag and counts them. The order is lost, and "the" wins. TF-IDF begins in the same way but then turns down the volume of words that are in every bag. So the interesting ones stand out.

```python
from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer

texts = ["good food", "bad food", "good good service"]
counts = CountVectorizer().fit(texts)
print(counts.get_feature_names_out(), counts.transform(texts).toarray()[2])      # [0 0 2 1]
print(TfidfVectorizer().fit(texts).transform(texts).toarray()[0].round(2))
```

**In simple words:** cut the text into words and put them into a bag. You know what is in it, but no longer in which order.

**When are simple counts better?** For `MultinomialNB`, which is built for counts, and for very short texts.

**What both can't do:** see that "film" and "movie" mean the same. For that, you need word embeddings.

### 2173
What are word embeddings?
> In TF-IDF, "film" and "movie" are as different as "film" and "banana", because each word is a column of its own. Embeddings give each word a place on a map, and words with a similar meaning live close together. The map is learned from very many texts: words that appear in the same surroundings become neighbours.

```drawing
word-map
```

**In simple words:** a map of the language, on which related words are neighbours.

| | TF-IDF | Embedding |
|---|---|---|
| Size | Thousands of columns, mostly 0 | 100 to 1,000 numbers, all filled |
| Knows similar meanings | No | Yes |
| Needs | Only your texts | A model trained on very many texts |

**The difference between Word2Vec and BERT:** in Word2Vec, "bank" always has the same numbers. In BERT, it depends on the sentence, so a river bank and a money bank differ.

**In the MLP project,** pretrained models aren't allowed. So explain the idea, and say that you used TF-IDF.
