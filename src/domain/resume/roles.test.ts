import { describe, expect, it } from 'vitest';
import { aResume } from '../../testing/resumeFixture';
import { Role } from './Resume';
import { applyRoles, rolesFrom, seedRoles } from './roles';

const uuid = () => crypto.randomUUID();

const aRole = (overrides: Partial<Role> = {}): Role => ({
  roleId: uuid(),
  company: uuid(),
  location: uuid(),
  role: uuid(),
  period: uuid(),
  earlierPositions: [{ role: uuid(), period: uuid() }],
  ...overrides,
});

describe('roles', () => {
  describe('applyRoles', () => {
    it('shows every shared role in its order with the bullets this CV saved for it', () => {
      // Given
      const [first, second] = [aRole(), aRole()];
      const bullets = [uuid()];
      const resume = { ...aResume(), experiences: [{ ...second, bullets, roleId: second.roleId }] };

      // When
      const { experiences } = applyRoles(resume, [first, second]);

      // Then
      expect(experiences).toEqual([
        { ...first, bullets: [] },
        { ...second, bullets },
      ]);
    });

    it('takes the role details from the shared list, not from the CV', () => {
      // Given
      const role = aRole();
      const resume = { ...aResume(), experiences: [{ ...aRole({ roleId: role.roleId }), bullets: [uuid()] }] };

      // When
      const [experience] = applyRoles(resume, [role]).experiences;

      // Then
      expect(experience.role).toBe(role.role);
      expect(experience.period).toBe(role.period);
      expect(experience.company).toBe(role.company);
    });

    it('matches an older CV entry without a role id by company name', () => {
      // Given
      const role = aRole({ company: 'N26' });
      const bullets = [uuid()];
      const resume = { ...aResume(), experiences: [{ ...aResume().experiences[0], company: ' n26 ', bullets }] };

      // When
      const [experience] = applyRoles(resume, [role]).experiences;

      // Then
      expect(experience).toEqual({ ...role, bullets });
    });

    it("keeps this CV's translated title, location and earlier titles", () => {
      // Given
      const role = aRole();
      const translation = { role: uuid(), location: uuid(), earlierRoles: [uuid()] };
      const resume = { ...aResume(), experiences: [{ ...role, bullets: [], translation }] };

      // When
      const [experience] = applyRoles(resume, [role]).experiences;

      // Then
      expect(experience.role).toBe(translation.role);
      expect(experience.location).toBe(translation.location);
      expect(experience.earlierPositions[0]).toEqual({ ...role.earlierPositions[0], role: translation.earlierRoles[0] });
      expect(experience.company).toBe(role.company);
    });

    it("shows this CV's own job title instead of the shared and translated ones", () => {
      // Given
      const role = aRole();
      const customRole = uuid();
      const translation = { role: uuid(), location: uuid(), earlierRoles: [] };
      const resume = { ...aResume(), experiences: [{ ...role, bullets: [], translation, customRole }] };

      // When
      const [experience] = applyRoles(resume, [role]).experiences;

      // Then
      expect(experience.role).toBe(customRole);
      expect(experience.customRole).toBe(customRole);
    });

    it('goes back to the shared job title when the one for this CV is blank', () => {
      // Given
      const role = aRole();
      const resume = { ...aResume(), experiences: [{ ...role, role: uuid(), bullets: [], customRole: ' ' }] };

      // When
      const [experience] = applyRoles(resume, [role]).experiences;

      // Then
      expect(experience.role).toBe(role.role);
    });

    it('gives the same CV when applied twice', () => {
      // Given
      const roles = [aRole(), aRole()];
      const once = applyRoles(aResume(), roles);

      // When
      const twice = applyRoles(once, roles);

      // Then
      expect(twice).toEqual(once);
    });
  });

  describe('rolesFrom', () => {
    it('keeps the role details without bullets and gives new roles an id', () => {
      // Given
      const [experience] = aResume().experiences;
      const id = uuid();

      // When
      const [role] = rolesFrom([experience], () => id);

      // Then
      const { bullets, ...details } = experience;
      expect(role).toEqual({ ...details, roleId: id });
    });
  });

  describe('seedRoles', () => {
    it('starts the shared list from the newest application with a CV', () => {
      // Given
      const older = { hasCv: true, resume: aResume() };
      const newest = { hasCv: true, resume: aResume() };
      const withoutCv = { hasCv: false, resume: aResume() };

      // When
      const roles = seedRoles([older, newest, withoutCv], uuid);

      // Then
      expect(roles.map((role) => role.company)).toEqual(newest.resume.experiences.map((exp) => exp.company));
    });

    it('starts empty when no application has a CV', () => {
      // Given / When / Then
      expect(seedRoles([], uuid)).toEqual([]);
    });
  });
});
