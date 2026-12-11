import React, { useEffect, useState } from 'react';
import { ExternalLink, ImagePlus, Pencil, Save, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ProjectPortalItem } from '../data/portfolioData';
import { STUDIO_EASE } from './MotionPrimitives';

interface ProjectPortalModalProps {
  project: ProjectPortalItem | null;
  onClose: () => void;
  onSaveProject: (updated: ProjectPortalItem) => void;
  onDeleteProject?: (id: string) => void;
}

export const ProjectPortalModal: React.FC<ProjectPortalModalProps> = ({
  project,
  onClose,
  onSaveProject,
  onDeleteProject,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ProjectPortalItem | null>(null);
  const [techInput, setTechInput] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    setImgFailed(false);
    setEditing(false);
    setUploadError(null);
  }, [project?.id, project?.imageUrl]);

  const startEdit = () => {
    if (!project) return;
    setDraft({ ...project });
    setTechInput(project.technologies.join(', '));
    setUploadError(null);
    setEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const technologies = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onSaveProject({
      ...draft,
      technologies,
    });
    setEditing(false);
  };

  const handleLocalImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !draft) return;
    if (file.size > 1_200_000) {
      setUploadError(
        'Image exceeds 1.2 MB. Place it in public/images/ and type /images/filename.jpg.',
      );
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft({ ...draft, imageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const hasImage = Boolean(project?.imageUrl && project.imageUrl.trim()) && !imgFailed;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key={project.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: STUDIO_EASE }}
          className="portfolio-modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#04080d]/85 p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portal-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.965 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.975 }}
            transition={{ duration: 0.42, ease: STUDIO_EASE }}
            className="portfolio-modal-panel obsidian-panel relative w-full max-w-3xl rounded-xl p-6 sm:p-10 text-[#f1f8fc]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#c8d6e2]/14 pb-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono-tech text-[#80dfff] tracking-[0.14em] uppercase">
                  <span>{project.roman}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.category}</span>
                </div>
                <h3
                  id="portal-modal-title"
                  className="mt-2 font-display text-2xl sm:text-3xl tracking-tight text-celestial-silver"
                >
                  {project.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!editing && (
                  <button
                    type="button"
                    onClick={startEdit}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#c8d6e2]/22 px-3 py-2 text-xs text-[#c8d6e2] hover:border-[#29c9e8] hover:text-[#f1f8fc] transition-colors min-h-[40px]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    onClose();
                  }}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#c8d6e2]/22 text-[#c8d6e2] hover:border-[#29c9e8] hover:text-[#f1f8fc] transition-colors"
                  aria-label="Close project presentation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {editing && draft ? (
              <form onSubmit={handleSave} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Project Title</span>
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Category / Focus</span>
                    <input
                      type="text"
                      value={draft.category}
                      onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Project Description</span>
                  <textarea
                    rows={3}
                    value={draft.summary}
                    onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                    className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Additional Notes (optional)</span>
                  <textarea
                    rows={2}
                    value={draft.details}
                    onChange={(e) => setDraft({ ...draft, details: e.target.value })}
                    className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">
                    Technologies Used (comma-separated, optional)
                  </span>
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    placeholder="e.g. Python, HTML, CSS"
                    className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                  />
                </label>

                <div className="space-y-2">
                  <span className="text-xs text-[#c8d6e2]/80 block">
                    Project Screenshot (upload or enter /images/project-1.jpg)
                  </span>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={draft.imageUrl}
                      onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                      placeholder="/images/project-1.jpg or https://..."
                      className="flex-1 rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                    <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#c8d6e2]/25 bg-[#0c1623] px-4 py-2 text-xs text-[#c8d6e2] hover:border-[#29c9e8] hover:text-[#f1f8fc] min-h-[42px] whitespace-nowrap">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>Upload Screenshot</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLocalImageSelect}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  {uploadError && <p className="text-xs text-[#80dfff]">{uploadError}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">GitHub Link</span>
                    <input
                      type="url"
                      value={draft.repositoryUrl}
                      onChange={(e) => setDraft({ ...draft, repositoryUrl: e.target.value })}
                      placeholder="https://github.com/..."
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Live Demo Link (optional)</span>
                    <input
                      type="url"
                      value={draft.liveUrl}
                      onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  {onDeleteProject ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteProject(draft.id);
                        setEditing(false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/25 px-3.5 py-2 text-xs text-red-300 hover:border-red-400/60 min-h-[40px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Project</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="rounded-lg border border-[#c8d6e2]/20 px-4 py-2 text-xs text-[#c8d6e2] hover:text-[#f1f8fc] min-h-[40px]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#116b85] px-4 py-2 text-xs font-medium text-[#f1f8fc] hover:bg-[#1788a8] transition-colors min-h-[40px]"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Project</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="mt-6 space-y-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.1, ease: STUDIO_EASE }}
                  className="relative overflow-hidden rounded-lg border border-[#c8d6e2]/16 bg-[radial-gradient(ellipse_at_center,#102638_0%,#0a121c_65%,#080d14_100%)]"
                >
                  {hasImage ? (
                    <div className="relative">
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="max-h-72 w-full object-cover"
                      />
                      <div className="border-t border-[#c8d6e2]/14 bg-[#080d14]/90 px-4 py-2 text-center">
                        <p className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[#80dfff]">
                          {project.statusNote}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center p-6 sm:p-8">
                      <motion.svg
                        viewBox="0 0 220 140"
                        fill="none"
                        className="w-48 h-32 text-[#c8d6e2]"
                        aria-hidden="true"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.65, delay: 0.16, ease: STUDIO_EASE }}
                      >
                        <rect x="24" y="16" width="172" height="108" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
                        <polygon points="110,24 156,70 110,116 64,70" stroke="#29C9E8" strokeOpacity="0.78" strokeWidth="1.3" />
                        <circle cx="110" cy="70" r="28" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3 4" />
                        <line x1="24" y1="70" x2="196" y2="70" stroke="currentColor" strokeOpacity="0.14" />
                        <line x1="110" y1="16" x2="110" y2="124" stroke="currentColor" strokeOpacity="0.14" />
                        <circle cx="110" cy="70" r="3" fill="#F1F8FC" />
                      </motion.svg>
                      <p className="mt-2 font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[#80dfff]">
                        {project.statusNote}
                      </p>
                    </div>
                  )}
                </motion.div>

                <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#f1f8fc]/90">
                  <p>{project.summary}</p>
                  {project.details && <p className="text-[#c8d6e2]/75">{project.details}</p>}
                </div>

                <div className="celestial-rule" />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs font-mono-tech text-[#c8d6e2] flex flex-wrap items-center gap-2">
                    <span className="uppercase tracking-[0.14em] text-[#80dfff]">Stack:</span>
                    {project.technologies.length > 0 ? (
                      project.technologies.map((tech, idx) => (
                        <React.Fragment key={`${tech}-${idx}`}>
                          {idx > 0 && <span aria-hidden="true" className="text-[#29c9e8]">·</span>}
                          <span>{tech}</span>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="text-[#7f97ab]">No technologies added yet</span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {project.repositoryUrl && (
                      <a
                        href={project.repositoryUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-[#c8d6e2]/25 px-4 py-2 text-xs text-[#f1f8fc] hover:border-[#29c9e8] hover:bg-[#29c9e8]/15 transition-colors whitespace-nowrap min-h-[40px]"
                      >
                        <span>GitHub</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#116b85] px-4 py-2 text-xs font-medium text-[#f1f8fc] hover:bg-[#1788a8] transition-colors whitespace-nowrap min-h-[40px]"
                      >
                        <span>Live Demo</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
