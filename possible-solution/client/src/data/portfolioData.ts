import {
  CertificateItem,
  ContactLinkItem,
  PORTFOLIO_CONFIG,
  PortfolioProfile,
  ProjectPortalItem,
  SkillChamberGroup,
} from '../portfolioConfig';

export type {
  CertificateItem,
  ContactLinkItem,
  PortfolioProfile,
  ProjectPortalItem,
  SkillChamberGroup,
};

export const DEFAULT_PORTFOLIO_DATA: PortfolioProfile = PORTFOLIO_CONFIG;

const STORAGE_KEY = 'heba_elalfy_portfolio_v2';

export function loadPortfolioData(): PortfolioProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioProfile>;

    const fallbackProject = DEFAULT_PORTFOLIO_DATA.projects[0];
    const mergedProjects = Array.isArray(parsed.projects)
      ? parsed.projects.map((proj, idx) => ({
          ...(DEFAULT_PORTFOLIO_DATA.projects[idx] ?? fallbackProject),
          ...proj,
          imageUrl: proj.imageUrl ?? '',
          technologies: Array.isArray(proj.technologies) ? proj.technologies : [],
        }))
      : DEFAULT_PORTFOLIO_DATA.projects;

    const fallbackCert = DEFAULT_PORTFOLIO_DATA.certificates[0];
    const mergedCertificates = Array.isArray(parsed.certificates)
      ? parsed.certificates.map((cert, idx) => ({
          ...(DEFAULT_PORTFOLIO_DATA.certificates[idx] ?? fallbackCert),
          ...cert,
          imageUrl: cert.imageUrl ?? '',
          skillsCovered: Array.isArray(cert.skillsCovered) ? cert.skillsCovered : [],
        }))
      : DEFAULT_PORTFOLIO_DATA.certificates;

    const mergedSkillGroups = Array.isArray(parsed.skillGroups)
      ? parsed.skillGroups.map((group, idx) => ({
          ...(DEFAULT_PORTFOLIO_DATA.skillGroups[idx] ??
            DEFAULT_PORTFOLIO_DATA.skillGroups[0]),
          ...group,
          items: Array.isArray(group.items) ? group.items : [],
        }))
      : DEFAULT_PORTFOLIO_DATA.skillGroups;

    return {
      ...DEFAULT_PORTFOLIO_DATA,
      ...parsed,
      profilePhotoUrl: parsed.profilePhotoUrl ?? DEFAULT_PORTFOLIO_DATA.profilePhotoUrl,
      university: parsed.university ?? DEFAULT_PORTFOLIO_DATA.university,
      department: parsed.department ?? DEFAULT_PORTFOLIO_DATA.department,
      skillGroups: mergedSkillGroups,
      projects: mergedProjects,
      certificates: mergedCertificates,
      contactLinks: Array.isArray(parsed.contactLinks)
        ? parsed.contactLinks
        : DEFAULT_PORTFOLIO_DATA.contactLinks,
      bioParagraphs: Array.isArray(parsed.bioParagraphs)
        ? parsed.bioParagraphs
        : DEFAULT_PORTFOLIO_DATA.bioParagraphs,
    };
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

export function savePortfolioData(data: PortfolioProfile): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetPortfolioData(): PortfolioProfile {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_PORTFOLIO_DATA;
}
