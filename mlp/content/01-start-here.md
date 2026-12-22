# How the project works | The whole journey, from a data file to a prediction. | Start here
@lesson
**In MLP you get a table of data and predict one column of it.** You write a notebook, train several models, and submit predictions to a Kaggle competition. In the viva, you explain that notebook and write some code live.

**Think of a student preparing for an exam.** They study solved papers (training data), test themselves on a paper they haven't seen (validation data), and then sit the real exam (Kaggle's hidden test data). Memorising the solved papers doesn't help with new questions. Machine learning has the same problem, and most of this course is about avoiding it.

**Every notebook follows these steps, and so do the chapters here:**

| Step | Question it answers |
|---|---|
| 1. Load | What data do you have? |
| 2. Explore (EDA) | What does it look like, and what is wrong with it? |
| 3. Prepare | How do you turn it into clean numbers? |
| 4. Split | How will you test honestly? |
| 5. Train | Which pattern connects the inputs to the answer? |
| 6. Evaluate | How good is it on data it hasn't seen? |
| 7. Tune | Which settings work best? |
| 8. Submit | How does it do on the hidden data? |

**Words you will meet everywhere:**

- **Row** or sample: one example, such as one house.
- **Feature**: an input column, such as its area. All features together are called `X`.
- **Target**: the column to predict, such as its price. It is called `y`.
- **Model**: the rule learned from the data.

**What to prepare for each level:**

- **Level 1:** explain your notebook in about ten minutes. Then come a few theory questions and one small coding task.
- **Coding at Level 1:** load the training data or a built-in dataset, show some rows, separate number and text columns, split 80:20, scale a column, or build a tiny DataFrame.
- **Level 2:** a longer talk through the notebook, with "why" after every step. There is often no code.
- **Theory:** bagging and boosting, grid and random search, logistic regression, overfitting, bias and variance, XGBoost against LightGBM, precision, recall and macro F1.

**If you are new, read the chapters in order.** If your viva is soon, start with Most important and the live coding chapters.
@end

## The big picture
### 222 221
You are given a new dataset. Explain your complete approach.
> A new dataset is like a new city: first you get an overview, then you go into detail. The order follows from the questions. What should be predicted, and what counts as good? What does the data look like? Only then do you hide a part of it, prepare the rest, start with a simple model and improve step by step. If you begin with a complex model, you don't know whether it is good.
**In simple words:** it is like a doctor's visit. First you ask what the problem is, then you examine, then you choose a treatment, and at the end you check whether it worked. Nobody starts with the medicine.

**The order, and why it is this order:**

1. **Goal and metric.** Without them, you can't say what "good" means.
2. **Look at the data.** It decides everything that follows.
3. **Split.** Before you change anything, so that the test stays honest.
4. **Prepare,** inside a pipeline.
5. **Baseline.** A simple model shows how hard the problem is.
6. **Stronger models,** compared in the same way.
7. **Tune** the best one or two.
8. **Final check** and explanation.

**A common mistake** is to begin with "I would use XGBoost". The examiner wants to hear your thinking, and the model comes late in it.

T: "Will this customer repay their loan?" It is a yes or no answer, so it is classification. Few people fail to repay, so accuracy would mislead, and you would use recall, precision and F1. You would start with logistic regression, then try random forest and boosting, and split by date if old customers are used to predict new ones.
W: Choose the metric before the model. Otherwise you can't say which model is better.

### 8
Explain your problem statement and objective.
> Every project becomes clear with three questions. What does one row stand for? What do you want to know about it? And how do you notice whether the answer is good? A house, its price, the average error. If you have these three, a stranger understands the project, and you also know whether it is about classes or numbers.

```drawing
x-and-y
```

**In simple words:** if a friend asked "what did you make?", you would answer in one sentence. Start with exactly that sentence.

**A template you can fill in:** "Each row is one ___. I predict ___, which is a ___ (class or number). The score is ___, because ___. It could help ___ to ___."

**Why the metric belongs in the answer:** it shows that you understood the competition. "It is scored with macro F1, because the classes are not equally large and each one matters" is worth more than a long story about the topic.

**Expect one of these next:** "Is it binary or multiclass?", "How many classes?", "Why classification and not regression?" Have the answers ready.

T: "Each row is one house. I predict its price from its area, city and condition. Price is a number, so this is regression, and it is scored with RMSE. A seller could use it to choose a fair price."
F: How do you know if it is classification or regression? (By the target. Groups mean classification, and an amount means regression.) | How many rows and columns do you have? (Know both numbers by heart.)

### 38 762
What is data preprocessing, and why is it needed?
> A model is a calculator: it needs numbers, in every cell, on a sensible scale. Real data isn't like that. There are gaps, words, typing mistakes, and columns that differ by a factor of a thousand. Preprocessing is the translation from the messy world into the clean table that the model can calculate with.
**In simple words:** before you cook, you wash, peel and cut. The recipe assumes clean, chopped vegetables, and so does the model.

**What the model sees without it:** a text like "Pune" stops most models with an error. An empty cell does the same. A salary of 50,000 next to an age of 30 makes the salary look far more important than it is.

**Not every model needs everything.** Tree models don't care about scaling. LightGBM and CatBoost accept missing values. So the right preprocessing depends on the model, and "I did it because everybody does" is not a good answer.

**A typical follow-up:** "What happens if you don't handle missing values?" Many scikit-learn models refuse to train and say "Input contains NaN". Models that accept them decide by themselves where such rows go.

| Problem in the data | Fix |
|---|---|
| Empty cells | Imputation |
| Text categories | Encoding |
| Very different ranges | Scaling |
| Extreme values | Capping or a log |
| Repeated rows | Removing duplicates |

### 2093
Why is your problem classification and not regression?
> Look at the thing that you want to predict. Is it a name for a group, or an amount? Between cheap and expensive there is nothing to calculate, so it is classification. Between 52,000 and 53,000 there is a distance, so it is regression. Be careful with groups that are called 1, 2, 3: they look like numbers but are only names.

**In simple words:** "Which box does it belong in?" is classification. "How much is it?" is regression.

**The same topic can be both.** Predicting the exact rent of a flat is regression. Predicting whether the rent is low, medium or high is classification.

**Ordered groups are the interesting case.** With price groups 1 to 4, the group 4 is more than the group 1. So you could treat it as regression and round the result. A good answer for the viva: "I chose classification, because the competition is scored with macro F1, and the groups needn't be equally far apart. With regression I would lose this score as a direct goal."

**What changes with the choice:**

| | Classification | Regression |
|---|---|---|
| Model | `...Classifier` | `...Regressor` |
| Metric | F1, recall, accuracy | RMSE, MAE, R² |
| Split | Stratified | Normal |
| Loss | Log loss | Squared error |

F: Which of your models could also do regression? (Trees, forests, boosting and KNN exist in both versions. Logistic regression doesn't, in spite of its name.)
