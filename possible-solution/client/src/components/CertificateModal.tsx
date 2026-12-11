import React, { useEffect, useState } from 'react';
import { Award, ExternalLink, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CertificateItem } from '../data/portfolioData';
import { STUDIO_EASE } from './MotionPrimitives';

interface CertificateModalProps {
  certificate: CertificateItem | null;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({ certificate, onClose }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [certificate?.id, certificate?.imageUrl]);

  const hasImage = Boolean(certificate?.imageUrl.trim()) && !imgFailed;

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
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#c8d6e2]/22 text-[#c8d6e2] hover:border-[#29c9e8] hover:text-[#f1f8fc] transition-colors"
                aria-label="Close certificate details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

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
                      Certificate image unavailable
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
                    <span className="text-[#7f97ab]">No topics listed</span>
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
