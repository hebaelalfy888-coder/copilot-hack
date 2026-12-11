import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CertificateItem,
  ContactLinkItem,
  PortfolioProfile,
  ProjectPortalItem,
} from '../data/portfolioData';
import { STUDIO_EASE } from './MotionPrimitives';

export type EditorTabId =
  | 'profile'
  | 'skills'
  | 'projects'
  | 'certificates'
  | 'contact'
  | 'export';

interface PortfolioEditorModalProps {
  open: boolean;
  initialTab?: EditorTabId;
  profile: PortfolioProfile;
  onClose: () => void;
  onSave: (next: PortfolioProfile) => void;
  onReset: () => void;
}

const EDITOR_TABS: Array<{ id: EditorTabId; label: string }> = [
  { id: 'profile', label: 'Profile & Bio' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact & Socials' },
  { id: 'export', label: 'Save / Export' },
];

export const PortfolioEditorModal: React.FC<PortfolioEditorModalProps> = ({
  open,
  initialTab = 'profile',
  profile,
  onClose,
  onSave,
  onReset,
}) => {
  const [draft, setDraft] = useState<PortfolioProfile>(profile);
  const [activeTab, setActiveTab] = useState<EditorTabId>(initialTab);
  const [copiedConfig, setCopiedConfig] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [newSkillDrafts, setNewSkillDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setDraft(profile);
      setActiveTab(initialTab);
      setUploadNotice(null);
      setNewSkillDrafts({});
    }
  }, [open, profile, initialTab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  const readImageFile = (
    file: File | undefined,
    onLoad: (dataUrl: string) => void,
  ) => {
    if (!file) return;
    if (file.size > 1_200_000) {
      setUploadNotice(
        'That image is larger than 1.2 MB. For larger photos, place the file inside the public/images/ folder and type /images/your-file.jpg.',
      );
      return;
    }
    setUploadNotice(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoad(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const addSkillToGroup = (groupIdx: number) => {
    const group = draft.skillGroups[groupIdx];
    if (!group) return;
    const raw = (newSkillDrafts[group.id] ?? '').trim();
    if (!raw) return;
    const entries = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (entries.length === 0) return;

    const nextGroups = [...draft.skillGroups];
    nextGroups[groupIdx] = {
      ...group,
      items: [...group.items, ...entries],
    };
    setDraft({ ...draft, skillGroups: nextGroups });
    setNewSkillDrafts({ ...newSkillDrafts, [group.id]: '' });
  };

  const removeSkillFromGroup = (groupIdx: number, itemIdx: number) => {
    const group = draft.skillGroups[groupIdx];
    if (!group) return;
    const nextGroups = [...draft.skillGroups];
    nextGroups[groupIdx] = {
      ...group,
      items: group.items.filter((_, idx) => idx !== itemIdx),
    };
    setDraft({ ...draft, skillGroups: nextGroups });
  };

  const updateProject = (idx: number, patch: Partial<ProjectPortalItem>) => {
    const next = [...draft.projects];
    next[idx] = { ...next[idx], ...patch };
    setDraft({ ...draft, projects: next });
  };

  const addProject = () => {
    const num = draft.projects.length + 1;
    const padded = String(num).padStart(2, '0');
    const newProj: ProjectPortalItem = {
      id: `project-${Date.now()}`,
      roman: `Project ${padded}`,
      title: `New Project ${padded}`,
      category: 'Personal / University Project',
      statusNote: 'Project Preview',
      summary: 'Write a short overview of what this project does and why you built it.',
      details: 'Add key features, what you learned, or technical highlights.',
      technologies: [],
      imageUrl: '',
      repositoryUrl: '',
      liveUrl: '',
      accentHue: 192,
    };
    setDraft({ ...draft, projects: [...draft.projects, newProj] });
  };

  const removeProject = (idx: number) => {
    setDraft({
      ...draft,
      projects: draft.projects.filter((_, i) => i !== idx),
    });
  };

  const updateCertificate = (idx: number, patch: Partial<CertificateItem>) => {
    const next = [...draft.certificates];
    next[idx] = { ...next[idx], ...patch };
    setDraft({ ...draft, certificates: next });
  };

  const addCertificate = () => {
    const newCert: CertificateItem = {
      id: `cert-${Date.now()}`,
      title: 'New Certificate / Course',
      issuer: 'Issuing Organization',
      date: 'Completion Date',
      courseDetails: 'Describe what you studied or completed in this course.',
      skillsCovered: [],
      credentialUrl: '',
      imageUrl: '',
    };
    setDraft({ ...draft, certificates: [...draft.certificates, newCert] });
  };

  const removeCertificate = (idx: number) => {
    setDraft({
      ...draft,
      certificates: draft.certificates.filter((_, i) => i !== idx),
    });
  };

  const updateContactLink = (idx: number, patch: Partial<ContactLinkItem>) => {
    const next = [...draft.contactLinks];
    next[idx] = { ...next[idx], ...patch };
    setDraft({ ...draft, contactLinks: next });
  };

  const addContactLink = () => {
    setDraft({
      ...draft,
      contactLinks: [
        ...draft.contactLinks,
        {
          id: `social-${Date.now()}`,
          label: 'Platform',
          value: '@username',
          href: 'https://',
        },
      ],
    });
  };

  const removeContactLink = (idx: number) => {
    setDraft({
      ...draft,
      contactLinks: draft.contactLinks.filter((_, i) => i !== idx),
    });
  };

  const exportSnippet = `import { PortfolioProfile } from './portfolioConfig';\n\nexport const PORTFOLIO_CONFIG: PortfolioProfile = ${JSON.stringify(
    draft,
    null,
    2,
  )};\n`;

  const exportDownloadContent = `// Replace the contents of src/portfolioConfig.ts with this file to make edits permanent.\nexport interface SkillChamberGroup {\n  id: string;\n  roman: string;\n  title: string;\n  subtitle: string;\n  artifactShape: 'octahedron' | 'torus' | 'icosahedron' | 'prism';\n  items: string[];\n}\n\nexport interface ProjectPortalItem {\n  id: string;\n  roman: string;\n  title: string;\n  category: string;\n  statusNote: string;\n  summary: string;\n  details: string;\n  technologies: string[];\n  imageUrl: string;\n  repositoryUrl: string;\n  liveUrl: string;\n  accentHue: number;\n}\n\nexport interface CertificateItem {\n  id: string;\n  title: string;\n  issuer: string;\n  date: string;\n  courseDetails: string;\n  skillsCovered: string[];\n  credentialUrl: string;\n  imageUrl: string;\n}\n\nexport interface ContactLinkItem {\n  id: string;\n  label: string;\n  value: string;\n  href: string;\n}\n\nexport interface PortfolioProfile {\n  name: string;\n  role: string;\n  tagline: string;\n  email: string;\n  profilePhotoUrl: string;\n  location: string;\n  university: string;\n  department: string;\n  academicFocus: string;\n  bioHeading: string;\n  bioParagraphs: string[];\n  skillGroups: SkillChamberGroup[];\n  projects: ProjectPortalItem[];\n  certificates: CertificateItem[];\n  contactLinks: ContactLinkItem[];\n}\n\nexport const PORTFOLIO_CONFIG: PortfolioProfile = ${JSON.stringify(
    draft,
    null,
    2,
  )};\n`;

  const handleCopyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportDownloadContent);
      setCopiedConfig(true);
      window.setTimeout(() => setCopiedConfig(false), 2200);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  const handleDownloadConfig = () => {
    const blob = new Blob([exportDownloadContent], { type: 'text/typescript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolioConfig.ts';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: STUDIO_EASE }}
          className="portfolio-modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#04080d]/86 p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.36, ease: STUDIO_EASE }}
            className="portfolio-modal-panel obsidian-panel relative w-full max-w-4xl rounded-xl p-5 sm:p-8 text-[#f1f8fc]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#c8d6e2]/14 pb-4">
              <div>
                <h3
                  id="editor-modal-title"
                  className="font-display text-xl sm:text-2xl tracking-tight text-celestial-silver"
                >
                  Customize Portfolio Content
                </h3>
                <p className="mt-1 text-xs text-[#c8d6e2]/75">
                  Edit everything visually here (saved automatically in your browser) or update{' '}
                  <code className="font-mono-tech text-[#80dfff]">src/portfolioConfig.ts</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#c8d6e2]/22 text-[#c8d6e2] hover:border-[#29c9e8] hover:text-[#f1f8fc] shrink-0"
                aria-label="Close editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Navigation Tabs */}
            <div
              className="mt-4 flex flex-wrap items-center gap-1.5 border-b border-[#c8d6e2]/12 pb-3"
              role="tablist"
              aria-label="Portfolio configuration sections"
            >
              {EDITOR_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-lg px-3 py-1.5 font-mono-tech text-[11px] tracking-[0.08em] uppercase transition-colors whitespace-nowrap min-h-[36px] ${
                      isActive
                        ? 'bg-[#0e4e66]/75 text-[#f1f8fc] border border-[#29c9e8]'
                        : 'text-[#c8d6e2]/80 border border-transparent hover:border-[#c8d6e2]/22 hover:text-[#f1f8fc]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {uploadNotice && (
              <p className="mt-3 rounded-lg border border-[#29c9e8]/45 bg-[#0d3547]/50 px-3.5 py-2 text-xs text-[#f1f8fc]">
                {uploadNotice}
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-6">
              {/* TAB 1: PROFILE, PHOTO, EDUCATION & ABOUT ME */}
              {activeTab === 'profile' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Full Name</span>
                      <input
                        type="text"
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Title / Field</span>
                      <input
                        type="text"
                        value={draft.role}
                        onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                        className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Hero Tagline</span>
                    <input
                      type="text"
                      value={draft.tagline}
                      onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                  </label>

                  {/* Profile Photo Input & Upload */}
                  <div className="rounded-lg border border-[#c8d6e2]/16 bg-[#080d14] p-4 space-y-3">
                    <span className="font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[#80dfff] block">
                      Profile Photo (Upload from device, or type /images/profile.jpg)
                    </span>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      {draft.profilePhotoUrl && (
                        <img
                          src={draft.profilePhotoUrl}
                          alt="Profile preview"
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 rounded-lg object-cover border border-[#c8d6e2]/22 shrink-0"
                        />
                      )}
                      <input
                        type="text"
                        value={draft.profilePhotoUrl}
                        onChange={(e) =>
                          setDraft({ ...draft, profilePhotoUrl: e.target.value })
                        }
                        placeholder="/images/profile.jpg or https://..."
                        className="flex-1 rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3.5 py-2 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                      />
                      <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#c8d6e2]/25 bg-[#0d1623] px-3.5 py-2 text-xs text-[#c8d6e2] hover:border-[#29c9e8] hover:text-[#f1f8fc] min-h-[40px] whitespace-nowrap">
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            readImageFile(e.target.files?.[0], (url) =>
                              setDraft({ ...draft, profilePhotoUrl: url }),
                            )
                          }
                          className="sr-only"
                        />
                      </label>
                      {draft.profilePhotoUrl && (
                        <button
                          type="button"
                          onClick={() => setDraft({ ...draft, profilePhotoUrl: '' })}
                          className="rounded-lg border border-[#c8d6e2]/20 px-3 py-2 text-xs text-[#c8d6e2]/80 hover:text-[#f1f8fc] min-h-[40px]"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Education Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">University</span>
                      <input
                        type="text"
                        value={draft.university}
                        onChange={(e) => setDraft({ ...draft, university: e.target.value })}
                        className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Department</span>
                      <input
                        type="text"
                        value={draft.department}
                        onChange={(e) => setDraft({ ...draft, department: e.target.value })}
                        className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Study Focus / Interests</span>
                    <input
                      type="text"
                      value={draft.academicFocus}
                      onChange={(e) => setDraft({ ...draft, academicFocus: e.target.value })}
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">About Section Heading</span>
                    <input
                      type="text"
                      value={draft.bioHeading}
                      onChange={(e) => setDraft({ ...draft, bioHeading: e.target.value })}
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">
                      About Me Biography (each line becomes a paragraph)
                    </span>
                    <textarea
                      rows={6}
                      value={draft.bioParagraphs.join('\n')}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          bioParagraphs: e.target.value
                            .split('\n')
                            .filter((line) => line.trim().length > 0),
                        })
                      }
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                  </label>
                </div>
              )}

              {/* TAB 2: SKILLS */}
              {activeTab === 'skills' && (
                <div className="space-y-4">
                  <p className="text-xs text-[#c8d6e2]/80">
                    Add only the programming languages, tools, and technical skills you want to
                    display. Type a skill below any category and click Add.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {draft.skillGroups.map((group, idx) => (
                      <div
                        key={group.id}
                        className="rounded-lg border border-[#c8d6e2]/16 bg-[#080d14] p-4 space-y-3"
                      >
                        <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[#80dfff] block">
                          Category 0{idx + 1}
                        </span>
                        <input
                          type="text"
                          value={group.title}
                          onChange={(e) => {
                            const nextGroups = [...draft.skillGroups];
                            nextGroups[idx] = { ...group, title: e.target.value };
                            setDraft({ ...draft, skillGroups: nextGroups });
                          }}
                          placeholder="Category Title"
                          className="w-full rounded border border-[#c8d6e2]/20 bg-[#0d1623] px-2.5 py-1.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={group.subtitle}
                          onChange={(e) => {
                            const nextGroups = [...draft.skillGroups];
                            nextGroups[idx] = { ...group, subtitle: e.target.value };
                            setDraft({ ...draft, skillGroups: nextGroups });
                          }}
                          placeholder="Short Subtitle"
                          className="w-full rounded border border-[#c8d6e2]/20 bg-[#0d1623] px-2.5 py-1.5 text-xs text-[#c8d6e2] focus:border-[#29c9e8] focus:outline-none"
                        />

                        {group.items.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {group.items.map((skill, itemIdx) => (
                              <span
                                key={`${skill}-${itemIdx}`}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#29c9e8]/45 bg-[#0e3f52]/40 px-2.5 py-1 text-xs text-[#f1f8fc]"
                              >
                                <span>{skill}</span>
                                <button
                                  type="button"
                                  onClick={() => removeSkillFromGroup(idx, itemIdx)}
                                  className="text-[#80dfff] hover:text-white"
                                  aria-label={`Remove ${skill}`}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] italic text-[#7f97ab]">
                            No skills added in this category yet.
                          </p>
                        )}

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newSkillDrafts[group.id] ?? ''}
                            onChange={(e) =>
                              setNewSkillDrafts({
                                ...newSkillDrafts,
                                [group.id]: e.target.value,
                              })
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addSkillToGroup(idx);
                              }
                            }}
                            placeholder="Type a skill (e.g. Python)"
                            className="flex-1 rounded border border-[#c8d6e2]/20 bg-[#0d1623] px-2.5 py-1.5 text-xs text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => addSkillToGroup(idx)}
                            className="inline-flex items-center gap-1 rounded border border-[#29c9e8]/60 bg-[#0e4e66]/50 px-3 py-1.5 text-xs text-[#f1f8fc] hover:bg-[#136c8a]"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: UNLIMITED PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#c8d6e2]/80">
                      Add unlimited projects, edit details, upload screenshots, or remove placeholders.
                    </p>
                    <button
                      type="button"
                      onClick={addProject}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#29c9e8]/60 bg-[#0e4e66]/50 px-3 py-1.5 text-xs text-[#f1f8fc] hover:bg-[#136c8a] whitespace-nowrap min-h-[36px]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Project</span>
                    </button>
                  </div>

                  {draft.projects.length === 0 && (
                    <div className="rounded-lg border border-dashed border-[#c8d6e2]/22 bg-[#080d14] p-6 text-center text-xs text-[#c8d6e2]/80">
                      No projects right now. Click <strong className="text-[#f1f8fc]">Add Project</strong> above to add one.
                    </div>
                  )}

                  {draft.projects.map((proj, idx) => (
                    <div
                      key={proj.id}
                      className="rounded-lg border border-[#c8d6e2]/16 bg-[#080d14] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[#80dfff]">
                          Project {String(idx + 1).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeProject(idx)}
                          className="inline-flex items-center gap-1 text-xs text-[#c8d6e2]/80 hover:text-red-300 transition-colors"
                          aria-label={`Remove project ${idx + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={proj.title}
                          onChange={(e) => updateProject(idx, { title: e.target.value })}
                          placeholder="Project Title"
                          className="rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={proj.category}
                          onChange={(e) => updateProject(idx, { category: e.target.value })}
                          placeholder="Category (e.g. Web App, C++ Tool)"
                          className="rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={proj.summary}
                        onChange={(e) => updateProject(idx, { summary: e.target.value })}
                        placeholder="Project Description"
                        className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#c8d6e2] focus:border-[#29c9e8] focus:outline-none"
                      />

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={proj.imageUrl}
                          onChange={(e) => updateProject(idx, { imageUrl: e.target.value })}
                          placeholder="Screenshot path (/images/project-1.jpg) or URL"
                          className="flex-1 rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                        />
                        <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#c8d6e2]/22 bg-[#0d1623] px-3 py-2 text-xs text-[#c8d6e2] hover:border-[#29c9e8] hover:text-[#f1f8fc] whitespace-nowrap">
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span>Upload Screenshot</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              readImageFile(e.target.files?.[0], (url) =>
                                updateProject(idx, { imageUrl: url }),
                              )
                            }
                            className="sr-only"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          value={proj.technologies.join(', ')}
                          onChange={(e) =>
                            updateProject(idx, {
                              technologies: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder="Technologies used (comma-separated)"
                          className="rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#c8d6e2] focus:border-[#29c9e8] focus:outline-none"
                        />
                        <input
                          type="url"
                          value={proj.repositoryUrl}
                          onChange={(e) => updateProject(idx, { repositoryUrl: e.target.value })}
                          placeholder="GitHub Link (https://github.com/...)"
                          className="rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#c8d6e2] focus:border-[#29c9e8] focus:outline-none"
                        />
                        <input
                          type="url"
                          value={proj.liveUrl}
                          onChange={(e) => updateProject(idx, { liveUrl: e.target.value })}
                          placeholder="Live Demo Link (optional)"
                          className="rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#c8d6e2] focus:border-[#29c9e8] focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 4: CERTIFICATES & COURSE DETAILS */}
              {activeTab === 'certificates' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-[#c8d6e2]/80">
                      Upload your Cisco certificate or add, edit, and remove any certificates and courses.
                    </p>
                    <button
                      type="button"
                      onClick={addCertificate}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#29c9e8]/60 bg-[#0e4e66]/50 px-3 py-1.5 text-xs text-[#f1f8fc] hover:bg-[#136c8a] whitespace-nowrap min-h-[36px]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Certificate</span>
                    </button>
                  </div>

                  {draft.certificates.length === 0 && (
                    <div className="rounded-lg border border-dashed border-[#c8d6e2]/22 bg-[#080d14] p-6 text-center text-xs text-[#c8d6e2]/80">
                      No certificates yet. Click <strong className="text-[#f1f8fc]">Add Certificate</strong> above to add one.
                    </div>
                  )}

                  {draft.certificates.map((cert, idx) => (
                    <div
                      key={cert.id}
                      className="rounded-lg border border-[#c8d6e2]/16 bg-[#080d14] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[#80dfff]">
                          Certificate {String(idx + 1).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeCertificate(idx)}
                          className="inline-flex items-center gap-1 text-xs text-[#c8d6e2]/80 hover:text-red-300 transition-colors"
                          aria-label={`Remove certificate ${idx + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          value={cert.title}
                          onChange={(e) => updateCertificate(idx, { title: e.target.value })}
                          placeholder="Course / Certificate Name"
                          className="rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={cert.issuer}
                          onChange={(e) => updateCertificate(idx, { issuer: e.target.value })}
                          placeholder="Issuing Organization (e.g. Cisco)"
                          className="rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={cert.date}
                          onChange={(e) => updateCertificate(idx, { date: e.target.value })}
                          placeholder="Date (e.g. Dec 2026)"
                          className="rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={cert.courseDetails}
                        onChange={(e) => updateCertificate(idx, { courseDetails: e.target.value })}
                        placeholder="Certificate Description / Course Details"
                        className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#c8d6e2] focus:border-[#29c9e8] focus:outline-none"
                      />

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={cert.imageUrl}
                          onChange={(e) => updateCertificate(idx, { imageUrl: e.target.value })}
                          placeholder="Certificate image (/images/cisco-certificate.jpg) or URL"
                          className="flex-1 rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                        />
                        <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#c8d6e2]/22 bg-[#0d1623] px-3 py-2 text-xs text-[#c8d6e2] hover:border-[#29c9e8] hover:text-[#f1f8fc] whitespace-nowrap">
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span>Upload Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              readImageFile(e.target.files?.[0], (url) =>
                                updateCertificate(idx, { imageUrl: url }),
                              )
                            }
                            className="sr-only"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={cert.skillsCovered.join(', ')}
                          onChange={(e) =>
                            updateCertificate(idx, {
                              skillsCovered: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder="Topics covered (comma-separated, optional)"
                          className="rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#c8d6e2] focus:border-[#29c9e8] focus:outline-none"
                        />
                        <input
                          type="url"
                          value={cert.credentialUrl}
                          onChange={(e) => updateCertificate(idx, { credentialUrl: e.target.value })}
                          placeholder="Credential Verification URL (optional)"
                          className="rounded-lg border border-[#c8d6e2]/20 bg-[#0d1623] px-3 py-2 text-xs text-[#c8d6e2] focus:border-[#29c9e8] focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 5: CONTACT EMAIL & SOCIAL MEDIA LINKS */}
              {activeTab === 'contact' && (
                <div className="space-y-5">
                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Primary Email Address</span>
                    <input
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                      required
                    />
                  </label>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <h4 className="font-mono-tech text-xs tracking-[0.14em] uppercase text-[#80dfff]">
                        LinkedIn, GitHub &amp; Social Links
                      </h4>
                      <button
                        type="button"
                        onClick={addContactLink}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#29c9e8]/60 bg-[#0e4e66]/50 px-3 py-1.5 text-xs text-[#f1f8fc] hover:bg-[#136c8a] whitespace-nowrap min-h-[36px]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Link</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {draft.contactLinks.map((link, idx) => (
                        <div
                          key={link.id}
                          className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1.4fr_auto] gap-2.5 items-center"
                        >
                          <input
                            type="text"
                            value={link.label}
                            onChange={(e) => updateContactLink(idx, { label: e.target.value })}
                            placeholder="Label (e.g. LinkedIn)"
                            className="rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3 py-2 text-xs text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={link.value}
                            onChange={(e) => updateContactLink(idx, { value: e.target.value })}
                            placeholder="Display Text (e.g. /in/heba)"
                            className="rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3 py-2 text-xs text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={link.href}
                            onChange={(e) => updateContactLink(idx, { href: e.target.value })}
                            placeholder="Full URL (https://...)"
                            className="rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3 py-2 text-xs text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => removeContactLink(idx)}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#c8d6e2]/20 text-[#c8d6e2]/80 hover:text-red-300 hover:border-red-400/40"
                            aria-label={`Remove ${link.label}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: SAVE / EXPORT CODE CONFIG */}
              {activeTab === 'export' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#c8d6e2]/80 max-w-lg">
                      Clicking <strong className="text-[#f1f8fc]">Save Changes</strong> updates your site
                      immediately in this browser. To also make your edits permanent when publishing,
                      download or copy this file to replace{' '}
                      <code className="font-mono-tech text-[#80dfff]">src/portfolioConfig.ts</code>.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadConfig}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#29c9e8]/60 bg-[#0e4e66]/50 px-3.5 py-2 text-xs text-[#f1f8fc] hover:bg-[#136c8a] min-h-[38px]"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download portfolioConfig.ts</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyExport}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#c8d6e2]/25 px-3.5 py-2 text-xs text-[#f1f8fc] hover:border-[#29c9e8] min-h-[38px]"
                      >
                        {copiedConfig ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#80dfff]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Config</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <pre className="max-h-72 overflow-auto rounded-lg border border-[#c8d6e2]/16 bg-[#060a10] p-4 font-mono-tech text-[11px] leading-relaxed text-[#c8d6e2]">
                    {exportSnippet}
                  </pre>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#c8d6e2]/14 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#c8d6e2]/20 px-3.5 py-2 text-xs text-[#c8d6e2]/80 hover:text-[#f1f8fc] min-h-[40px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Defaults</span>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-[#c8d6e2]/20 px-4 py-2 text-xs text-[#c8d6e2]/80 hover:text-[#f1f8fc] min-h-[40px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#116b85] px-5 py-2 text-xs font-medium text-[#f1f8fc] hover:bg-[#1788a8] transition-colors min-h-[40px]"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
