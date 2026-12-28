// Shared by the Report dialog and POST /api/reports. Child safety first:
// the admin Reports tab sorts those to the top.
export const REPORT_REASONS = [
  { id: 'child_safety', label: 'A child may be at risk' },
  { id: 'harassment', label: 'Bullying, threats or harassment' },
  { id: 'inappropriate', label: 'Sexual, violent or hateful' },
  { id: 'personal_info', label: 'Shares someone\u2019s personal details' },
  { id: 'spam', label: 'Spam, scam or advertising' },
  { id: 'other', label: 'Something else' },
];

export const REPORT_TARGETS = ['comment', 'variant', 'chat', 'user'];
