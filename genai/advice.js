// Checklist and advice. Edit freely: `text` shows as code; links are [name, chapter key].
window.VIVA_ADVICE = {
  lead: {
    title: 'Be able to defend every choice in your notebook',
    text: 'Knowing your notebook, code and models matters most. Examiners scroll to a line and ask: why this model, why this learning rate, why this loss, and what else could you have used?',
    test: 'For every number and layer in your notebook, finish this sentence: "I used this because…, and the alternative was…"',
  },
  checklist: [
    { title: 'The day before', items: [
      ['Read the report once more', 'Every term in it can become a question.'],
      ['Write your model on paper', 'With channels and sizes. Some examiners ask for exactly this.'],
      ['Write one loss function and one training loop', 'From an empty cell and without documentation. Do it once more in the morning.'],
      ['Keep all three models in one notebook', 'With visible outputs, so that you don\'t have to jump between files.'],
      ['Go through the notebook line by line', 'Know why each value and layer is there.'],
      ['Check your training logs', 'Training loss and validation loss should both be visible.'],
      ['Add comments to your code', 'They help you find your place under pressure.'],
      ['Test the deployed model', 'Only if you have one. Be ready to show it.'],
    ], links: [['Submission evidence', 'c25'], ['Report and notebook', 'c24']] },
    { title: 'Just before you join', items: [
      ['Log in everywhere', 'Kaggle, GitHub, Weights & Biases, and Hugging Face if you deployed.'],
      ['Open the notebook', 'Some examiners ask only from this.'],
      ['Open the report', 'Others work from this instead.'],
      ['Switch off AI in the editor', 'It is forbidden during the viva, also as a suggestion while typing.'],
      ['Set up the second device', 'As in the online exams: laptop and phone.'],
      ['Join early', 'Have everything open before the examiner arrives.'],
    ] },
  ],
  sections: [
    { title: 'What to expect', type: 'table', items: [
      ['The start', 'ID card, GitHub commit dates, W&B runs, often the report. Then the notebook.'],
      ['Level 1', 'From 10 to 45 minutes, and nearly always with code.'],
      ['Level 2', 'From 30 to 60 minutes. Often you explain the report first, and the questions come out of it.'],
      ['Your own models', 'A special model brings many questions. Know the parent architecture.'],
      ['Code', 'A loss function, a small network or a training loop. Sometimes a surprise, such as "aaabb" to "a3b2".'],
      ['Beyond the project', 'LLMs, RAG, deployment and basic machine learning.'],
    ], links: [['Explain your project', 'c24'], ['Live coding: models', 'c28'], ['Dates, mails and rules', 'info']] },
    { title: 'Know these best', type: 'list', items: [
      ['Your report', 'Explain every picture, table and technical word in it.'],
      ['Optimizers', 'Which one you used, why, and how AdamW differs from Adam.'],
      ['The scratch model', 'Layer by layer, with sizes.'],
      ['U-Net and skip connections', 'If your project is about segmentation. Otherwise know your own model as well as this.'],
      ['The loss function', 'The formula, why this one, and what is wrong with the alternative.'],
      ['W&B runs and commits', 'What is on the axes, and which run was best?'],
      ['Class imbalance', 'What you saw and what you did.'],
      ['Activation functions', 'Formulas, drawings, and when to use which.'],
      ['Writing a loss function in code', 'This is the most important coding task.'],
      ['The learning rate scheduler', 'What it does and why, for example cosine annealing.'],
    ], links: [['Optimizers', 'c10'], ['Loss functions', 'c08'], ['U-Net', 'c13'], ['Activation functions', 'c07']] },
    { title: 'When you present', type: 'list', items: [
      ['Tell it as a series of decisions', 'What you saw in the data, what you tried, what went wrong, what you changed. This shows the work is yours.'],
      ['Start from preprocessing', 'Then the scratch model, the pretrained models, and the comparison.'],
      ['Spend the most time on the scratch model', 'You built it, so you are expected to know every layer and shape.'],
      ['End with limits and next steps', 'It shows that you know what the model can\'t do.'],
    ] },
    { title: 'Practise writing these without help', type: 'chips', note: 'Knowing your notebook isn\'t enough here. Type each one from an empty cell.', items: [
      'A training loop', 'A validation loop', 'A loss function', 'A convolution block', 'A simple CNN', 'Run-length encoding', 'Loading and normalising an image', 'A small feed-forward network', 'An LSTM or GRU model', 'Loading a Hugging Face model', 'Tokenising a sentence', 'Cosine similarity', 'MAP@3', 'Softmax and sigmoid', 'Attention scores',
    ], links: [['Python', 'c26'], ['NLP', 'c27'], ['Models', 'c28'], ['Training', 'c29']] },
    { title: 'Theory to be sure of', type: 'chips', items: [
      'Architecture of each model you used', 'BERT and DeBERTa', 'Attention', 'Tokenisation and BPE', 'RNN, LSTM and GRU', 'Loss functions', 'Adam and learning rate', 'Activation functions', 'Evaluation metrics', 'LoRA', 'RAG',
    ], note: 'Learn the formulas for whatever you used. Examiners also go outside the project, so revise the basics of deep learning.', links: [['Attention and transformers', 'c15'], ['Training', 'c09'], ['Losses', 'c08']] },
    { title: 'If this happens', type: 'table', items: [
      ['You forget the exact code', 'Explain what each step does and what goes in and out. You may get a hint.'],
      ['You don\'t understand the question', 'Ask them to rephrase it. They do.'],
      ['"Are you sure?"', 'Give your reason. Some examiners challenge correct answers too.'],
      ['You are interrupted often', 'This is normal here. Answer, then return to where you stopped.'],
      ['The question isn\'t about your project', 'Reason from the basics, aloud. They are looking at how you think.'],
      ['You reach the edge of what you know', 'Say where it is. Most examiners then explain it or change the question.'],
    ] },
    { title: 'It can go either way', type: 'compare', items: [
      ['Notebook or report?', 'The questions can come only from the notebook.', 'They can also come only from the report.', 'Make sure the two match, and know both.'],
      ['Short or detailed answers?', 'Exact terms in one or two sentences are often enough.', 'Sometimes a longer explanation is welcome.', 'Start with the precise term, then explain if they let you.'],
      ['Is the notebook enough?', 'Often it is.', 'Sometimes the questions cover all of deep learning or general programming.', 'Do the notebook first, then the basics.'],
    ] },
    { title: 'Advice to ignore', type: 'avoid', items: [
      ['"Fake your GitHub commits"', 'It is dishonest, and the dates are easy to check. Commit as you work.'],
      ['"Copy the milestone answers from the group"', 'Examiners ask about your own milestones, and you have to explain them.'],
      ['"Look unsure and you will get easier questions"', 'It is a gamble with your marks.'],
      ['"Everyone passes Level 1"', 'Not without being able to write simple code.'],
    ] },
    { title: 'Before you leave the call', type: 'list', items: [
      ['Ask for feedback, and write it down', 'It is your study list for Level 2.'],
    ] },
  ],
};
