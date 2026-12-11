import React, { useEffect, useState } from 'react';
import { Award, ExternalLink, ImagePlus, Pencil, Save, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CertificateItem } from '../data/portfolioData';
import { STUDIO_EASE } from './MotionPrimitives';

interface CertificateModalProps {
  certificate: CertificateItem | null;
  onClose: () => void;
  onSaveCertificate: (updated: CertificateItem) => void;
  onDeleteCertificate?: (id: string) => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  certificate,
  onClose,
  onSaveCertificate,
  onDeleteCertificate,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<CertificateItem | null>(null);
  const [skillsInput, setSkillsInput] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    setImgFailed(false);
    setEditing(false);
    setUploadError(null);
  }, [certificate?.id, certificate?.imageUrl]);

  const startEdit = () => {
    if (!certificate) return;
    setDraft({ ...certificate });
    setSkillsInput(certificate.skillsCovered.join(', '));
    setUploadError(null);
    setEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const skillsCovered = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onSaveCertificate({
      ...draft,
      skillsCovered,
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

  const hasImage = Boolean(certificate?.imageUrl && certificate.imageUrl.trim()) && !imgFailed;

  return (
    <AnimatePresence>
      {certificate && (
        <motion.div
          key={certificate.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: STUDIO_EASE }}
          className="portfolio-modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#04080d]/85 p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-modal-title"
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
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech text-[#80dfff] tracking-[0.14em] uppercase">
                  <span>{certificate.issuer}</span>
                  <span aria-hidden="true">·</span>
                  <span>{certificate.date}</span>
                </div>
                <h3
                  id="certificate-modal-title"
                  className="mt-2 font-display text-2xl sm:text-3xl tracking-tight text-celestial-silver"
                >
                  {certificate.title}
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
                  aria-label="Close certificate details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {editing && draft ? (
              <form onSubmit={handleSave} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Course / Certificate Name</span>
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Issuing Organization</span>
                    <input
                      type="text"
                      value={draft.issuer}
                      onChange={(e) => setDraft({ ...draft, issuer: e.target.value })}
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Completion Date</span>
                    <input
                      type="text"
                      value={draft.date}
                      onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Credential Verification URL (optional)</span>
                    <input
                      type="url"
                      value={draft.credentialUrl}
                      onChange={(e) => setDraft({ ...draft, credentialUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">Description</span>
                  <textarea
                    rows={3}
                    value={draft.courseDetails}
                    onChange={(e) => setDraft({ ...draft, courseDetails: e.target.value })}
                    className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs text-[#c8d6e2]/80 block mb-1.5">
                    Topics Covered (comma-separated, optional)
                  </span>
                  <input
                    type="text"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    className="w-full rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                  />
                </label>

                <div className="space-y-2">
                  <span className="text-xs text-[#c8d6e2]/80 block">
                    Certificate Image (upload or enter /images/cisco-certificate.jpg)
                  </span>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={draft.imageUrl}
                      onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                      placeholder="/images/cisco-certificate.jpg or https://..."
                      className="flex-1 rounded-lg border border-[#c8d6e2]/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-[#f1f8fc] focus:border-[#29c9e8] focus:outline-none"
                    />
                    <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#c8d6e2]/25 bg-[#0c1623] px-4 py-2 text-xs text-[#c8d6e2] hover:border-[#29c9e8] hover:text-[#f1f8fc] min-h-[42px] whitespace-nowrap">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>Upload Image</span>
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

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  {onDeleteCertificate ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteCertificate(draft.id);
                        setEditing(false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/25 px-3.5 py-2 text-xs text-red-300 hover:border-red-400/60 min-h-[40px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Certificate</span>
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
                      <span>Save Certificate</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="mt-6 space-y-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: STUDIO_EASE }}
                  className="relative overflow-hidden rounded-lg border border-[#c8d6e2]/16 bg-[radial-gradient(ellipse_at_center,#102638_0%,#0a121c_65%,#080d14_100%)]"
                >
                  {hasImage ? (
                    <img
                      src={certificate.imageUrl}
                      alt={`${certificate.title} certificate`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="max-h-72 w-full object-contain bg-[#080d14]"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center py-10 px-6">
                      <Award className="w-10 h-10 text-[#80dfff]/85 stroke-[1.3]" />
                      <p className="mt-3 font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[#80dfff]">
                        No certificate image uploaded yet — click Edit to upload yours
                      </p>
                    </div>
                  )}
                </motion.div>

                <p className="text-sm sm:text-base leading-relaxed text-[#f1f8fc]/90">
                  {certificate.courseDetails}
                </p>

                <div className="celestial-rule" />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs font-mono-tech text-[#c8d6e2] flex flex-wrap items-center gap-2">
                    <span className="uppercase tracking-[0.14em] text-[#80dfff]">Topics:</span>
                    {certificate.skillsCovered.length > 0 ? (
                      certificate.skillsCovered.map((topic, idx) => (
                        <React.Fragment key={`${topic}-${idx}`}>
                          {idx > 0 && <span aria-hidden="true" className="text-[#29c9e8]">·</span>}
                          <span>{topic}</span>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="text-[#7f97ab]">Optional — click Edit to add topics</span>
                    )}
                  </div>

                  {certificate.credentialUrl && (
                    <a
                      href={certificate.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#116b85] px-4 py-2 text-xs font-medium text-[#f1f8fc] hover:bg-[#1788a8] transition-colors whitespace-nowrap min-h-[40px]"
                    >
                      <span>Verify Credential</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
