const rank = { public: 0, member: 1, admin: 2 };
export const canSee = (role, visibility) => rank[role] >= rank[visibility];
/**
 * Removes everything a role may not see. Member-only modules stay in the syllabus as
 * locked entries (title and lessons, no slides). Admin-only items disappear entirely.
 */
export function filterContent(content, role) {
  if (role === 'admin') return content;
  return {
    ...content,
    sections: content.sections.filter((s) => canSee(role, s.visibility)),
    courses: content.courses.filter((c) => canSee(role, c.visibility)).map((c) => ({
      ...c,
      modules: c.modules.filter((m) => m.visibility !== 'admin').map((m) => canSee(role, m.visibility)
        ? { ...m, slides: m.slides.filter((s) => canSee(role, s.visibility)) }
        : { ...m, slides: [], locked: true }),
    })),
  };
}
