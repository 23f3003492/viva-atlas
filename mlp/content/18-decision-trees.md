# Decision trees | A game of twenty questions. | Models
@lesson
**A decision tree asks simple questions, one after another.**

```text
Is the area above 1500?
├── Yes: Is the condition Poor?
│        ├── Yes → sells fast
│        └── No  → sells slowly
└── No  → sells fast
```

**How does it choose the first question?** It tries many questions and keeps the one that separates the classes best. A group with only one class is **pure**. A 50:50 mix is the most impure.

**Two ways to measure impurity:**

```text
Gini    = 1 - Σ p²
Entropy = - Σ p × log2(p)
```

For a 50:50 group, Gini is 0.5 and entropy is 1. For a pure group, both are 0.

**When does it stop?** If you allow it, only when every group is pure. Then it has memorised the training data. So we limit it, for example with `max_depth=5`.

```python
from sklearn.tree import DecisionTreeClassifier, export_text

tree = DecisionTreeClassifier(max_depth=2, random_state=42)
tree.fit(X_train[["area", "rooms"]], y_train)
print(export_text(tree, feature_names=["area", "rooms"]))
```

**Good:** easy to explain, no scaling, finds curves. **Bad:** a small change in the data can give a very different tree.
@end

## How a tree is built
### 30
What is a decision tree, and how is it trained?
> A decision tree plays "twenty questions". Is the area above 100? Is it in the city? After each question the group becomes smaller and more uniform. In training, the computer looks for the questions itself: it tries all of them and takes the one that sorts best. At the end, in the leaf, stands the answer of the majority.

```drawing
small-tree
```

**In simple words:** the game "20 questions". A good first question, "Is it alive?", removes half of all possibilities. "Is it my neighbour's cat?" is a bad first question.

**How it finds the question:** for each feature, it sorts the values and tries limits between them. For each limit, it calculates how clean the two groups would be. The cleanest one wins.

**Read one path aloud** from your own tree: "If the area is above 1,500 and the city is Goa, then expensive." This is why trees are so easy to explain.

**Its great weakness:** without limits, it asks until every single row sits in its own leaf. Then it has learned the training data by heart.

F: Is it the best possible tree? (Not always. It takes the best split at each step without looking ahead. This is called greedy.)

### 173 169
How is the root split chosen? What makes a node pure?
> At the beginning, all rows are mixed together. The tree tries every possible question, "area above 80?", "above 81?", and looks each time at how well the two halves are sorted. The best question becomes the root. A node is pure when everybody in it belongs to the same class. Then there is nothing left to ask.

```drawing
information-gain
```

**In simple words:** the most useful question comes first.

**With numbers:** a group has 5 yes and 5 no. Split A gives (5, 0) and (0, 5), perfectly clean. Split B gives (3, 2) and (2, 3), hardly better than before. A becomes the root.

**Is the root the most important feature?** Often, but not always. It is the best single first split. Another feature may do more in total by appearing many times further down.

F: What about regression trees? (They choose the split that reduces the squared error the most.)

### 171
What is Gini impurity, and how is it calculated?
> Reach into a bag without looking and guess the colour. If there are only red balls, you are never wrong. If it is half and half, you are wrong half of the time. Gini is this chance of being wrong. The tree looks for questions after which it becomes smaller, that is, bags with one colour.

```drawing
gini-entropy
```

**In simple words:** reach into a bag of sweets and take one, then guess its flavour by reaching in again. Gini is the chance that the guess is wrong. In a bag with only lemon sweets, you are never wrong.

**By hand, for 8 yes and 2 no:** the shares are 0.8 and 0.2. Squared: 0.64 and 0.04. The sum is 0.68, and 1 − 0.68 = 0.32.

**For a split,** calculate Gini for both children and take the average, weighted by their size. The split with the lowest value wins.

**The largest value** depends on the number of classes: 0.5 for two, 0.75 for four.

```python
def gini(counts):
    p = np.array(counts) / sum(counts)
    return round(1 - (p ** 2).sum(), 3)

print(gini([5, 5]), gini([8, 2]), gini([10, 0]))       # 0.5 0.32 0.0
```

### 53
What is entropy?
> Entropy measures surprise. If everyone in a group is the same, nothing surprises you: 0. If two classes are equally frequent, you can't predict anything: 1. Gini measures nearly the same in a simpler way. The trees are usually the same, so it is hardly worth arguing about.

