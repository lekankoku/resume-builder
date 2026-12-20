import { useEffect, useState } from 'react';
import { ExperienceRepository } from '../../application/ports/repositories';
import { Role } from '../../domain/resume/Resume';

export const useExperience = (repository: ExperienceRepository) => {
  const [roles, setRoles] = useState<Role[]>(() => repository.load());

  useEffect(() => {
    repository.save(roles);
  }, [repository, roles]);

  return { roles, setRoles };
};
