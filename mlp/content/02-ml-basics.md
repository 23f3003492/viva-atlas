# Machine learning from zero | What a model is, and the main types of learning. | Start here
@lesson
**Normal programming:** you write the rule. "If the area is above 1000, the price is high."

**Machine learning:** you show many examples with their answers, and the computer finds the rule.

```python
from sklearn.linear_model import LinearRegression

area = [[500], [1000], [1500]]      # inputs, one list per house
price = [25, 50, 75]                # answers

model = LinearRegression()
model.fit(area, price)              # learn from the examples
print(model.predict([[2000]]))      # [100.]
```

Those two words are most of scikit-learn: **fit** means learn, and **predict** means answer.

**Which type of problem is it?**

- Is there an answer column? **Supervised** learning.
  Is the answer a number, such as a price? **Regression**. Is it a group, such as spam or not? **Classification**.
- Is there no answer column? **Unsupervised** learning, such as grouping similar customers.

**A good model works on new data, not only on the data it saw.** A model that memorises its training data is *overfitting*. You will meet that word in every viva.
@end

## Types of learning
### 76
What is machine learning?
> How would you describe a cat so precisely that a computer recognises it? It is nearly impossible to write such rules. So you turn it around: you show the computer thousands of examples with the right answer, and it finds the pattern itself. That is machine learning. The rules aren't written, they are learned.

```drawing
rules-or-examples
```

**In simple words:** you don't explain to a child what a dog is with rules. You point at many dogs, and one day the child recognises a new one. Machine learning works the same way.

**Compared with normal programming:** a programmer writes the rules, and the computer applies them to data. In machine learning, the computer gets the data and the answers, and works out the rules.

**When do you need it?** When the rules are too many or unknown, as in spam, prices or images. When a simple rule is enough, such as "add 18% tax", don't use it.

**This was once the first question of a Level 2 viva,** so have a calm, simple definition ready. The word "learn" only means that numbers inside the model are adjusted until its mistakes become smaller.

T: To detect spam, you don't list every spam word. You show the model thousands of emails marked spam or not spam, and it learns which words matter.

### 81 671
What are the types of machine learning? Give examples of algorithms.
> The three types differ in what the computer is given for learning. With supervised learning, it gets examples with solutions. With unsupervised learning, it gets only the examples and looks for order by itself. With reinforcement learning, it gets no examples at all but tries things out and receives a reward or a punishment.

```drawing
learning-types
```

**In simple words:** supervised learning is studying with an answer key. Unsupervised learning is sorting a box of old photos without any names on them. Reinforcement learning is training a dog with treats.

**Inside supervised learning there are two tasks.** Classification predicts a group, such as "cheap" or "expensive". Regression predicts an amount, such as 52,000.

**Ask yourself one question to find the type:** does your data contain the correct answer? If yes, it is supervised. If no, it is unsupervised.

**Say where your project belongs:** "My training file has the target column, so it is supervised. The target is a class, so it is classification."

| Type | Task | Algorithms |
|---|---|---|
| Supervised | Regression | Linear regression, Ridge, random forest |
| Supervised | Classification | Logistic regression, SVM, KNN, decision tree |
| Unsupervised | Clustering | K-means, DBSCAN |
| Unsupervised | Fewer columns | PCA |
| Reinforcement | Choosing actions | Q-learning |

### 80 198 197
What is the difference between supervised and unsupervised learning?
> Think of learning with and without an answer key. Supervised: each training row has the right answer, so you can compare and measure how wrong the model is. Unsupervised: there is no right answer. The model finds groups, and only a person can say whether they make sense.

```drawing
with-without-answers
```

**In simple words:** a teacher who corrects your homework, or a pile of buttons that you sort by yourself. With the buttons, nobody can say that your groups are "wrong".

**That is the real difference in practice:** in supervised learning you can calculate a score, because you know the truth. In unsupervised learning you judge by other signs, such as how compact the groups are and if they make sense.

**They also work together.** You can use PCA, which is unsupervised, to reduce the columns, and then train a classifier on them, which is supervised.

T: Predicting a house's price from old sales is supervised. Grouping customers by what they buy, without naming the groups first, is unsupervised.

