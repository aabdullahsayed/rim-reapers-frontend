// Must match the role names issued by the backend.
export const ROLES = {
  ADMIN: 'Admin',
  DEPARTMENT_HEAD: 'DepartmentHead',
  MEMBER: 'Member',
  SPONSOR: 'Sponsor',
};

// "If authorized" items in the SRS permission matrix.
export const PERMISSIONS = {
  REVIEW_APPLICATIONS: 'applications.review',
  MANAGE_COMPETITIONS: 'competitions.manage',
  MANAGE_CONTENT: 'content.manage',
  MANAGE_WORKSHOPS: 'workshops.manage',
};