```drawing
gini-entropy
```

**In simple words:** how surprised would you be if you drew one row? In a group with only one class, never. In an equal mix, as much as possible.

**The formula, and a value by hand:**

```text
entropy = - Σ p × log2(p)
for 8 and 2:  -(0.8 × log2 0.8 + 0.2 × log2 0.2) = 0.258 + 0.464 = 0.722
```

**Gini or entropy?** In most projects, the trees are nearly the same. Gini is the default in scikit-learn. If you chose one of them, it is honest to say "I tried both, and there was hardly a difference".

```python
def entropy(counts):
    p = np.array([c for c in counts if c]) / sum(counts)
    return round(float(-(p * np.log2(p)).sum()), 3) + 0

print(entropy([5, 5]), entropy([8, 2]))       # 1.0 0.722
```

### 29
What is information gain? How is it related to entropy?
> A good question brings order. Information gain is exactly this: how disordered was the group before, and how disordered are the two halves afterwards, on average? The difference is what the question has brought. The tree always takes the question with the greatest gain.

```drawing
information-gain
```

**In simple words:** how much clearer did the situation become because of this question?

**Why weighted?** If a split makes one tiny perfect group of 1 row and leaves 99 rows as mixed as before, nearly nothing was gained. The weights take care of that.

**A known weakness:** a column with a different value in each row, such as an ID, gives perfect groups of one. The information gain is the highest possible, and the feature is useless. That is one more reason to drop IDs.

T: A parent with 5 yes and 5 no has entropy 1. A split gives the groups (4 yes, 1 no) and (1 yes, 4 no), each with entropy 0.722. The gain is 1 - 0.722 = 0.278.

### 2154
How does a decision tree work for regression?
> For numbers there is no majority. But the idea stays: sort until similar ones are together. Each leaf then gives the average of its rows. All houses in the same leaf get the same price, and so the prediction looks like a staircase. A regression tree can never predict more than the largest value it has seen.

```drawing
regression-stairs
```

```python
from sklearn.tree import DecisionTreeRegressor

steps = DecisionTreeRegressor(max_depth=2, random_state=42).fit(df[["area"]], df["price"])
print(len(np.unique(steps.predict(df[["area"]]))))       # 4: only four different answers
```

**In simple words:** the shop has only four price labels. Each house gets the label of its shelf.

**Its limit:** it never predicts more than the highest average it has seen. For a rising trend, that is a real problem.

### 2155
How does a tree handle numbers and categories?
> With a number, the tree looks for a border: "at most 80?" It only needs to try the places between two neighbouring values. With a category, some libraries can ask "is it Delhi or Pune?" The trees in scikit-learn can't. They want numbers, so you have to encode first.

**In simple words:** for the age it asks "under 30?" For the city it would like to ask "Goa or Pune?"

**What that means for your encoding:** with ordinal numbers, the tree can only cut the list in two, such as "city at most 1". With one-hot, it can ask for one city at a time. LightGBM and CatBoost can look for good groups themselves.

**The limits it tries** lie in the middle between two neighbouring values. For the ages 20, 30 and 50, it tests 25 and 40.

## Size of the tree
### 167 168 2049
What do depth, leaf size and number of estimators mean?
> Three measures for how much a tree can remember. The depth: how many questions in a row. The leaf size: how small may the final groups be? With one row per leaf, it learns everything by heart. And with forests and boosting there is also the number of trees.
**In simple words:** depth is how many questions you may ask. Leaf size is how many people must at least agree before you believe an answer. The number of estimators is how many experts you ask.

**How they limit each other:** a tree of depth 3 has at most 8 leaves, and a depth of 10 allows 1,024. With 1,000 rows, that would be about one row per leaf, which is pure memorising.

**What examiners do with this:** "Your depth is 8. What happens with 20?" The answer is always about overfitting, and it ends with "I would check it with the validation score".

### 322 609 606
What is max_depth? What happens if you change it?
> With three questions you can describe only roughly, with thirty you can describe every single house. `max_depth` limits the number of questions. Too few, and the tree doesn't see the pattern. Too many, and it learns accidents: "the house with the blue door was expensive". The right number lies in between, and the validation finds it.

```drawing
depth-curve
```

**In simple words:** you may ask three questions, or a hundred. With three, you know the person roughly. With a hundred, you know even what they had for breakfast, and that doesn't help you with the next person.

