// "Dates, mails and rules". Update it each term from the official documents linked inside, and change the date in `note`.
window.VIVA_INFO = {
  lead: {
    title: 'Everything official in one place',
    text: 'The submission windows and rules from the BDM timeline and the grading document.',
    note: 'Checked on 22 December 2026 for the September 2026 term. Dates and rules change every term, so open the official document before you decide anything.',
  },
  sections: [
    {
      title: 'Who to contact',
      type: 'mails',
      items: [
        ['support@study.iitm.ac.in', 'General student support, for matters such as fees, registration or your account.'],
      ],
      note: "The official documents linked below name no separate mail for BDM. Use the contact in your course portal or announcements, and ask in the Sunday live session. For a portal problem, write before 5 pm on the last day, because later messages aren't handled.",
    },
    {
      title: 'Official documents',
      type: 'docs',
      items: [
        ['BDM submission timeline', 'All windows, also for January 2027', 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRKTDPrGO3QCcm-U8hEwHQpJ9nomn5ZrTq-zWeMWhzdxzk9RAhs2a_ZyM1N9ravFvl7f8EVAGt2SYHt/pubhtml'],
        ['Grading document', 'Dates, eligibility and project fees for the whole program', 'https://docs.google.com/document/d/e/2PACX-1vT_FeqnTq0Br4sUaN7OYAmj1B9MwjchyTEed1Bh5FkZvi5NyIMeAvvkuttostVsJBPjZcs3SjjEfiho/pub'],
      ],
    },
    {
      title: 'When you can submit',
      type: 'table',
      items: [
        ['1st to 3rd of the month', 'Final report, for primary and secondary data'],
        ['6th to 8th', 'Mid-term report, only for primary data'],
        ['11th to 13th', 'Proposal, for primary and secondary data'],
        ['September 2026 term', 'October, November and December'],
        ['January 2027 term', 'February, March and April'],
        ['The month after', 'January or May is a buffer. If it is opened, only final reports count.'],
      ],
      note: "Each window closes at 11:59 pm, but submit before 5 pm. Portal problems aren't handled after that, and late reports aren't accepted by mail.",
    },
    {
      title: 'Plan backwards',
      type: 'list',
      items: [
        ['Primary data needs three windows', 'Proposal, mid-term and final. If you start in the first month, you finish in the third at the earliest, without any rejection.'],
        ['Secondary data needs two', 'Proposal and final.'],
        ['The final report must be approved before the viva', 'A report that ignores the rubrics can be rejected, and then the term is lost.'],
        ["Don't leave it for your last term", 'The program advises finishing the projects two terms before the end of the diploma.'],
      ],
    },
    {
      title: 'Marks and grades',
      type: 'table',
      items: [
        ['Total', '100 for everyone. BDM has no bonus for an early submission.'],
        ['Going to the degree level in January 2027', 'All four projects and their vivas had to be finished by December 2026. Project grades are published on or before 15 January.'],
      ],
    },
    {
      title: 'Project fee',
      type: 'table',
      items: [
        ['Amount', '₹2500 for a new registration. Category waivers apply.'],
        ['How long it lasts', "Two terms. If you don't finish in the first, the grade is I and the fee is kept."],
        ['Not finished in the second term', 'The registration ends with a U grade, and the full fee is due again.'],
        ['Failed', 'Usually the full fee again. The viva policy lists the cases with a ₹1000 reattempt fee.'],
      ],
    },
  ],
};