### 196
What is semi-supervised learning?
> Data is often cheap and answers are expensive. Taking 10,000 X-rays is easy, but a doctor has to look at each one. Semi-supervised learning uses both: it learns from the few with an answer and then uses the many without one, for example by trusting its own surest predictions.
**In simple words:** a teacher solves five examples on the board, and you work through fifty similar ones on your own. The five give the direction, and the fifty give the practice.

**One common way, step by step:** train on the labelled rows, predict the unlabelled ones, keep the predictions with a very high probability as if they were true, and train again. This is called pseudo-labelling or self-training.

**The danger:** if the first model is wrong, it teaches itself its own mistakes. So only very sure predictions are kept.

### 195 194
What is reinforcement learning? Did you use it?
> Nobody explains to a child how to ride a bicycle. It tries, falls, and learns from that. Reinforcement learning works in the same way: act, get a reward or a penalty, and do it a little better next time. It needs a world in which you can try things out. A fixed table with answers is a case for supervised learning.
**In simple words:** nobody tells you how to ride a bicycle, step by step. You try, you fall, you adjust.

**The four words to know:** the *agent* is the learner, the *environment* is the world around it, the *action* is what it does, and the *reward* is the feedback.

**How it differs from supervised learning:** there is no table with right answers. The reward may come late, for example only at the end of a chess game, and the agent must find out which move was the good one.

### 2092
What is the difference between binary, multiclass and multilabel classification?
> The question is how many answers are possible and how many are allowed at once. Two possible, one allowed: binary. Several possible, one allowed: multiclass, such as cheap, medium, expensive. Several possible and several allowed: multilabel, such as a film that is both funny and romantic.

```drawing
kinds-of-classes
```

**In simple words:** a coin, a dice, and a pizza with several toppings.

| | Classes | Per row |
|---|---|---|
| Binary | 2 | One |
| Multiclass | 3 or more | One |
| Multilabel | 2 or more | None, one or several |

**What it changes in the model:** binary uses one sigmoid, multiclass uses softmax, and multilabel uses one sigmoid *for each label*, so that the probabilities don't have to add up to 1.

**What it changes in the metric:** for more than two classes, F1 needs an average, such as macro.

**The usual mix-up:** many students say "multilabel" when they mean "multiclass". If each of your rows has exactly one price group, it is multiclass. Know this difference and the reason.

F: How does a two-class model such as SVM handle four classes? (It trains several models, each class against the rest or each pair, and combines their votes.)

## Comparing ideas
### 200
What is the difference between machine learning and data science?
> Data science is the whole journey from a question to a decision: getting data, cleaning it, understanding it, explaining it. Machine learning is a vehicle for one part of the way, the prediction. Some journeys don't need it at all, because a good chart already gives the answer.
**In simple words:** data science is the whole restaurant. Machine learning is the oven. You need the oven for some dishes, but a restaurant is much more than that.

**Your own project shows it well.** Reading the problem, cleaning the table and explaining the plots is data science without machine learning. Training and tuning the models is the machine learning part.

**And the statistics?** It is the base for both: averages, distributions and tests tell you whether a pattern is real or only luck.

### 199
What is the difference between machine learning and deep learning?
> Deep learning is a branch of machine learning that uses networks with many layers. The big difference is who finds the features. For a table, a person has already done it: age, area, price. For a photo there are only pixels, and the network finds out by itself what matters. For that it needs a lot of data. For tables, tree models are usually better.
**In simple words:** in classic machine learning, you tell the model what to look at, such as the size and the age of a house. In deep learning, you show it the photo, and it finds out by itself what matters.

**"In the age of neural networks and LLMs, do we still need machine learning?"** A good answer is yes, for three reasons: most business data is in tables, where boosted trees are as good or better. They train in minutes on a normal laptop. And a decision, such as refusing a loan, often has to be explained.

**Why not deep learning in this project?** The rules allow only classic libraries, and the data is a table. Both are honest reasons.

### 512 513 1032
Which of your models are parametric, and which are non-parametric?
> Does the model have a fixed form before it sees the data? A straight line always has the same number of values, whether there are 100 rows or a million. That is parametric. A tree can grow and grow, and KNN even keeps all the rows. That is non-parametric: more flexible, but hungrier for data.
**In simple words:** a parametric model is a form with a fixed number of boxes. However many people you ask, the form stays the same size. A non-parametric model is a notebook that gets more pages when there is more to write.

