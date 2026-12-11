import React, { useState } from 'react';
import { useOfficer } from '../context/OfficerContext';
import { validateMigrationPayload, ImportPreview } from '../utils/ndaMigration';
import { sounds } from '../data/initialData';
import {
  FileJson,
  CheckCircle,
  AlertTriangle,
  Upload,
  DownloadCloud,
  Layers,
  ShieldCheck,
  X,
  FileText,
  Clock,
  Sparkles,
} from 'lucide-react';

export const NdaImportModal: React.FC = () => {
  const {
    isNdaImportModalOpen,
    setIsNdaImportModalOpen,
    importMigrationData,
    conflicts,
    resolveConflict,
  } = useOfficer();

  const [rawJson, setRawJson] = useState<any | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<{
    success: boolean;
    importedCounts: Record<string, number>;
    totalImported: number;
    skippedDuplicates: number;
    message: string;
  } | null>(null);

  if (!isNdaImportModalOpen) return null;

  // Auto-load the bundled migration file
  const handleLoadBundledFile = async () => {
    sounds.playClick();
    setIsLoadingFile(true);
    setErrorMsg(null);
    setImportResult(null);

    try {
      const res = await fetch('/assets/aistudio/officer_os_nda_migration_v1_b4b72baa.json');
      if (!res.ok) throw new Error('Could not fetch bundled migration file');
      const data = await res.json();
      setRawJson(data);
      const prev = validateMigrationPayload(data);
      setPreview(prev);
      sounds.playSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to read migration JSON');
    } finally {
      setIsLoadingFile(false);
    }
  };

  // Upload custom JSON file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    sounds.playClick();
    setIsLoadingFile(true);
    setErrorMsg(null);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        setRawJson(parsed);
        const prev = validateMigrationPayload(parsed);
        setPreview(prev);
        sounds.playSuccess();
      } catch (err: any) {
        setErrorMsg('Invalid JSON format: ' + err.message);
      } finally {
        setIsLoadingFile(false);
      }
    };
    reader.onerror = () => {
      setErrorMsg('Failed to read file from disk');
      setIsLoadingFile(false);
    };
    reader.readAsText(file);
  };

  const handleExecuteImport = () => {
    if (!rawJson) return;
    sounds.playClick();
    try {
      const res = importMigrationData(rawJson);
      setImportResult(res);
      sounds.playSuccess();
    } catch (err: any) {
      setErrorMsg('Import execution failed: ' + err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-3xl max-h-[90vh] bg-slate-950/95 border border-cyan-500/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden relative">
        {/* Modal Header */}
        <div className="p-5 border-b border-cyan-500/20 flex items-center justify-between bg-gradient-to-r from-cyan-950/40 to-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
              <FileJson className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-base font-mono font-bold tracking-wider text-cyan-100 uppercase">
                NDA Knowledge Migration Engine
              </h2>
              <p className="text-xs text-slate-400">
                Inspect, validate, and integrate verified NDA preparation records with stable IDs
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsNdaImportModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* Step 1: Source Selection */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <DownloadCloud className="w-4 h-4 text-cyan-400" /> Source Data Selection
              </span>
              <span className="text-[11px] font-mono text-cyan-400/80">Format v1.0 Supported</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleLoadBundledFile}
                disabled={isLoadingFile}
                className="py-3 px-4 rounded-xl bg-cyan-950/40 hover:bg-cyan-900/40 border border-cyan-500/40 text-left transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono font-semibold text-cyan-200">
                    Load Attached Migration
                  </span>
                  <Sparkles className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                </div>
                <p className="text-[11px] text-slate-400">
                  officer_os_nda_migration_v1.json (Rewa MP, 54 Records, 10 Materials)
                </p>
              </button>

              <label className="py-3 px-4 rounded-xl bg-slate-900/60 hover:bg-slate-800/60 border border-slate-700 text-left transition-all cursor-pointer flex flex-col justify-center">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono font-semibold text-slate-200">
                    Upload Custom Migration
                  </span>
                  <Upload className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-[11px] text-slate-400">Select a valid .json migration payload</p>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Validation & Preview Report */}
          {preview && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-cyan-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-mono font-semibold text-emerald-300">
                      Payload Verified & Validated
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    Source: {preview.sourceProject}
                  </span>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Total Records</div>
                    <div className="text-lg font-mono font-bold text-cyan-200">
                      {preview.totalRecords}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Goals & Exams</div>
                    <div className="text-lg font-mono font-bold text-amber-200">
                      {(preview.categoryCounts.goals || 0) + (preview.categoryCounts.exams || 0)}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Weak Topics</div>
                    <div className="text-lg font-mono font-bold text-rose-300">
                      {preview.categoryCounts.weak_topics || 0}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Pending Files</div>
                    <div className="text-lg font-mono font-bold text-teal-300">
                      {preview.awaitingFilesCount}
                    </div>
                  </div>
                </div>

                {/* Important Notice Regarding Missing PDFs */}
                {preview.awaitingFilesCount > 0 && (
                  <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-500/30 text-amber-200/90 text-[11px] font-mono flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-amber-300">
                        File Content Handling Integrity:
                      </span>{' '}
                      {preview.awaitingFilesCount} PDF documents are referenced without embedded
                      content. They will be registered in your Study Library with status{' '}
                      <span className="text-cyan-300 font-semibold underline">
                        &quot;Awaiting file upload&quot;
                      </span>
                      . EDITH will only ground answers in documents whose actual contents are
                      uploaded.
                    </div>
                  </div>
                )}
              </div>

              {/* Unresolved Conflicts Inspector */}
              {preview.conflicts.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-semibold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-amber-400" /> Preserved Context & Conflicts (
                      {preview.conflicts.length})
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Requires Cadet Confirmation
                    </span>
                  </div>

                  <div className="space-y-2">
                    {preview.conflicts.map((conf) => (
                      <div
                        key={conf.id}
                        className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-xs font-mono flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-semibold text-slate-200">{conf.title}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">{conf.details}</div>
                        </div>
                        <div className="shrink-0 flex items-center gap-2">
                          {conf.resolved ? (
                            <span className="px-2 py-1 rounded bg-emerald-950/50 border border-emerald-500/40 text-[10px] text-emerald-300">
                              Resolved: {conf.resolutionChoice}
                            </span>
                          ) : (
                            <button
                              onClick={() => {
                                const choice = prompt(`Resolve conflict: "${conf.title}". Enter confirmed value:`, '2008-08-08');
                                if (choice) resolveConflict(conf.id, choice);
                              }}
                              className="px-2.5 py-1 rounded bg-cyan-950/60 border border-cyan-500/40 text-[10px] text-cyan-300 hover:bg-cyan-900/40 transition-colors"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Import Button */}
              <button
                onClick={handleExecuteImport}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
              >
                <Layers className="w-4 h-4" />
                Execute Migration (Upsert with Stable IDs)
              </button>
            </div>
          )}

          {/* Success Result Report */}
          {importResult && (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 space-y-3 animate-fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <span className="text-sm font-mono font-bold text-emerald-200">
                  Migration Successfully Applied
                </span>
              </div>
              <p className="text-xs font-mono text-emerald-300/90">{importResult.message}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-emerald-500/20 text-[11px] font-mono text-slate-300">
                <div>Memories: {importResult.importedCounts.memories || 0}</div>
                <div>Weak Topics: {importResult.importedCounts.weakTopics || 0}</div>
                <div>Materials: {importResult.importedCounts.materials || 0}</div>
                <div>Duplicates Skipped: {importResult.skippedDuplicates || 0}</div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-cyan-500/20 bg-slate-950 flex items-center justify-between text-xs font-mono text-slate-500">
          <span>Target Destination: OFFICER OS Active Memory & Mission Center</span>
          <button
            onClick={() => setIsNdaImportModalOpen(false)}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
