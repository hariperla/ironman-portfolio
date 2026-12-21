// 2026 highlights, shown only on the NACRE-12 page (src/data.js feeds both pages).
// Tool names and these numbers are cleared by Hari. Keep out: event tag names,
// people, partners, and fleet, crash or demo figures.

export const recent = {
  year: '2026',
  company: 'Rivian',
  title: ['AI takes', 'the first pass.'],
  summary:
    'This year I put vision and language models to work on autonomy triage: sorting tickets, labeling events and sending people only the cases that need judgment.',
  numbers: [
    { value: '98%', label: 'Accuracy on auto-filed tickets', note: 'December dry run of LDM ticket triage, which filed 74% on its own.' },
    { value: '4.4 days', label: 'Median time from event to decision', note: 'Down from 33.9 days. Team result, November snapshot.' },
    { value: '1.5 s', label: 'Wait to load a reviewer’s picks', note: 'In LAVA, down from 25–30 seconds.' },
    { value: '50%+', label: 'Drop in active bug-scan tickets', note: 'Team result, after rescanning everything older than four weeks.' },
  ],
  work: [
    {
      when: 'May – Dec',
      name: 'VLM and LLM triage for AEB',
      text: 'Wrote the design and helped take it from proof of concept to production. The models read drive-data summaries and images from automatic emergency braking events, then write the label to Polaris. Only predictions with at least 90% confidence are tagged automatically.',
    },
    {
      when: 'Oct – Dec',
      name: 'LAVA and LDM ticket triage',
      text: 'Moved LDM ticket classification into scheduled LAVA runs that draw on past tickets and send uncertain cases to a person.',
    },
    {
      when: 'Nov – Dec',
      name: 'LAVA rulings for critical drive events',
      text: 'Created the review checklist, a shared format for decisions and automatic import of finished reviews, then made LAVA much faster to use.',
    },
    {
      when: 'Aug – Dec',
      name: 'Bug-scanner tickets, automated and audited',
      text: 'Built the path from bug scan to SYSINT ticket, with routing, duplicate detection and false-positive labels. Then audited earlier tickets against the current code.',
    },
    {
      when: 'All year',
      name: 'Coredump triage and weekly report',
      text: 'Sent a weekly report to about 60 autonomy engineers. Added stack traces to the dashboard and fixed a version mismatch in the data behind it.',
    },
    {
      when: 'Oct – Dec',
      name: 'Triage quality and Tagging Audit dashboards',
      text: 'Built the audit, review-queue and accuracy views for the triage team, and coached the team on repeat mistakes.',
    },
  ],
}
