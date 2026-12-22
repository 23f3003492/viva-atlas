// "Practise viva": what the prompt says about this project, and a small example viva to try it without an AI.
window.VIVA_PRACTICE = {
  work: 'machine learning notebook (tabular data, scikit-learn, usually a Kaggle competition)',
  levels: {
    1: 'Level 1: the student explains the notebook step by step. Ask what each step does and why it is needed. Keep the theory simple.',
    2: 'Level 2: ask "why" after every step. Ask about each hyperparameter that was set, how the models work inside, and what would happen if something was changed.',
  },
  areas: 'the problem and the metric, exploring the data and the plots, missing values, outliers, encoding, scaling, new features, data leakage, the split and cross-validation, each model that was trained and why, hyperparameters and tuning, comparing the results, overfitting, and what could be improved',
  example: { questions: [
    { question: 'You split the data into training and validation. Why is that necessary?', topic: 'overfitting', difficulty: 1,
      points: [
        { idea: 'It must be tested on data that the model has not seen', words: ['unseen', 'not seen', 'never seen', 'new data', 'hidden'], if_missing: 'What is special about the validation rows, compared with the training rows?' },
        { idea: 'Otherwise you do not notice overfitting', words: ['overfit', 'overfitting', 'memorise', 'memorize', 'by heart'], if_missing: 'Suppose you test on the training data and get 100%. What could have gone wrong?' },
      ],
      harder: 'You tried 50 settings and took the best on the validation data. Is this score still honest?', harder_answer: 'Not completely. You chose what fits these rows best, so the score is a little too good. A separate test set or nested cross-validation shows the honest value.',
      answer: 'A model can learn its training data by heart. So you keep some rows aside and test on them. If it is good on both, it has learned the pattern. If it is only good on the training data, it overfits.' },
    { question: 'You filled the missing values with the median. Why not with the mean?', topic: 'missing values', difficulty: 1,
      points: [
        { idea: 'Extreme values pull the mean, but hardly the median', words: ['outlier', 'extreme', 'skewed', 'very large', 'pull'], if_missing: 'One person in the data earns a hundred times more than the others. What happens to the mean and to the median?' },
        { idea: 'The median is learned from the training data only', words: ['training data', 'train only', 'fit on train', 'leakage', 'leak'], if_missing: 'On which rows did you calculate the median, and why does that matter?' },
      ],
      harder: 'When would filling in a value be a bad idea at all?', harder_answer: 'If the gap itself means something, for example "no garage". Then a separate category or an extra column "was missing" is better. If most of a column is missing, dropping it may be best.',
      answer: 'A few extreme values pull the mean to one side, while the median stays with the typical row. The value is calculated on the training data only, so nothing leaks from the validation data.' },
    { question: 'You used a random forest. How does it come to its prediction?', topic: 'random forest', difficulty: 2,
      points: [
        { idea: 'Many decision trees', words: ['many trees', 'decision trees', 'trees', 'several trees'], if_missing: 'What is the forest made of?' },
        { idea: 'Each tree sees different rows and columns', words: ['bootstrap', 'random rows', 'random features', 'different rows', 'different data', 'subset', 'sample'], if_missing: 'If every tree got the same data, all would be equal. What is done about that?' },
        { idea: 'They vote, or the average is taken', words: ['vote', 'voting', 'majority', 'average', 'mean'], if_missing: 'The trees disagree. How do you get one answer?' },
      ],
      harder: 'Why does adding more trees not make a random forest overfit?', harder_answer: 'The trees are averaged. More trees make this average steadier but do not let the model fit the training data more closely. After some point, it only costs time.',
      answer: 'It trains many decision trees. Each gets a random sample of the rows and looks at random columns at every split, so they make different mistakes. In the end they vote, or their results are averaged, and many mistakes cancel out.' },
    { question: 'Your accuracy is 92%, but only 8% of the rows are positive. What do you say to that?', topic: 'accuracy', difficulty: 3,
      points: [
        { idea: 'Always saying "no" would also give 92%', words: ['always', 'majority', 'baseline', 'dummy', 'same score'], if_missing: 'How good would a model be that answers "no" every time?' },
        { idea: 'Another metric is needed, such as recall or F1', words: ['recall', 'f1', 'precision', 'macro', 'pr auc', 'roc'], if_missing: 'Which number would show you whether the positive rows are found?' },
      ],
      harder: 'What could you change so that more of the positive rows are found?', harder_answer: 'Lower the decision threshold, use class weights or a stratified split with resampling on the training data only. More found positives usually mean more false alarms.',
      answer: 'The accuracy says almost nothing here, because a model that always says "no" gets the same 92%. Recall, precision and F1 look at the rare class and show whether it is found.' },
  ] },
};
