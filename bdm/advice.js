// Checklist and advice. Edit freely: `text` shows as code; links are [name, chapter key].
window.VIVA_ADVICE = {
  lead: {
    title: 'Know why you did each analysis',
    text: 'Understanding your own project and slides matters most. Examiners ask what you did, why you did it, and how it led to your recommendation.',
    test: 'For every chart, answer three questions: what does it show, why did you make it, and what should the business do because of it?',
  },
  checklist: [
    { title: 'Your slides', items: [
      ['Follow the official checklist', 'Match its order and format.'],
      ['Add the IITM logo and slide numbers', 'Small things like these are noticed.'],
      ['Label every chart', 'Title, axes and units, large enough to read on a shared screen.'],
      ['Put all your work in', 'If you did it, it should be on a slide.'],
      ['Keep each slide light', 'Use the same text size throughout, and no crowding.'],
      ['Use real numbers', 'Averages, spreads and percentages are stronger than general statements.'],
    ], links: [['Charts and evidence', 'c11']] },
    { title: 'Just before you join', items: [
      ['Keep your ID card ready', 'You need it to start.'],
      ['Open the presentation', 'Check that every chart is readable.'],
      ['Open the raw data', 'You may have to show it.'],
      ['Open the Excel file or notebook', 'Be ready to show how each chart was made.'],
    ] },
  ],
  sections: [
    { title: 'When you present', type: 'list', items: [
      ['Start with the story', 'How you approached businesses, how you found this one, and what problem it had.'],
      ['Link each analysis to a problem', 'Name the problem first, then show the chart that answers it.'],
      ['Explain, don\'t read', 'Speak as if to a junior who has never seen the project. Reading aloud makes examiners doubt that you did the work.'],
      ['Go into detail', 'Most examiners don\'t interrupt, and a complete explanation leaves fewer questions.'],
    ], links: [['Presentation rehearsal', 'c15']] },
    { title: 'Statistics to be sure of', type: 'chips', items: [
      'Mean', 'Median', 'Standard deviation', 'Variance', 'Outliers', 'Correlation',
    ], note: 'Don\'t stop at the definition. Examiners ask you to point to it in your own chart and say how it affects the result.', links: [['Descriptive statistics', 'c05'], ['Outliers and relationships', 'c06']] },
    { title: 'If this happens', type: 'table', items: [
      ['You used Python', 'Be ready to write some of that code again without looking. It can be asked.'],
      ['You used Excel', 'Be ready to rebuild a chart or a formula.'],
      ['Every answer gets another question', 'Take your time. Some examiners do this with everyone.'],
      ['You get stuck while presenting', 'Pause and have some water. That is fine.'],
      ['You are asked about a recommendation', 'Trace it back to a chart, then to the data.'],
      ['The examiner suggests another analysis', 'Note it down. Suggestions for the business are common and aren\'t criticism.'],
    ], links: [['Excel practicals', 'c12'], ['Python practicals', 'c13']] },
    { title: 'It can go either way', type: 'compare', items: [
      ['Will you have to code?', 'Often there are no technical questions.', 'Sometimes you have to write code from scratch.', 'If you used Python, practise it.'],
      ['How long is it?', 'It can be over in 17 minutes.', 'It can also take 45.', 'Prepare a full presentation and leave time for questions.'],
    ] },
    { title: 'Advice to ignore', type: 'avoid', items: [
      ['"Talk around it if you don\'t know"', 'You can be questioned on everything you mention. Say what you know and stop.'],
      ['"Memorise your slides"', 'It fails at the first "why". Understand them instead.'],
    ] },
  ],
};
