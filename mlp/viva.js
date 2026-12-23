// "Practise viva": what the prompt says about this project, and a small example viva to try it without an AI.
window.VIVA_PRACTICE = {
  work: 'machine learning notebook (tabular data, scikit-learn, usually a Kaggle competition)',
  levels: {
    1: 'Level 1: the student explains the notebook step by step. Ask what each step does and why it is needed. Keep the theory simple.',
    2: 'Level 2: ask "why" after every step. Ask about each hyperparameter that was set, how the models work inside, and what would happen if something was changed.',
  },
  areas: 'the problem and the metric, exploring the data and the plots, missing values, outliers, encoding, scaling, new features, data leakage, the split and cross-validation, each model that was trained and why, hyperparameters and tuning, comparing the results, overfitting, and what could be improved',
  topics: {
    'Exploring the data': 'rows and columns, types, distributions, correlation, the target, and what each plot shows',
    'Cleaning and outliers': 'missing values, duplicates, wrong values, outliers, and how each was handled',
    'Feature engineering': 'new columns, dates and text, encoding, scaling, choosing features, and why they help the model',
    'Splitting and leakage': 'train, validation and test data, stratified splits, cross-validation, pipelines and data leakage',
    'Model building': 'each model that was trained, how it works inside, why it was chosen, and what its parameters do',
    'Hyperparameter tuning': 'which settings were tuned, grid and random search, early stopping, and how the best ones were found',
    'Metrics and results': 'the metric and why it fits, the confusion matrix, comparing the models, and what the scores mean',
    'Overfitting': 'the gap between training and validation, bias and variance, regularization, and what was done against it',
  },
  weak: 'data leakage, for example fitting a scaler, an encoder or an imputer before the split; a metric that does not fit the task; no baseline; one split instead of cross-validation; settings that were never tuned or explained; a large gap between training and validation; models compared on different data; choices without a reason; plots without a conclusion; no random_state; and unused or repeated code',
  improve: { good: ['The steps are in a clear order, from the data to the result', 'Every plot has a title and a sentence about what it shows'], review: [
    { problem: 'The median is calculated before the split', serious: 'high', where: 'The cell "Fill missing values", above train_test_split', why: 'The validation rows help to calculate the median. This is a small data leakage, so the score looks slightly better than it is.', fix: 'Split first. Put the imputer into a Pipeline, so that it learns from the training rows only.', code: 'model = make_pipeline(\n    SimpleImputer(strategy="median"),\n    RandomForestClassifier(random_state=42),\n)\nmodel.fit(X_train, y_train)', ask: 'Which rows did you use for the median?', say: 'All of them, and that is a small leakage. The right way is to learn the median from the training rows, for example in a Pipeline.' },
    { problem: 'Accuracy is the only metric, although 92% of the rows are negative', serious: 'high', where: 'The section "Results"', why: 'A model that always says "no" would also reach 92%. Nobody can see if the rare class is found.', fix: 'Add recall, precision and macro F1, and compare them with a DummyClassifier.', code: 'print(classification_report(y_valid, model.predict(X_valid)))', ask: 'How good is a model that always says "no"?', say: 'It also gets 92%, so accuracy says little here. Recall and macro F1 show if the rare class is found.' },
    { problem: 'The text says 5 folds, but the code uses 3', serious: 'medium', where: 'The text above cross_val_score(cv=3)', why: 'Contradictions make an examiner doubt the rest, too.', fix: 'Decide on one number and use it in the text and in the code.', code: '', ask: 'You write 5 folds. Where do I see them?', say: 'The code uses 3. The text was not updated, and I would correct it.' },
    { problem: 'The random forest uses 500 trees without a reason', serious: 'low', where: 'RandomForestClassifier(n_estimators=500)', why: 'You will be asked why, and "I tried it" is a weak answer.', fix: 'Show the validation score for 100, 200 and 500 trees, and write one sentence about it.', code: '', ask: 'Why 500 trees and not 100?', say: 'More trees make the average steadier. After some point the score hardly changes, and it only costs time.' },
  ] },
  example: { questions: [
    { question: 'You split the data into training and validation. Why is that necessary?', topic: 'overfitting', difficulty: 'easy',
      points: [
        { idea: 'It must be tested on data that the model has not seen', words: ['unseen', 'not seen', 'never seen', 'new data', 'hidden'], if_missing: 'What is special about the validation rows, compared with the training rows?' },
        { idea: 'Otherwise you do not notice overfitting', words: ['overfit', 'overfitting', 'memorise', 'memorize', 'by heart'], if_missing: 'Suppose you test on the training data and get 100%. What could have gone wrong?' },
      ],
      harder: 'You tried 50 settings and took the best on the validation data. Is this score still honest?', harder_answer: 'Not completely. You chose what fits these rows best, so the score is a little too good. A separate test set or nested cross-validation shows the honest value.',
      answer: 'A model can learn its training data by heart. So you keep some rows aside and test on them. If it is good on both, it has learned the pattern. If it is only good on the training data, it overfits.' },
    { question: 'You filled the missing values with the median. Why not with the mean?', topic: 'missing values', difficulty: 'easy',
      points: [
        { idea: 'Extreme values pull the mean, but hardly the median', words: ['outlier', 'extreme', 'skewed', 'very large', 'pull'], if_missing: 'One person in the data earns a hundred times more than the others. What happens to the mean and to the median?' },
        { idea: 'The median is learned from the training data only', words: ['training data', 'train only', 'fit on train', 'leakage', 'leak'], if_missing: 'On which rows did you calculate the median, and why does that matter?' },
      ],
      harder: 'When would filling in a value be a bad idea at all?', harder_answer: 'If the gap itself means something, for example "no garage". Then a separate category or an extra column "was missing" is better. If most of a column is missing, dropping it may be best.',
      answer: 'A few extreme values pull the mean to one side, while the median stays with the typical row. The value is calculated on the training data only, so nothing leaks from the validation data.' },
    { question: 'You used a random forest. How does it come to its prediction?', topic: 'random forest', difficulty: 'medium',
      points: [
        { idea: 'Many decision trees', words: ['many trees', 'decision trees', 'trees', 'several trees'], if_missing: 'What is the forest made of?' },
        { idea: 'Each tree sees different rows and columns', words: ['bootstrap', 'random rows', 'random features', 'different rows', 'different data', 'subset', 'sample'], if_missing: 'If every tree got the same data, all would be equal. What is done about that?' },
        { idea: 'They vote, or the average is taken', words: ['vote', 'voting', 'majority', 'average', 'mean'], if_missing: 'The trees disagree. How do you get one answer?' },
      ],
      harder: 'Why does adding more trees not make a random forest overfit?', harder_answer: 'The trees are averaged. More trees make this average steadier but do not let the model fit the training data more closely. After some point, it only costs time.',
      answer: 'It trains many decision trees. Each gets a random sample of the rows and looks at random columns at every split, so they make different mistakes. In the end they vote, or their results are averaged, and many mistakes cancel out.' },
    { question: 'Your accuracy is 92%, but only 8% of the rows are positive. What do you say to that?', topic: 'accuracy', difficulty: 'hard',
      points: [
        { idea: 'Always saying "no" would also give 92%', words: ['always', 'majority', 'baseline', 'dummy', 'same score'], if_missing: 'How good would a model be that answers "no" every time?' },
        { idea: 'Another metric is needed, such as recall or F1', words: ['recall', 'f1', 'precision', 'macro', 'pr auc', 'roc'], if_missing: 'Which number would show you whether the positive rows are found?' },
      ],
      harder: 'What could you change so that more of the positive rows are found?', harder_answer: 'Lower the decision threshold, use class weights or a stratified split with resampling on the training data only. More found positives usually mean more false alarms.',
      answer: 'The accuracy says almost nothing here, because a model that always says "no" gets the same 92%. Recall, precision and F1 look at the rare class and show whether it is found.' },
    { question: 'You calculated the median above the split. Why is that a problem?', topic: 'data leakage', difficulty: 'medium',
      points: [
        { idea: 'The validation rows influence the median', words: ['leakage', 'leak', 'validation data', 'validation rows', 'test data', 'all rows', 'whole data', 'sees the validation', 'peek'], if_missing: 'Which rows were used to calculate this median?', if_missing_words: ['all', 'every row', 'whole', 'validation', 'both'] },
        { idea: 'The score looks better than it really is', words: ['too good', 'better than', 'optimistic', 'not honest', 'too high', 'fake', 'wrong score', 'unfair'], if_missing: 'What does this do to your validation score?', if_missing_words: ['higher', 'better', 'too good', 'increases', 'optimistic'] },
      ],
      harder: 'How would you write it so that this can\'t happen, also in cross-validation?', harder_answer: 'With a Pipeline of SimpleImputer and the model. In each fold, the imputer then learns the median from the training part only.',
      answer: 'The median was calculated from all rows, so the validation data already helped to prepare the training. This is data leakage, and the score is a little too good. The right order is to split first and then to learn the median from the training rows, best in a Pipeline.' },
  ] },
};
