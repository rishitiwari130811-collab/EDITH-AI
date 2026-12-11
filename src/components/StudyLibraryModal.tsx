import React, { useState } from 'react';
import { useOfficer } from '../context/OfficerContext';
import { LearningMaterialDocument } from '../types';
import { sounds } from '../data/initialData';
import {
  BookOpen,
  FileText,
  Upload,
  CheckCircle,
  AlertTriangle,
  Pin,
  Trash2,
  X,
  Search,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

export const StudyLibraryModal: React.FC = () => {
  const {
    isLibraryModalOpen,
    setIsLibraryModalOpen,
    learningMaterials,
    uploadLearningMaterial,
    deleteLearningMaterial,
    activeStudyDocument,
    setActiveStudyDocument,
  } = useOfficer();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<LearningMaterialDocument | null>(null);

  if (!isLibraryModalOpen) return null;

  const filtered = learningMaterials.filter(
    (m) =>
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.filename.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSimulateUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    docId: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    sounds.playClick();
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      uploadLearningMaterial(docId, {
        name: file.name,
        size: file.size,
        text:
          typeof content === 'string' && content.length > 0
            ? content.slice(0, 3000)
            : `Extracted study guide from ${file.name}. Key principles and verified formulas loaded for NDA grounding.`,
      });
    };
    reader.readAsText(file);
  };

  const handleAttachTutor = (doc: LearningMaterialDocument) => {
    sounds.playSuccess();
    if (activeStudyDocument?.id === doc.id) {
      setActiveStudyDocument(null);
    } else {
      setActiveStudyDocument(doc);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-4xl max-h-[90vh] bg-slate-950/95 border border-cyan-500/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="p-5 border-b border-cyan-500/20 flex items-center justify-between bg-gradient-to-r from-cyan-950/40 to-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-base font-mono font-bold tracking-wider text-cyan-100 uppercase">
                NDA Study Library & Grounding Documents
              </h2>
              <p className="text-xs text-slate-400">
                Uploaded reference materials and PDF grounding references for verified AI tutoring
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsLibraryModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Grounding Banner */}
        {activeStudyDocument && (
          <div className="px-5 py-3 bg-teal-950/40 border-b border-teal-500/30 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-teal-200">
              <Pin className="w-4 h-4 text-teal-400 fill-teal-400/20" />
              <span>
                Active Tutoring Reference:{' '}
                <strong className="text-white">{activeStudyDocument.title}</strong>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-teal-900/50 text-teal-300 border border-teal-500/30">
                EDITH Grounded
              </span>
            </div>
            <button
              onClick={() => setActiveStudyDocument(null)}
              className="text-xs font-mono text-slate-400 hover:text-rose-300 underline"
            >
              Detach
            </button>
          </div>
        )}

        {/* Search */}
        <div className="p-4 border-b border-cyan-500/10 bg-slate-900/40">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search documents, chapters, answer keys..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-950/80 border border-slate-800 focus:border-cyan-500/50 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* List of Documents */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs font-mono">
              No documents found.
            </div>
          ) : (
            filtered.map((doc) => {
              const isAttached = activeStudyDocument?.id === doc.id;
              const isAwaiting = doc.status === 'awaiting_upload' || !doc.contentInExport;

              return (
                <div
                  key={doc.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isAttached
                      ? 'bg-teal-950/30 border-teal-500/50 shadow-md shadow-teal-950/30'
                      : isAwaiting
                      ? 'bg-slate-900/30 border-amber-500/30'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div
                        className={`p-2.5 rounded-lg border shrink-0 mt-0.5 ${
                          isAwaiting
                            ? 'bg-amber-950/40 border-amber-500/30 text-amber-400'
                            : 'bg-cyan-950/40 border-cyan-500/30 text-cyan-400'
                        }`}
                      >
                        <FileText className="w-5 h-5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-xs font-mono font-semibold text-slate-200">
                            {doc.title}
                          </h4>
                          {isAwaiting ? (
                            <span className="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/40 text-[10px] font-mono text-amber-300 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-amber-400" />
                              Awaiting file upload
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/40 text-[10px] font-mono text-emerald-300 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-emerald-400" />
                              Ready & Grounded
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] font-mono text-slate-400 mt-1">
                          Filename: <span className="text-slate-300">{doc.filename}</span>
                          {doc.fileSize && (
                            <span> • {(doc.fileSize / 1024).toFixed(1)} KB</span>
                          )}
                        </p>

                        {doc.notes && (
                          <p className="text-xs font-mono text-slate-400 mt-1.5 italic">
                            {doc.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                      {isAwaiting ? (
                        <label className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs font-mono flex items-center gap-1.5 cursor-pointer transition-all">
                          <Upload className="w-3.5 h-3.5 text-amber-400" />
                          Upload File
                          <input
                            type="file"
                            accept=".pdf,.txt,.md"
                            onChange={(e) => handleSimulateUpload(e, doc.id)}
                            className="hidden"
                          />
                        </label>
                      ) : (
                        <button
                          onClick={() => handleAttachTutor(doc)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all ${
                            isAttached
                              ? 'bg-teal-500/30 border-teal-500/60 text-teal-200 shadow-sm'
                              : 'bg-cyan-950/60 border-cyan-500/40 text-cyan-200 hover:bg-cyan-900/60'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                          {isAttached ? 'Detached Tutor' : 'Attach to Tutor'}
                        </button>
                      )}

                      <button
                        onClick={() => {
                          if (window.confirm(`Remove ${doc.title} from study library?`)) {
                            deleteLearningMaterial(doc.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-900 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-cyan-500/20 bg-slate-950 flex items-center justify-between text-xs font-mono text-slate-500">
          <span>
            {learningMaterials.filter((m) => m.contentInExport).length} of{' '}
            {learningMaterials.length} documents uploaded & ready
          </span>
          <button
            onClick={() => setIsLibraryModalOpen(false)}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
