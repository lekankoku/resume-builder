import React from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { JobApplication } from '../../domain/application/JobApplication';
import { Profile, Role } from '../../domain/resume/Resume';
import { applyProfile } from '../../domain/resume/resumeOperations';
import { applyRoles } from '../../domain/resume/roles';
import CoverLetterPreview from './CoverLetterPreview';
import ResumePreview from './ResumePreview';

interface Props {
  applications: JobApplication[];
  profile: Profile;
  roles: Role[];
}

const PreviewPage: React.FC<Props> = ({ applications, profile, roles }) => {
  const { id, versionId, doc } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const application = applications.find((a) => a.id === id);
  const version = versionId ? application?.versions.find((v) => v.id === versionId) : undefined;
  if (!application || (versionId && !version) || (doc !== 'resume' && doc !== 'cover-letter')) {
    return <Navigate to="/applications" replace />;
  }

  const source = version ?? application;
  const resume = applyRoles(applyProfile(source.resume, profile), roles);
  const back = () =>
    location.key === 'default'
      ? navigate(`/applications/${application.id}/${versionId ? 'versions' : 'cv'}`)
      : navigate(-1);
  const show = (target: 'resume' | 'cover-letter') => navigate(`../${target}`, { relative: 'path', replace: true });

  return doc === 'resume' ? (
    <ResumePreview
      resume={resume}
      targetCompany={application.company}
      language={application.language ?? 'en'}
      onBackToEditor={back}
      onShowCoverLetter={() => show('cover-letter')}
    />
  ) : (
    <CoverLetterPreview
      resume={resume}
      coverLetter={source.coverLetter}
      targetCompany={application.company}
      language={application.language ?? 'en'}
      onBackToEditor={back}
      onShowResume={() => show('resume')}
    />
  );
};

export default PreviewPage;
