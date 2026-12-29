const sec = (id, title, body, items = [], visibility = 'public') => ({ id, title, body, items, visibility });
export const sections = [
  sec('hero', 'Learn to model buildings that fit together', 'Umbracullam Academy teaches BIM one discipline at a time, using coordinated building models you can open, take apart and question.'),
  sec('disciplines', 'Eight disciplines, taught separately', 'Each trade has its own rules, so each has its own course. You learn where they meet by working in the same building.'),
  sec('method', 'How the training works', 'Every course follows the way a project team works.', [
    ['Real coordination problems', 'You route services through a corridor with real beams, levels and clearances. If it does not fit, you find out why.'],
    ['Standards where they apply', 'Lessons refer to ISO 19650, ASHRAE, NEC, NFPA, TIA and BICSI principles at the point where you need them.'],
    ['Work you can show', 'Each course ends with a model, drawings and a schedule for your portfolio.'],
  ]),
  sec('about', 'About Umbracullam Academy', 'Umbracullam Academy is a BIM training academy for engineers, architects, modellers and coordinators. We teach each building discipline as its own subject and then bring them together, because that is how projects are delivered.'),
  sec('mission', 'Mission and vision', 'Our mission is to give building professionals the modelling and coordination skills that projects need. Our vision is a construction industry where problems are solved in the model before they reach the site.'),
  sec('instructors', 'Instructors', 'Replace these entries with your real team before you publish.', [
    ['[Instructor name]', 'Mechanical and Plumbing lead. [Add years of experience, projects and qualifications.]'],
    ['[Instructor name]', 'Architecture and Structure lead. [Add years of experience, projects and qualifications.]'],
    ['[Instructor name]', 'Electrical, Fire Protection and ELV lead. [Add years of experience, projects and qualifications.]'],
    ['[Instructor name]', 'BIM Management lead. [Add ISO 19650 qualifications and project roles.]'],
  ], 'admin'),
  sec('credentials', 'Certificates and assessment', 'Learners receive an Umbracullam Academy certificate after their final assignment is reviewed. It is an academy certificate, not a vendor or government qualification.', [
    ['Attend', 'Complete the lessons and module checks.'],
    ['Submit', 'Hand in the model, drawings and schedule for the course.'],
    ['Review', 'An instructor marks the work against a published checklist.'],
    ['Certify', 'Pass the review and receive your certificate.'],
  ]),
  sec('accreditation', 'Accreditation status', 'No external accreditation is recorded yet. Add only accreditations you hold, with certificate numbers, then change this section to Public.', [], 'admin'),
  sec('corporate', 'Corporate training', 'We train project teams on the disciplines and software they use. Tell us your team size, tools and current project problems, and we will propose a course plan.', [
    ['Choose the disciplines', 'Combine any of the eight tracks for a mixed team.'],
    ['Use your standards', 'Sessions can follow your BEP, templates and naming rules.'],
    ['Measure the result', 'Each participant submits work that you can review.'],
  ]),
  sec('faq', 'Questions people ask', '', [
    ['Do I need Revit before I start?', 'Beginner courses teach it from the start. Intermediate courses expect basic navigation. Each syllabus lists what you need.'],
    ['Which software version should I use?', 'Use the 2024 version or later. Autodesk offers education access to eligible students and educators.'],
    ['Why is there no combined building services course?', 'Mechanical, electrical, plumbing and fire protection have different codes and different modelling rules. You can enrol in several, and they share one building.'],
    ['Can a company book a private course?', 'Yes. Choose Corporate training in the enrolment form and add your team size.'],
    ['Is the certificate from Autodesk?', 'No. It is an academy certificate based on reviewed project work.'],
  ]),
  sec('contact', 'Contact', 'Replace these details before you publish.', [
    ['Email', 'hello@example.com'], ['Phone', '[Add phone number]'], ['Address', '[Add address]'],
  ]),
];
