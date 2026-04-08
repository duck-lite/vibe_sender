import type { MailTemplate } from '../types/template';

const now = Date.now();

export const INITIAL_TEMPLATES: MailTemplate[] = [
  {
    id: 'template-first-outreach',
    name: 'First Outreach',
    description: 'A concise first-contact email for a professor you have not contacted before.',
    subject: 'Prospective student interested in {{research_area}} for {{application_season}}',
    body:
      'Dear {{prof_name}},\n\n' +
      'My name is [Your Name], and I am currently a computer science student preparing applications for {{application_season}}. ' +
      'I have been following your group at {{school}}, especially your work in {{research_area}}.\n\n' +
      'My recent work focuses on [brief summary of your project or background], which I believe aligns well with your lab. ' +
      'If appropriate, I would be grateful for the chance to introduce myself and learn whether you are considering new students for the coming cycle.\n\n' +
      'I have attached my CV and a brief summary of my recent projects for reference. Thank you for your time.\n\n' +
      'Best regards,\n[Your Name]',
    variables: ['prof_name', 'school', 'research_area', 'application_season'],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'template-follow-up',
    name: 'Follow-Up',
    description: 'A short and polite follow-up after an initial outreach.',
    subject: 'Following up on my previous email regarding {{research_area}}',
    body:
      'Dear {{prof_name}},\n\n' +
      'I hope you are doing well. I am following up on my previous message about my interest in your work at {{school}} in {{research_area}}.\n\n' +
      'I understand that you may be very busy, so I wanted to briefly reiterate my interest and share that I would still be grateful for any guidance on whether you are considering students for {{application_season}}.\n\n' +
      'Thank you again for your time.\n\n' +
      'Best regards,\n[Your Name]',
    variables: ['prof_name', 'school', 'research_area', 'application_season'],
    createdAt: now,
    updatedAt: now,
  },
];