**Example with numbers:** a linear regression with 5 features always learns 5 weights and one constant, for 100 rows or for a million. A decision tree on more data can grow more branches.

**"Non-parametric" doesn't mean "without parameters".** A tree learns many split limits. It means that their number isn't fixed before training.

**And neural networks?** They have a fixed number of weights once the layers are chosen, so they count as parametric.

| | Parametric | Non-parametric |
|---|---|---|
| Example | Linear regression | Decision tree |
| Shape of the pattern | Assumed first | Learned from data |
| Data needed | Less | More |
| Risk | Too simple | Overfitting |
W: "Non-parametric" doesn't mean that it has no parameters. It means that their number isn't fixed.

### 590
Which models are linear, and which are non-linear?
> Linear means that each feature gets a weight, and everything is added up. The result can only be a straight border. That is easy to understand and often too simple. Trees, KNN and others can draw bent or stepped borders, so they find patterns in which one feature matters only together with another.

```drawing
decision-boundaries
```

**In simple words:** a linear model may use only a ruler to separate the groups. A non-linear model may draw any line by hand.

**How to find out if your data needs a curve:** train one linear and one tree model with the same validation. If the tree model is clearly better, there are curves or combinations that the ruler can't follow.

**Can a linear model make curves?** Yes, if you give it curved features. With `area` and `area²` as two columns, the model is still a weighted sum, but the result over `area` is a curve.

F: Logistic regression has a curved sigmoid. Why is it called linear? (The curve only changes the score into a probability. The boundary between the classes is still a straight line.)

### 680
Are more features always better?
> More information sounds better, but not every column is information. A useless one contains only chance, and a model likes to find patterns in chance too. It then learns something that isn't true. So each feature must prove itself: is the validation score better with it than without it?
**In simple words:** a question with three useful facts is easy to answer. The same question with three useful facts and forty irrelevant ones is harder.

**What a useless column does:** by pure chance, it fits a few training rows. The model uses that luck, and on new data it doesn't exist.

**Linear models suffer more than trees.** A tree can simply never use a column. But with hundreds of noisy columns, trees make bad splits by accident too.

**How to say it with evidence:** "I had 12 new features. I removed them one group at a time, and kept the five that raised the validation score."

### 2105
What is the difference between a feature, a label and a target?
> Imagine a table of houses. The columns that you know beforehand (area, city) are the features. The column that you want to know (price) is the target. The value of it in one row is the label. In code, the features are X, a table, and the target is y, a single column.

```drawing
x-and-y
```

**In simple words:** the features are the clues, and the target is the solution of the riddle.

**Other words for the same things:** a feature is also called an input, a predictor or an independent variable. The target is also called an output, a response or a dependent variable. Examiners mix these words, so know them all.

**An example row:** area 1,200, 3 rooms, Pune → price 62. The first three are features, and 62 is the target.

**The mistake to avoid:** leaving the target, or a column made from it, inside X. The model then has the solution among the clues.

### 2106
What is the difference between batch learning and online learning?
> You can study for an exam in one go with the complete book, or learn a little every day as new pages arrive. The first is batch learning: everything at once, and for new data all over again. The second is online learning: the model keeps running and adapts a little with each new piece.

**In simple words:** batch is studying the whole book before the exam. Online is reading the newspaper every day and staying up to date.

| | Batch | Online |
|---|---|---|
| Data | All at once | Piece by piece |
| Adapts to changes | Only after a new training | By itself |
| Example | Random forest, boosting | `SGDClassifier` with `partial_fit` |

**When is online learning needed?** When the data doesn't fit into memory, or when the world changes quickly, as with fraud. Its risk is that a flood of bad data spoils the model.

### 2107
What is the difference between a generative and a discriminative model?
> There are two ways to tell cats from dogs. You can look only for the border: what is different? That is discriminative. Or you learn what a cat looks like and what a dog looks like, and then compare. That is generative. The second knows more, and could even invent a new cat. The first is usually better at telling them apart.

**In simple words:** to tell two languages apart, you can learn just the differences between them (discriminative), or you can learn to speak both (generative).

**In formulas:** a discriminative model learns P(class | features) directly. A generative one learns P(features | class) and P(class), and combines them with Bayes' rule.

**Which one is better?** With enough data, discriminative models usually predict better. Generative ones can work with few rows, and they can also create new examples.
