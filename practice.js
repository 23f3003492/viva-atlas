window.TERM_VIVA = {
  "questions": [
    {
      "id": "t001",
      "category": "Notebook defense",
      "kind": "theory",
      "question": "Explain the classification problem and your overall notebook approach.",
      "answer": "Identify the prediction target, what a row represents, which features are available at prediction time and how errors are measured.",
      "detail": "Show the path from data inspection to a baseline, a validation split, a model comparison and the final prediction. Explain the most important choice using your own evidence.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t002",
      "category": "Notebook defense",
      "kind": "theory",
      "question": "Explain your notebook cell by cell, not line by line.",
      "answer": "For each cell, summarize its inputs, operation, output and what the next step depends on. Start with data loading and finish with evaluation.",
      "detail": "For a cell that fits a transformer, identify exactly which rows it learns from. For a plotting cell, explain one visible pattern and its implication.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t003",
      "category": "Notebook defense",
      "kind": "theory",
      "question": "Which findings in EDA changed the way you preprocessed the data?",
      "answer": "Point to a specific result in your exploratory analysis and trace it to a preprocessing decision. For example, a strongly skewed feature can make median imputation preferable to the mean.",
      "detail": "Check whether missing values have a meaning of their own. Validate the proposed change on training folds before drawing conclusions.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t004",
      "category": "Notebook defense",
      "kind": "theory",
      "question": "Show where you performed EDA, plotted charts, engineered features, built a pipeline and tuned hyperparameters.",
      "answer": "Locate the relevant cells and show one concrete input and output for each stage. Explain where the training split happens and where parameters are learned.",
      "detail": "For a tuning step, identify the estimator, parameter space, scoring rule and validation strategy. If a stage is absent, explain why.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t005",
      "category": "Notebook defense",
      "kind": "theory",
      "question": "What problems or limitations did you face and what would you improve?",
      "answer": "Describe one limitation, the evidence that revealed it, its likely impact and a change you would test. For example, rare classes may have unstable recall estimates.",
      "detail": "Explain how you would evaluate the change. Repeatedly selecting improvements on the same validation set can overfit it, so reserve a final test set if possible.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t006",
      "category": "Notebook defense",
      "kind": "theory",
      "question": "Why train a final model on all labeled records after validation?",
      "answer": "After choosing the hyperparameters and stopping iteration on training/validation splits, retraining on all available labeled rows gives the final model more examples. It then predicts the separate unlabeled competition test rows.",
      "detail": "Lock the model selection procedure before refitting. Keep the final test labels out of fitting and tuning.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t007",
      "category": "Notebook defense",
      "kind": "theory",
      "question": "Did you use an AI assistant and how do you defend your implementation?",
      "answer": "Answer truthfully about what you used. Be able to explain every transformation, model choice and output, and describe how you verified generated suggestions against documentation and the actual notebook.",
      "detail": "Give an example of a suggestion you verified, corrected or rejected, if applicable. Follow the course rules for disclosure.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t008",
      "category": "Notebook defense",
      "kind": "theory",
      "question": "How would you explain one cell pointed to by a proctor?",
      "answer": "State what variables enter the cell, what the operations do, what comes out, why it belongs at this stage, and one mistake or alternative to consider.",
      "detail": "For example, a standardization cell estimates training means and scales. Describe the transformed features and why the same statistics must be used on new data.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t009",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "What is EDA, and what should you demonstrate from your own notebook?",
      "answer": "EDA is structured inspection of data shape, types, missingness, label balance, duplicates, ranges and feature–target relationships before model selection. Show the actual printed output or chart and say the modeling decision it motivated.",
      "detail": "For instance, a plot showing a few very large values motivates checking data quality and comparing robust summaries with the mean.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t010",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "How do you interpret a confusion matrix?",
      "answer": "Each row is an actual class, each column a predicted class. Diagonal values are correct predictions; off-diagonals are errors that reveal which classes are confused.",
      "detail": "With true classes on rows, divide the diagonal entry by its row total to obtain recall for that class. Check the label order and whether the matrix is normalized.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t011",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "What do precision and recall mean?",
      "answer": "Precision is TP/(TP+FP): of predicted positives, how many were correct? Recall is TP/(TP+FN): of actual positives, how many did we catch?",
      "detail": "For multiclass problems these are computed one-vs-rest for each class. Increase recall if missing positive cases is costly; precision if false alarms are costly.",
      "code": "",
      "formula": "\\mathrm{Precision}=\\frac{TP}{TP+FP},\\quad\\mathrm{Recall}=\\frac{TP}{TP+FN}",
      "levels": [
        "1"
      ]
    },
    {
      "id": "t012",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "What is macro F1 and why use it for multiclass classification?",
      "answer": "Compute F1 for each class using 2PR/(P+R), then take the unweighted mean. Each class has equal influence regardless of its size.",
      "detail": "This can reveal weak performance on minority classes. Weighted F1 instead weights each class by its support. State how undefined scores are handled.",
      "code": "",
      "formula": "F_{1,\\mathrm{macro}}=\\frac1K\\sum_{k=1}^{K}\\frac{2P_kR_k}{P_k+R_k}",
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t013",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "How do you choose between accuracy, precision, recall and F1 for imbalanced classes?",
      "answer": "Accuracy is all correct predictions divided by all predictions. It may look high when one class dominates. Precision controls false positives, recall controls false negatives, and macro F1 balances per-class behavior.",
      "detail": "Predicted class totals alone cannot determine precision or recall. You need the corresponding true labels to distinguish correct predictions from errors.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t014",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "Explain a plot and the insight you derived from it.",
      "answer": "Name the axis variables, the data aggregation, and the comparison being made. Then state one observed pattern and whether it prompted feature engineering or a model choice.",
      "detail": "For example, on a histogram of response times, a long right tail suggests comparing the median with the mean. Investigate possible causes separately.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t015",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "When do you prefer Pearson over Spearman correlation?",
      "answer": "Pearson measures linear association between numeric values; Spearman measures monotonic association using ranks. Spearman can capture nonlinear-but-monotonic patterns and is less sensitive to extreme magnitudes.",
      "detail": "Spearman is not a universal measure of all nonlinear dependence: nonmonotonic relationships can give near-zero coefficients.",
      "code": "",
      "formula": "r=\\frac{\\operatorname{Cov}(X,Y)}{\\sigma_X\\sigma_Y},\\qquad\\rho_s=\\operatorname{Corr}(\\operatorname{rank}(X),\\operatorname{rank}(Y))",
      "levels": [
        "1"
      ]
    },
    {
      "id": "t016",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "Why use a stacked bar plot rather than a regular bar plot?",
      "answer": "A stacked bar plot shows how subcategories contribute to each category total. A standard bar plot is easier for comparing individual group heights. Normalize to 100% when relative composition matters more than totals.",
      "detail": "For example, a normalized stacked bar can compare the proportion of each outcome across groups of different sizes.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t017",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "Compare histogram, bar plot and count plot.",
      "answer": "A histogram groups numerical values into bins; a bar plot displays aggregate values for categories; a count plot shows category frequencies directly.",
      "detail": "Histograms approximate a numerical distribution, while count plots count categorical labels. Seaborn `countplot` and `histplot` are not interchangeable.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t018",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "How are box plots interpreted?",
      "answer": "The box spans Q1 to Q3, its middle line is the median, and whiskers typically extend to observations within 1.5×IQR. Values beyond are plotted as potential outliers.",
      "detail": "Outlier points are not automatically errors. The exact whisker convention can be customized.",
      "code": "",
      "formula": "IQR=Q_3-Q_1",
      "levels": [
        "1"
      ]
    },
    {
      "id": "t019",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "How do you show target–feature relationships for numerical and categorical columns?",
      "answer": "For numerical predictors compare distributions/medians by class and use boxplots; for categorical predictors use row-normalized crosstabs or count plots with hue.",
      "detail": "Report both proportions and sample sizes. An apparent difference between groups may depend on a very small number of examples.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t020",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "What can you learn from a correlation matrix?",
      "answer": "It summarizes pairwise linear associations for numeric variables. Strong predictor–predictor correlation may indicate redundancy; predictor–target correlation is limited when the target encodes categories.",
      "detail": "Correlation does not establish causality. Numeric codes for unordered categories impose artificial distances that can make a Pearson coefficient misleading.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t021",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "What is the bias–variance tradeoff?",
      "answer": "Bias is systematic error from overly restrictive assumptions; variance is model sensitivity to variations in training data. Simpler models often have higher bias and lower variance; more flexible models often have lower bias and higher variance.",
      "detail": "Control variance through regularization, fewer tree leaves, feature/row sampling, cross-validation and more representative data.",
      "code": "",
      "formula": "\\mathbb{E}[(y-\\hat f(x))^2]=\\mathrm{Bias}^2+\\mathrm{Variance}+\\sigma^2",
      "levels": [
        "1"
      ]
    },
    {
      "id": "t022",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "What is overfitting and how would you recognize it?",
      "answer": "Overfitting occurs when a model learns patterns specific to the training set and performs poorly on new data. Compare training and validation performance using the same metric.",
      "detail": "Inspect learning curves and variation across splits. A gap can also reflect distribution shift, so check the split before attributing the gap to model complexity.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t023",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "How did you handle missing values and why?",
      "answer": "Identify which columns had missing values and why. Explain the strategy you used for each type and how you fitted it without leaking validation information.",
      "detail": "A training-set median can be useful for a skewed numeric feature. A missingness flag can help if absence itself carries information. Compare against a simple baseline.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t024",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "Compare mean, median and mode imputation.",
      "answer": "Mean fills with the arithmetic average and is sensitive to outliers; median uses the middle value and is robust to skew; mode uses the most frequent value and is common for categorical fields.",
      "detail": "Fit the imputer on training folds only; the same learned statistic is applied to validation and test.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t025",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "Where would you use scaling, and why is it often unnecessary for CatBoost?",
      "answer": "Standardizing numeric features can help gradient-based optimization and make regularization more comparable across features. Tree-based models usually split by feature order and thresholds.",
      "detail": "Show which columns are scaled in your own workflow. Fit the scaler on the training fold only.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t026",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "Compare StandardScaler and MinMaxScaler mathematically.",
      "answer": "StandardScaler transforms x to (x−mean)/standard deviation, producing zero-mean and unit-variance on training data. MinMaxScaler maps x between chosen endpoints using training-set min and max.",
      "detail": "Neither automatically removes outliers; MinMaxScaler is especially sensitive to extreme min/max values.",
      "code": "",
      "formula": "z=\\frac{x-\\mu_{\\mathrm{train}}}{\\sigma_{\\mathrm{train}}},\\qquad x^{\\prime}=\\frac{x-x_{\\min}}{x_{\\max}-x_{\\min}}",
      "levels": [
        "1"
      ]
    },
    {
      "id": "t027",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "What are encoding techniques, and when would you use each?",
      "answer": "One-hot encoding adds separate indicator columns for nominal categories; ordinal encoding maps labels to integers and suits genuinely ordered categories or some tree workflows; target encoding summarizes label statistics but needs leakage-safe cross-fitting.",
      "detail": "Choose according to the meaning and number of categories, how the model treats inputs, and how new categories will be handled.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t028",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "Why might a Random Forest pipeline use OrdinalEncoder, and what is the limitation?",
      "answer": "It gives scikit-learn RandomForest numeric inputs without creating very many one-hot columns. However nominal category IDs acquire arbitrary numeric ordering and splits like code≤2 may group categories artificially.",
      "detail": "An alternative is one-hot encoding for suitable cardinality or a categorical-aware model such as CatBoost.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t029",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "What is feature engineering? Give examples from your project.",
      "answer": "Feature engineering transforms available information into useful predictors. For example, the day of the week can be derived from a timestamp.",
      "detail": "Explain the raw input, transformation and expected benefit of your own feature. Check that its inputs exist at prediction time.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t030",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "How would you turn a text field containing a list of tags into a count feature?",
      "answer": "Split the string on the documented delimiter, trim whitespace, discard blank tokens and count the remaining entries.",
      "detail": "For example, `red, blue, red` has three entries but two distinct tags. Decide which count the task requires, and distinguish a missing list from a known empty list.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t031",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "What is the difference between feature extraction and feature selection?",
      "answer": "Feature extraction creates new representations such as principal components. Feature selection keeps a subset of existing features using filters, wrappers or model-based importance.",
      "detail": "Selecting three original columns preserves their names and meaning. Keeping three principal components instead represents observations along three learned directions.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t032",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "What is a scikit-learn Pipeline, and why use it?",
      "answer": "A Pipeline chains fitted transformations and a final estimator, so training statistics are learned only on the appropriate training fold and reused consistently at inference.",
      "detail": "For example, a pipeline can impute missing values, standardize the resulting columns and fit a classifier. Pass the entire pipeline to cross-validation.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t033",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "What does ColumnTransformer do, and how is it different from Pipeline?",
      "answer": "ColumnTransformer applies different operations to distinct column subsets in parallel (e.g., median impute+scale numerics and one-hot categorical variables). Pipeline runs ordered steps sequentially and typically ends with an estimator.",
      "detail": "A ColumnTransformer can be a preprocessing step inside a Pipeline. Its combined output becomes the input to the next step.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t034",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "What is FunctionTransformer and when should it be used?",
      "answer": "FunctionTransformer wraps a user-defined deterministic function for use inside a scikit-learn pipeline—for example a safe log1p transform or a feature operation that does not learn training statistics.",
      "detail": "A transformer that must estimate statistics from training data needs a proper fit step. A fixed elementwise transformation does not.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t035",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "Why use log1p for a skewed numerical column?",
      "answer": "`np.log1p(x)` computes log(1+x), is defined at zero, and compresses a long positive tail. It can reduce the influence of very large values for some linear models.",
      "detail": "For real-valued results, x must be greater than −1. Check the range before applying the transformation.",
      "code": "",
      "formula": "\\operatorname{log1p}(x)=\\ln(1+x)",
      "levels": [
        "1"
      ]
    },
    {
      "id": "t036",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "What should be checked before preprocessing time-series data?",
      "answer": "Check chronological order, frequency, gaps, duplicates, seasonality, trends, forecast horizon and what information is available at prediction time. Use time-ordered rather than random future-leaking validation.",
      "detail": "Extracting a calendar feature does not by itself make a task forecasting. Choose a split that matches how the model will be used.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t037",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "How do you prevent preprocessing data leakage?",
      "answer": "Split first, fit learned imputers, scalers and encoders on each training fold only, and reuse them on validation rows. Keep dependent observations together when testing generalization to new groups.",
      "detail": "Static features computed row-wise may be generated safely outside a fold if they do not use target or future information; population statistics are more sensitive.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t038",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "Why use GroupShuffleSplit instead of ordinary train_test_split?",
      "answer": "GroupShuffleSplit holds out entire groups. If measurements repeat for the same device, a device-level split tests whether the model generalizes to unseen devices.",
      "detail": "A random row split can put measurements from one device on both sides. With a group split, test_size controls the fraction of groups, so the fraction of rows can differ.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t039",
      "category": "Preprocessing & features",
      "kind": "theory",
      "question": "What is GroupKFold and how does it differ from KFold?",
      "answer": "KFold splits individual rows; GroupKFold splits groups so the same group never appears in both train and validation within a fold.",
      "detail": "Provide a group label for each sample. Use at least as many distinct groups as folds and check class coverage in each split.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t040",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "Why is Logistic Regression called regression even though it classifies?",
      "answer": "It models a linear function of features for the log-odds of an event, then turns that into class probabilities via sigmoid (binary) or softmax (multiclass). The word regression refers to the underlying linear predictor, not a continuous target prediction.",
      "detail": "For a binary problem, the sigmoid maps the linear predictor to a probability. A decision threshold then converts it to a class label.",
      "code": "",
      "formula": "P(y=1\\mid x)=\\sigma(w^Tx+b)=\\frac{1}{1+e^{-(w^Tx+b)}}",
      "levels": [
        "1"
      ]
    },
    {
      "id": "t041",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "What is softmax, and how is it different from sigmoid?",
      "answer": "Sigmoid maps one logit to a probability for a binary class. Softmax turns a vector of class logits into a probability distribution whose entries sum to 1.",
      "detail": "Softmax is useful for mutually exclusive outcomes. Independent sigmoid outputs can model labels that may occur together.",
      "code": "",
      "formula": "P(y=k\\mid x)=\\frac{e^{z_k}}{\\sum_{j=1}^{K}e^{z_j}}",
      "levels": [
        "1"
      ]
    },
    {
      "id": "t042",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "What is Random Forest, and what does bagging mean?",
      "answer": "Random Forest fits many trees, usually on bootstrap samples and with a random subset of features considered at each split. Bagging aggregates results to reduce variance.",
      "detail": "A scikit-learn classification forest averages the trees’ predicted class probabilities and selects the class with the largest mean.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t043",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "Compare bagging and boosting.",
      "answer": "Bagging trains base learners on resampled data largely independently and aggregates predictions, primarily reducing variance. Boosting builds learners sequentially so later learners correct weaknesses of the current ensemble.",
      "detail": "Random Forest is bagging; CatBoost, XGBoost and LightGBM are gradient-boosted tree families. They can all overfit under some settings.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t044",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "Which models train sequentially and which train trees more independently?",
      "answer": "Boosted tree ensembles add trees sequentially because each stage depends on the existing model. Random Forest trees can be trained independently and typically parallelized.",
      "detail": "`n_jobs` controls parallel computation where supported; it is not the number of boosting iterations.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t045",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "What does gradient boosting learn at each iteration?",
      "answer": "At each stage it fits a weak learner to a gradient-related signal from the current loss, then adds a scaled version to the ensemble. Later trees correct systematic remaining errors.",
      "detail": "For multiclass classification, the objective is usually log loss or a similar differentiable surrogate rather than direct optimization of macro F1.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t046",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "What is CatBoost, and when would you choose it?",
      "answer": "CatBoost is a gradient-boosted tree library with native support for categorical features. It can be useful for tabular data with many categories.",
      "detail": "Compare it to a baseline using the same folds and metric. Consider the cost of fitting, inference time and the treatment of unseen categories.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t047",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "Compare XGBoost and LightGBM.",
      "answer": "Both are gradient-boosted tree systems. XGBoost provides regularized tree boosting and several tree-building methods; LightGBM is optimized around histogram-based splits and often grows leaf-wise, which can be faster but needs overfitting controls.",
      "detail": "Choose between them by comparing validation performance, fitting time and memory under a comparable tuning budget.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t048",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "Compare Random Forest and LightGBM.",
      "answer": "Random Forest aggregates independently trained, typically deep bagged trees. LightGBM trains trees sequentially using gradients from the current loss; its main strength is efficient boosting.",
      "detail": "Random Forest usually needs fewer hyperparameters to tune; LightGBM can be very strong on large tabular data but can overfit without leaf and regularization constraints.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t049",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "What is the meaning of tree depth, leaf size and number of estimators?",
      "answer": "Max depth bounds longest root-to-leaf decision paths; min_samples_leaf sets a minimum number of samples per leaf; n_estimators counts trees or ensemble stages depending on the algorithm.",
      "detail": "Deeper/smaller leaves can fit more detail but increase variance; more estimators usually increase compute and may help an RF stabilize, whereas boosting may overfit without stopping.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t050",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "What is early stopping in boosting?",
      "answer": "Fit successive iterations while monitoring a validation metric or loss; stop when there is no sufficiently good improvement for a patience window. It selects a practical number of boosting stages.",
      "detail": "State the monitored metric, direction of improvement and stopping rule. The metric used for stopping can differ from the final reporting metric.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t051",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "What is the distinction between a default model and a tuned model?",
      "answer": "Default uses library preset hyperparameters. Tuned means settings were chosen by an explicit search, ideally with cross-validation on training data and evaluation against a held-out set.",
      "detail": "Explicitly setting a value is different from demonstrating that it outperformed alternatives. Show how the alternatives were evaluated.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t052",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "If your model is already good, should you still tune it?",
      "answer": "Tuning is justified when its expected gain outweighs compute cost and overfitting risk. A strong baseline and a valid held-out metric should come before searching.",
      "detail": "Compare gains with the variation between validation folds. A tiny gain on one split may be too unstable to justify extra complexity.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t053",
      "category": "Tuning & validation",
      "kind": "theory",
      "question": "Compare GridSearchCV and RandomizedSearchCV.",
      "answer": "GridSearchCV enumerates every listed parameter combination; RandomizedSearchCV samples a specified number from distributions or parameter lists. Both use cross-validation to score configurations.",
      "detail": "Grid is deterministic for a fixed grid; randomized search can cover a broader space for a fixed budget. Both require a valid CV strategy to avoid leakage.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t054",
      "category": "Tuning & validation",
      "kind": "theory",
      "question": "How many fits does your GridSearchCV execute?",
      "answer": "Multiply the number of parameter combinations by the number of cross-validation splits, then add one if the best estimator is refitted.",
      "detail": "For example, three depths and two leaf sizes give six combinations. With five folds and refit enabled, that makes 31 fits. Parallel workers change elapsed time, not the fit count.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t055",
      "category": "Tuning & validation",
      "kind": "theory",
      "question": "Why might you tune one model but choose a different model for the final solution?",
      "answer": "Tuning tests how much a candidate can improve. Another model may still perform better under the same evaluation protocol or satisfy a deployment constraint more effectively.",
      "detail": "Compare the same metric on identical splits, account for variability and explain the trade-off. Reserve a final test for the chosen procedure.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t056",
      "category": "Tuning & validation",
      "kind": "theory",
      "question": "What is cross-validation and why use K folds?",
      "answer": "Partition the training data into K folds, train on K−1 folds and validate on the held-out fold repeatedly, then aggregate the scores. This reduces dependence on a single split.",
      "detail": "Use grouped folds for repeated observations from the same entity, or a time-aware split if predictions must generalize to the future.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t057",
      "category": "Tuning & validation",
      "kind": "theory",
      "question": "What is the difference between train, validation and competition test sets?",
      "answer": "Training supplies labeled examples for fitting parameters; validation supplies labeled examples to compare models and tune choices; Kaggle test lacks known labels and is used for final predictions.",
      "detail": "A local holdout usually has labels you can use to calculate metrics. For an unlabeled competition set you can generate predictions but cannot calculate the true score locally.",
      "code": "",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t058",
      "category": "Tuning & validation",
      "kind": "theory",
      "question": "What does `n_jobs` control and what does `n_iter` control?",
      "answer": "`n_jobs` selects how many parallel CPU jobs a search/estimator can run. `n_iter` in RandomizedSearchCV controls how many parameter settings are sampled.",
      "detail": "For example, ten sampled configurations over three folds involve thirty validation fits. Parallelism only changes how these jobs are scheduled.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t059",
      "category": "Tuning & validation",
      "kind": "theory",
      "question": "Explain why early stopping and hyperparameter search are not the same thing.",
      "answer": "Early stopping chooses a training endpoint by monitoring validation performance during one fit. Hyperparameter search tests different configured model settings across multiple fits.",
      "detail": "You can apply early stopping within a hyperparameter search. Keep the stopping data separate from the data used to assess generalization.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t060",
      "category": "Live coding",
      "kind": "coding",
      "question": "Load the project training CSV, show the first five rows, and display its shape.",
      "answer": "Read the CSV with pandas, preview using `head()`, and use `.shape` for (row count, column count).",
      "detail": "Place a practice CSV named `train.csv` in the working directory, or set the path to your own file.",
      "code": "import pandas as pd\npath = \"train.csv\"\ntrain = pd.read_csv(path)\nprint(train.head())\nprint(\"Rows, columns:\", train.shape)",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t061",
      "category": "Live coding",
      "kind": "coding",
      "question": "Load any built-in sklearn dataset, display the first five rows, and split into train and test.",
      "answer": "Choose a classification dataset such as Iris, create a DataFrame, then call `train_test_split(..., stratify=y, random_state=42)`.",
      "detail": "The resulting feature and target shapes should agree, and stratify preserves approximate class proportions.",
      "code": "import pandas as pd\nfrom sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\niris = load_iris(as_frame=True)\nX, y = iris.data, iris.target\nprint(X.head())\nX_train, X_val, y_train, y_val = train_test_split(\n    X, y, test_size=0.2, stratify=y, random_state=42\n)\nprint(\"Train:\", X_train.shape, y_train.shape)\nprint(\"Validation:\", X_val.shape, y_val.shape)",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t062",
      "category": "Live coding",
      "kind": "coding",
      "question": "Load the Iris dataset and show the target names.",
      "answer": "`load_iris()` returns a Bunch with `data`, `target`, `feature_names` and `target_names`; print `target_names`.",
      "detail": "In sklearn Iris the three names are setosa, versicolor and virginica.",
      "code": "from sklearn.datasets import load_iris\niris = load_iris()\nprint(\"Target names:\", iris.target_names)\nprint(\"Labels:\", sorted(set(iris.target)))",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t063",
      "category": "Live coding",
      "kind": "coding",
      "question": "Fit Logistic Regression directly to Iris features and make predictions.",
      "answer": "Load Iris, create a classifier, fit it using `X` and `y`, and call `.predict(X[:5])`.",
      "detail": "Predictions on training rows are a coding demonstration, not an unbiased evaluation. Use a holdout when asked for generalization performance.",
      "code": "from sklearn.datasets import load_iris\nfrom sklearn.linear_model import LogisticRegression\niris = load_iris()\nmodel = LogisticRegression(max_iter=1000)\nmodel.fit(iris.data, iris.target)\nprint(\"First five predictions:\", model.predict(iris.data[:5]))\n# Above is a fit/predict demo, not a held-out evaluation.",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t064",
      "category": "Live coding",
      "kind": "coding",
      "question": "Load the Breast Cancer dataset and fit a RandomForestClassifier.",
      "answer": "Load the binary classification dataset, split with stratification, train the forest, and evaluate on the held-out portion.",
      "detail": "Demonstrate train/predict/score separately. A no-leakage split is preferable to evaluation on training labels.",
      "code": "from sklearn.datasets import load_breast_cancer\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.metrics import classification_report\nX, y = load_breast_cancer(return_X_y=True)\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.2, stratify=y, random_state=42\n)\nmodel = RandomForestClassifier(n_estimators=100, random_state=42)\nmodel.fit(X_train, y_train)\nprint(classification_report(y_test, model.predict(X_test)))",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t065",
      "category": "Live coding",
      "kind": "coding",
      "question": "Load the Wine dataset, remove the alcohol feature, split 80:20 and standardize.",
      "answer": "Use `load_wine(as_frame=True)`; remove `alcohol` by column name; stratify the 80:20 split; fit StandardScaler only on the training predictors.",
      "detail": "Never `fit_transform` the test set independently—the test must use `scaler.transform`.",
      "code": "from sklearn.datasets import load_wine\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\ndata = load_wine(as_frame=True)\nX = data.data.drop(columns=\"alcohol\")\ny = data.target\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.2, stratify=y, random_state=42\n)\nscaler = StandardScaler()\nX_train_scaled = scaler.fit_transform(X_train)\nX_test_scaled = scaler.transform(X_test)\nprint(X_train_scaled.shape, X_test_scaled.shape)",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t066",
      "category": "Live coding",
      "kind": "coding",
      "question": "Create a two-column DataFrame containing name and salary.",
      "answer": "Pass a dictionary of equal-length lists to `pd.DataFrame` and display it.",
      "detail": "Column names are case-sensitive. This is a basic pandas constructor task.",
      "code": "import pandas as pd\ndf = pd.DataFrame({\n    \"name\": [\"Example A\", \"Example B\", \"Example C\"],\n    \"salary\": [35000, 42000, 39000]\n})\nprint(df)",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t067",
      "category": "Live coding",
      "kind": "coding",
      "question": "Create a DataFrame containing marks and grade.",
      "answer": "Use the DataFrame constructor with two equal-length lists (or generate grades from marks explicitly).",
      "detail": "Avoid assuming any official grade thresholds unless the examiner supplies them.",
      "code": "import pandas as pd\ndf = pd.DataFrame({\n    \"marks\": [92, 76, 61],\n    \"grade\": [\"A\", \"B\", \"C\"]  # Illustrative grades, not official thresholds\n})\nprint(df)",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t068",
      "category": "Live coding",
      "kind": "coding",
      "question": "Show all numerical columns of the project training dataset.",
      "answer": "Use `select_dtypes(include=\"number\")` and inspect its column names or a preview.",
      "detail": "Object columns containing numeric-looking strings will not be included until converted.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\n\nnumeric = train.select_dtypes(include=\"number\")\nprint(\"Numerical columns:\", numeric.columns.tolist())\nprint(numeric.head())",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t069",
      "category": "Live coding",
      "kind": "coding",
      "question": "Find missing-value counts or percentages for each training column.",
      "answer": "Use `isna().sum()` for counts and multiply `isna().mean()` by 100 for percentages.",
      "detail": "These are exploratory summaries; do not fit an imputer to all data before a train-validation split.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\ntrain.loc[2, \"length\"] = None\n\nmissing_count = train.isna().sum().sort_values(ascending=False)\nmissing_pct = (train.isna().mean() * 100).sort_values(ascending=False)\nprint(missing_count[missing_count > 0])\nprint(missing_pct[missing_pct > 0].round(2))",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t070",
      "category": "Live coding",
      "kind": "coding",
      "question": "Show the value counts of the project target.",
      "answer": "Use `value_counts()` on the target column and sort by label for a consistent display.",
      "detail": "Use `normalize=True` to compare proportions. Check whether rare classes need special care in splitting or evaluation.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\n\nprint(train[\"target\"].value_counts().sort_index())\nprint(train[\"target\"].value_counts(normalize=True).sort_index())",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t071",
      "category": "Live coding",
      "kind": "coding",
      "question": "Perform SimpleImputer on one selected numerical feature.",
      "answer": "Fit a median imputer on training values and apply the same fitted imputer to validation.",
      "detail": "Use a 2D DataFrame slice because scikit-learn transformers expect a feature matrix.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\ntrain.loc[2, \"length\"] = None\n\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.model_selection import train_test_split\nX_train, X_val = train_test_split(train, test_size=0.2, random_state=42)\nfeature = \"length\"\nimputer = SimpleImputer(strategy=\"median\")\nX_train[[feature]] = imputer.fit_transform(X_train[[feature]])\nX_val[[feature]] = imputer.transform(X_val[[feature]])\nprint(X_train[[feature]].isna().sum())",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t072",
      "category": "Live coding",
      "kind": "coding",
      "question": "Plot histograms of two numerical columns with Matplotlib.",
      "answer": "Select two numeric features and create histograms with labeled axes and reasonable bin counts.",
      "detail": "For a direct comparison, re-use the same columns and dataset in the Seaborn version.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\n\nimport matplotlib.pyplot as plt\ncolumns = [\"length\", \"width\"]\nfig, axes = plt.subplots(1, 2, figsize=(10, 4))\nfor ax, col in zip(axes, columns):\n    ax.hist(train[col].dropna(), bins=30, edgecolor=\"white\")\n    ax.set_title(col)\n    ax.set_xlabel(col)\n    ax.set_ylabel(\"Frequency\")\nplt.tight_layout()\nplt.show()",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t073",
      "category": "Live coding",
      "kind": "coding",
      "question": "Recreate two numerical histograms with Seaborn.",
      "answer": "Use `sns.histplot(data=df,x=column,bins=30)` on one axes per feature. Seaborn builds on Matplotlib and provides a convenient declarative interface.",
      "detail": "`histplot` is for numeric distribution; `countplot` is for categorical frequencies.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\n\nimport matplotlib.pyplot as plt\nimport seaborn as sns\ncolumns = [\"length\", \"width\"]\nfig, axes = plt.subplots(1, 2, figsize=(10, 4))\nfor ax, col in zip(axes, columns):\n    sns.histplot(data=train, x=col, bins=30, ax=ax)\n    ax.set_title(col)\nplt.tight_layout()\nplt.show()",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t074",
      "category": "Live coding",
      "kind": "coding",
      "question": "Plot a categorical column against the target using a bar chart.",
      "answer": "Create a row-normalized crosstab of category versus class, then draw a stacked bar chart. Label that it shows class proportions, not raw counts.",
      "detail": "Each bar represents one category. Its segments sum to one, so compare group sizes separately.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\n\nimport matplotlib.pyplot as plt\nfractions = pd.crosstab(\n    train[\"category\"], train[\"target\"], normalize=\"index\"\n)\nfractions.plot(kind=\"bar\", stacked=True, figsize=(9, 4))\nplt.ylabel(\"Proportion within category\")\nplt.xlabel(\"category\")\nplt.tight_layout()\nplt.show()",
      "formula": null,
      "levels": [
        "2"
      ]
    },
    {
      "id": "t075",
      "category": "Live coding",
      "kind": "coding",
      "question": "Calculate the correlation matrix for numerical features.",
      "answer": "Keep only numerical columns and call `.corr()`. Print a section or plot a heatmap when needed.",
      "detail": "Pearson default correlation measures linear association, not causal relationships.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\n\nnumeric = train.select_dtypes(include=\"number\")\ncorrelations = numeric.corr(method=\"pearson\")\nprint(correlations.round(2).iloc[:8, :8])",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t076",
      "category": "Live coding",
      "kind": "coding",
      "question": "Add a new feature column in which every value is one.",
      "answer": "Copy the DataFrame and assign `df[\"constant_feature\"] = 1`.",
      "detail": "The operation demonstrates pandas column assignment; a constant feature has no predictive variance.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\n\nworking = train.copy()\nworking[\"constant_feature\"] = 1\nprint(working[[\"constant_feature\"]].head())\nprint(\"Unique values:\", working[\"constant_feature\"].nunique())",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t077",
      "category": "Live coding",
      "kind": "coding",
      "question": "Display the first 10 training rows, dimensions and categorical columns.",
      "answer": "Call `head(10)`, use `.shape`, and `select_dtypes(include=\"object\")` for categorical columns.",
      "detail": "Some pandas categorical dtypes are not objects; add `\"category\"` if your data includes them.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\n\nprint(train.head(10))\nprint(\"Rows, columns:\", train.shape)\ncategoricals = train.select_dtypes(include=[\"object\", \"category\"])\nprint(\"Categorical columns:\", categoricals.columns.tolist())",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t078",
      "category": "Live coding",
      "kind": "coding",
      "question": "Load California housing, plot a target histogram and fit a regression model.",
      "answer": "California housing is a regression problem: plot a histogram of the continuous target, fit LinearRegression on a split, and report R²/MAE—not F1.",
      "detail": "F1 requires discrete class labels. Use a regression metric for a continuous target. Fetching this dataset may require internet access on the first run.",
      "code": "import matplotlib.pyplot as plt\nfrom sklearn.datasets import fetch_california_housing\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.metrics import r2_score, mean_absolute_error\ndata = fetch_california_housing(as_frame=True)\nX, y = data.data, data.target\nplt.hist(y, bins=30)\nplt.title(\"California housing target distribution\")\nplt.show()\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.2, random_state=42\n)\nmodel = LinearRegression().fit(X_train, y_train)\npred = model.predict(X_test)\nprint(\"R2:\", r2_score(y_test, pred))\nprint(\"MAE:\", mean_absolute_error(y_test, pred))\n# F1 is a classification metric; do not use it for continuous targets.",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t079",
      "category": "Live coding",
      "kind": "coding",
      "question": "Extract and display a count feature from a column of comma-separated tags.",
      "answer": "Split each value on commas and count nonempty tokens. Compare the original values with the new feature.",
      "detail": "This example counts repeats and treats a missing field as an empty list. Check that the assumption is appropriate before using it.",
      "code": "import pandas as pd\ndf = pd.DataFrame({\"tags\": [\"red, blue\", \"red, ,red\", None]})\ndf[\"tag_count\"] = df[\"tags\"].fillna(\"\").str.split(\",\").apply(\n    lambda tags: sum(bool(tag.strip()) for tag in tags)\n)\nprint(df)",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t080",
      "category": "Live coding",
      "kind": "coding",
      "question": "Build a group-aware train/validation split using a group identifier.",
      "answer": "Pass one group ID per row to GroupShuffleSplit. Use the returned positions to select training and validation rows.",
      "detail": "Check that the group sets are disjoint. The number of rows in each partition depends on group sizes.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\n\nfrom sklearn.model_selection import GroupShuffleSplit\nX = train[[\"length\", \"width\"]]\ny = train[\"target\"]\ngroups = train[\"group_id\"]\nsplitter = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=42)\na, b = next(splitter.split(X, y, groups))\nassert set(groups.iloc[a]).isdisjoint(groups.iloc[b])\nX_train, X_val = X.iloc[a], X.iloc[b]\ny_train, y_val = y.iloc[a], y.iloc[b]\nprint(X_train.shape, X_val.shape)",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t081",
      "category": "Live coding",
      "kind": "coding",
      "question": "Compute macro F1 and a confusion matrix from predictions.",
      "answer": "Use sklearn `f1_score(...,average=\"macro\")` and `confusion_matrix` with explicit class-label order.",
      "detail": "Inspect the per-class errors too. A single score does not identify which classes were confused.",
      "code": "from sklearn.metrics import f1_score, confusion_matrix\ny_val = [0, 0, 1, 1, 2, 2]\nval_pred = [0, 1, 1, 1, 2, 0]\nprint(\"Macro F1:\", f1_score(y_val, val_pred, average=\"macro\"))\nprint(confusion_matrix(y_val, val_pred, labels=[0, 1, 2]))",
      "formula": null,
      "levels": [
        "1",
        "2"
      ]
    },
    {
      "id": "t082",
      "category": "Live coding",
      "kind": "coding",
      "question": "Demonstrate a simple GridSearchCV with grouped folds.",
      "answer": "Tune Random Forest depth and leaf size using GroupKFold and pass group labels to `.fit()`.",
      "detail": "Each validation fold must contain groups absent from its training fold. Use at least as many distinct groups as folds.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\n\nfrom sklearn.model_selection import GridSearchCV, GroupKFold\nfrom sklearn.ensemble import RandomForestClassifier\nsearch = GridSearchCV(\n    RandomForestClassifier(random_state=42),\n    {\"max_depth\": [2, 4], \"min_samples_leaf\": [1, 2]},\n    scoring=\"f1_macro\", cv=GroupKFold(n_splits=3)\n)\nsearch.fit(train[[\"length\", \"width\"]], train[\"target\"], groups=train[\"group_id\"])\nprint(search.best_params_, search.best_score_)",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t083",
      "category": "Models & ensembles",
      "kind": "theory",
      "question": "What is LightGBM’s default boosting type?",
      "answer": "The default `boosting_type` in LightGBM is `gbdt`, gradient-boosted decision trees. Other supported options include `dart` and `rf` in LightGBM’s boosting settings.",
      "detail": "Check the version and the fitted estimator’s parameters before describing a particular model.",
      "code": "",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t084",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "What does clipping or capping mean in preprocessing?",
      "answer": "Clipping replaces values below a lower bound with that bound and above an upper bound with that bound. It limits extreme values without removing observations.",
      "detail": "Fixed quantile bounds must be estimated from the training set, then reused on validation and test; otherwise the preprocessing leaks information.",
      "code": "",
      "formula": "x_{\\mathrm{clip}}=\\min(\\max(x,L),U)",
      "levels": [
        "1"
      ]
    },
    {
      "id": "t085",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "What is the formula for R² and when do you use it?",
      "answer": "R² is 1−(sum of squared residuals)/(sum of squared deviations from the target mean). It measures fit for a continuous regression target, not class-label accuracy.",
      "detail": "On a nonconstant held-out target, R² can be negative when the model does worse than a constant prediction equal to the held-out mean.",
      "code": "",
      "formula": "R^2=1-\\frac{\\sum_i(y_i-\\hat y_i)^2}{\\sum_i(y_i-\\bar y)^2}",
      "levels": [
        "1"
      ]
    },
    {
      "id": "t086",
      "category": "EDA & statistics",
      "kind": "theory",
      "question": "In a COVID detection task, is recall or precision more important when missed cases are dangerous?",
      "answer": "Prefer high recall (sensitivity) for the positive COVID class when false negatives are particularly harmful. Recall is TP/(TP+FN), so fewer infected patients are missed.",
      "detail": "The choice still depends on costs, prevalence and follow-up tests; an operating threshold may be chosen to balance recall and precision.",
      "code": "",
      "formula": "\\mathrm{Recall}=\\frac{TP}{TP+FN}",
      "levels": [
        "1"
      ]
    },
    {
      "id": "t087",
      "category": "Live coding",
      "kind": "coding",
      "question": "Load Iris, fit an SVC, show a confusion matrix and calculate its trace.",
      "answer": "Use `SVC().fit(X,y)` then predict; compute the confusion matrix and sum its diagonal with `np.trace()`.",
      "detail": "A matrix computed on training rows demonstrates the calculation. Use held-out predictions to assess generalization.",
      "code": "import numpy as np\nfrom sklearn.datasets import load_iris\nfrom sklearn.svm import SVC\nfrom sklearn.metrics import confusion_matrix\nX, y = load_iris(return_X_y=True)\nmodel = SVC(kernel=\"rbf\").fit(X, y)\npred = model.predict(X)  # Training-set demo, not generalization evaluation\nmatrix = confusion_matrix(y, pred)\nprint(matrix)\nprint(\"Trace:\", np.trace(matrix))",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t088",
      "category": "Live coding",
      "kind": "coding",
      "question": "Clip a feature using training quantile limits.",
      "answer": "Compute lower and upper quantiles only on the training fold, then call `.clip(lower, upper)` consistently on training and validation.",
      "detail": "Winsorizing changes the numerical values of extremes; it should be justified by context and compared on held-out performance.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\n\nfrom sklearn.model_selection import train_test_split\ntrain_part, validation_part = train_test_split(train, test_size=0.2, random_state=42)\nfeature = \"length\"\nlow = train_part[feature].quantile(0.01)\nhigh = train_part[feature].quantile(0.99)\ntrain_part = train_part.copy()\nvalidation_part = validation_part.copy()\ntrain_part[feature] = train_part[feature].clip(low, high)\nvalidation_part[feature] = validation_part[feature].clip(low, high)",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t089",
      "category": "Live coding",
      "kind": "coding",
      "question": "Load the Diabetes dataset, plot its target histogram and fit LinearRegression.",
      "answer": "Load the built-in Diabetes regression dataset. Plot its continuous target, fit LinearRegression and compute predictions and R².",
      "detail": "Use a holdout to evaluate predictions on observations that did not contribute to the fitted coefficients.",
      "code": "import matplotlib.pyplot as plt\nfrom sklearn.datasets import load_diabetes\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.metrics import r2_score\nX, y = load_diabetes(return_X_y=True)\nplt.hist(y, bins=25)\nplt.xlabel(\"Target\")\nplt.ylabel(\"Frequency\")\nplt.show()\nX_train, X_val, y_train, y_val = train_test_split(\n    X, y, test_size=0.2, random_state=42\n)\nmodel = LinearRegression().fit(X_train, y_train)\npred = model.predict(X_val)\nprint(\"Validation R2:\", r2_score(y_val, pred))",
      "formula": null,
      "levels": [
        "1"
      ]
    },
    {
      "id": "t090",
      "category": "Live coding",
      "kind": "coding",
      "question": "Show numeric columns, categorical columns and their missing counts.",
      "answer": "Use `select_dtypes` to split feature types, then `isna().sum()` to count null values per category.",
      "detail": "Include category dtypes as well as object columns. Count nulls by column to locate the features that need attention.",
      "code": "import pandas as pd\ntrain = pd.DataFrame({\n    \"length\": [3, 6, 2, 9, 4, 7, 3, 8, 5, 9],\n    \"width\": [1, 3, 2, 4, 2, 3, 1, 5, 2, 4],\n    \"category\": [\"A\", \"B\"] * 5,\n    \"target\": [0, 1] * 5,\n    \"group_id\": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],\n})\ntrain.loc[2, \"length\"] = None\n\nnumerical = train.select_dtypes(include=\"number\")\ncategorical = train.select_dtypes(include=[\"object\", \"category\"])\nprint(\"Numerical columns:\", numerical.columns.tolist())\nprint(\"Categorical columns:\", categorical.columns.tolist())\nprint(\"Missing counts:\")\nprint(train.isna().sum().sort_values(ascending=False))",
      "formula": null,
      "levels": [
        "1"
      ]
    }
  ]
};