**What the example shows:** depth 1 is too simple, depth 4 is reasonable, and no limit gives a perfect training score with a worse test score.

**Typical values:** 3 to 10 in boosting, because there the trees should be small. In a random forest they may grow deep, because the average calms them down.

**In LightGBM,** `num_leaves` is more important than `max_depth`.

```python
from sklearn.tree import DecisionTreeClassifier

few = X_train[["area", "rooms"]]
for depth in (1, 4, None):
    t = DecisionTreeClassifier(max_depth=depth, random_state=42).fit(few, y_train)
    print(depth, round(t.score(few, y_train), 2), round(t.score(X_test[["area", "rooms"]], y_test), 2))
```
With no limit, the training score is almost perfect, but the test score isn't.

### 515 514 1040
What are min_samples_split and min_samples_leaf? Does a node with 7 rows split?
> Both prevent the tree from talking about ever smaller groups. The first asks before the split: are there enough rows here at all to divide? The second asks afterwards: would every child be large enough? So with 7 rows, it depends on both numbers, and on whether the split improves anything.
**In simple words:** the first rule says how many people must be in a room before you may put up a wall. The second says how many must be left on each side.

**`min_samples_leaf` is the stronger one.** It forbids tiny groups completely. With `min_samples_split=10` alone, a node with 10 rows may still split into 9 and 1.

**What to say about their effect:** larger values make the tree simpler and smoother, and reduce overfitting. Too large, and it underfits.

**In LightGBM** the same idea is called `min_child_samples`. "What does min_child_samples do?" is a typical question.

| Settings | Node with 7 rows |
|---|---|
| split = 2, leaf = 1 (defaults) | Can split |
| split = 10 | Can't, because 7 is less than 10 |
| split = 5, leaf = 3 | Can, for example into 3 and 4 |
| split = 5, leaf = 4 | Can't, because 4 + 4 is more than 7 |

### 2156
What is pruning?
> A gardener has two ways to keep a tree small. Stop it from growing (pre-pruning, for example with a maximum depth). Or let it grow and then cut off the branches that bring little (post-pruning). The second often finds better trees, because a weak question is sometimes followed by a very good one.

```python
from sklearn.tree import DecisionTreeClassifier

few = X_train[["area", "rooms"]]
for alpha in (0.0, 0.02):
    t = DecisionTreeClassifier(ccp_alpha=alpha, random_state=42).fit(few, y_train)
    print(alpha, t.get_n_leaves(), round(t.score(X_test[["area", "rooms"]], y_test), 2))
```

**In simple words:** a gardener. Either you don't let the bush grow too high, or you let it grow and then cut off the thin branches.

| | Pre-pruning | Post-pruning |
|---|---|---|
| When | While growing | Afterwards |
| Settings | `max_depth`, `min_samples_leaf` | `ccp_alpha` |
| Risk | Stops before a good split | Takes longer |

**What ccp_alpha does:** each leaf costs a small price. A branch may stay only if it improves the purity by more than its leaves cost.

F: Do you prune the trees in a random forest? (Usually not. The average of many trees already reduces the overfitting.)

## Use
### 174 283
What are tree-based algorithms? Where are decision trees used?
> A single tree is easy to understand but unreliable. So people build models from many trees. They can vote independently of each other (forest) or build on each other (boosting). The single tree is still used where a person must be able to follow the decision, for example with a loan.
**In simple words:** one tree is one expert. A random forest is a vote among many experts. Boosting is a team, in which each new member corrects the others.

**Why are they so popular for tables?** No scaling, few assumptions, curves and combinations are found automatically, and numbers and categories can be mixed.

**What they can't do well:** predict beyond what they have seen. If the most expensive house in training costs 500, a tree can never predict 700. A linear model can.

### 166
What is the difference between a tree and a graph?
> A graph is a network, like roads between towns, and you can drive in circles. A tree is a network without circles: from each point to every other, there is exactly one way. A decision tree also has a beginning, the root, and you only ever go away from it.
**In simple words:** a graph is a road network, in which you can drive in circles. A tree is a family tree. From the first ancestor, there is only one way to each person.

**The question belongs to another course,** but it is asked because of the word "tree". One sentence for each is enough.

**In a decision tree,** each path from the root to a leaf is one complete rule, and a row can end in only one leaf.
