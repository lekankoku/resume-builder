import { Experience, Resume, Role } from './Resume';

const sameCompany = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const entryFor = (experiences: Experience[], role: Role): Experience | undefined =>
  experiences.find((exp) => exp.roleId === role.roleId) ?? experiences.find((exp) => !exp.roleId && sameCompany(exp.company, role.company));

export const applyRoles = (resume: Resume, roles: Role[]): Resume => ({
  ...resume,
  experiences: roles.map((role) => {
    const entry = entryFor(resume.experiences, role);
    const translation = entry?.translation;
    const customRole = entry?.customRole;
    return {
      ...role,
      role: customRole?.trim() || translation?.role || role.role,
      location: translation?.location || role.location,
      earlierPositions: role.earlierPositions.map((position, i) => ({ ...position, role: translation?.earlierRoles[i] || position.role })),
      bullets: entry?.bullets ?? [],
      ...(customRole ? { customRole } : {}),
      ...(translation ? { translation } : {}),
    };
  }),
});

export const rolesFrom = (experiences: Experience[], newId: () => string): Role[] =>
  experiences.map(({ bullets, translation, customRole, roleId, ...role }) => ({ ...role, roleId: roleId ?? newId() }));

export const asExperiences = (roles: Role[]): Experience[] => roles.map((role) => ({ ...role, bullets: [] }));

export const seedRoles = (applications: { hasCv: boolean; resume: Resume }[], newId: () => string): Role[] => {
  const newest = applications.filter((application) => application.hasCv).at(-1);
  return newest ? rolesFrom(newest.resume.experiences, newId) : [];
};
