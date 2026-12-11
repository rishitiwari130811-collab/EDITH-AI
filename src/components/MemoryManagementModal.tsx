import React, { useState } from 'react';
import { useOfficer } from '../context/OfficerContext';
import { PersonalMemory, MemoryCategory } from '../types';
import { sounds } from '../data/initialData';
import {
  Brain,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Search,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
} from 'lucide-react';

export const MemoryManagementModal: React.FC = () => {
  const {
    isMemoryModalOpen,
    setIsMemoryModalOpen,
    memories,
    addMemory,
    updateMemory,
    deleteMemory,
    toggleMemoryEnabled,
  } = useOfficer();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryCategory>('communication_style');
  const [newContent, setNewContent] = useState('');
  const [newSource, setNewSource] = useState('Cadet Instruction');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  if (!isMemoryModalOpen) return null;

  const categories: { key: string; label: string }[] = [
    { key: 'all', label: 'All Memories' },
    { key: 'communication_style', label: 'Communication' },
    { key: 'study_preferences', label: 'Study & Tutoring' },
    { key: 'long_term_goals', label: 'Goals & Targets' },
    { key: 'commitments_deadlines', label: 'Routine & Schedule' },
    { key: 'ongoing_projects', label: 'Projects & Academy' },
    { key: 'approved_facts', label: 'Verified Facts' },
  ];

  const filteredMemories = memories.filter((mem) => {
    const matchesCat = selectedCategory === 'all' || mem.category === selectedCategory;
    const matchesSearch =
      mem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mem.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleCreateMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    sounds.playSuccess();
    addMemory({
      title: newTitle.trim(),
      category: newCategory,
      content: newContent.trim(),
      source: newSource.trim() || 'Cadet Added',
      enabled: true,
    });

    setNewTitle('');
    setNewContent('');
    setIsAdding(false);
  };

  const startEdit = (m: PersonalMemory) => {
    setEditingId(m.id);
    setEditTitle(m.title);
    setEditContent(m.content);
  };

  const saveEdit = (id: string) => {
    if (editTitle.trim() && editContent.trim()) {
      updateMemory(id, {
        title: editTitle.trim(),
        content: editContent.trim(),
      });
    }
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-3xl max-h-[90vh] bg-slate-950/95 border border-cyan-500/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="p-5 border-b border-cyan-500/20 flex items-center justify-between bg-gradient-to-r from-cyan-950/40 to-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
              <Brain className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-base font-mono font-bold tracking-wider text-cyan-100 uppercase">
                EDITH Personal Memory Vault
              </h2>
              <p className="text-xs text-slate-400">
                Active context and verified facts dynamically injected into E.D.I.T.H.&apos;s reasoning core
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsMemoryModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action & Filter Bar */}
        <div className="p-4 border-b border-cyan-500/10 space-y-3 bg-slate-900/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search memories, preferences, and verified facts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-950/80 border border-slate-800 focus:border-cyan-500/50 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            <button
              onClick={() => setIsAdding(!isAdding)}
              className="py-1.5 px-3 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 text-xs font-mono font-medium flex items-center gap-1.5 shrink-0 transition-all"
            >
              <Plus className="w-3.5 h-3.5 text-cyan-400" />
              {isAdding ? 'Cancel' : 'Add New Memory'}
            </button>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono whitespace-nowrap transition-all border ${
                  selectedCategory === cat.key
                    ? 'bg-cyan-950/80 border-cyan-500/60 text-cyan-200 shadow-sm'
                    : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Add Memory Form */}
        {isAdding && (
          <form
            onSubmit={handleCreateMemory}
            className="p-4 bg-slate-900/70 border-b border-cyan-500/20 space-y-3 animate-fade-in"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Commerce Analogy for Limits"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full text-xs font-mono bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as MemoryCategory)}
                  className="w-full text-xs font-mono bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="communication_style">Communication Style</option>
                  <option value="study_preferences">Study Preferences</option>
                  <option value="long_term_goals">Long-term Goals</option>
                  <option value="commitments_deadlines">Commitments & Deadlines</option>
                  <option value="ongoing_projects">Ongoing Projects</option>
                  <option value="approved_facts">Approved Facts</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase">
                Content (Behavior Rule or Fact)
              </label>
              <textarea
                placeholder="What should EDITH know and enforce?"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="w-full h-20 text-xs font-mono bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <input
                type="text"
                placeholder="Source reference (e.g. Cadet Instruction)"
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
                className="w-1/2 text-xs font-mono bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-400 focus:outline-none"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1 rounded-lg text-xs font-mono text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1 rounded-lg bg-cyan-500 text-slate-950 font-mono text-xs font-semibold hover:bg-cyan-400 transition-colors"
                >
                  Save to EDITH
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Memory List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 custom-scrollbar">
          {filteredMemories.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs font-mono">
              No memories found in this category.
            </div>
          ) : (
            filteredMemories.map((mem) => {
              const isEditing = editingId === mem.id;

              return (
                <div
                  key={mem.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    mem.enabled
                      ? 'bg-slate-900/60 border-cyan-500/30'
                      : 'bg-slate-950/40 border-slate-800/80 opacity-60'
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full text-xs font-mono bg-slate-950 border border-cyan-500/60 rounded px-2 py-1 text-white"
                      />
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full h-16 text-xs font-mono bg-slate-950 border border-cyan-500/60 rounded p-2 text-white"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-2.5 py-1 rounded text-[11px] font-mono text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => saveEdit(mem.id)}
                          className="px-3 py-1 rounded bg-cyan-500 text-slate-950 text-[11px] font-mono font-semibold"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-semibold text-cyan-200">
                            {mem.title}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/60">
                            {mem.category.replace('_', ' ')}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {/* Toggle Active status */}
                          <button
                            onClick={() => toggleMemoryEnabled(mem.id)}
                            title={mem.enabled ? 'Disable memory' : 'Enable memory'}
                            className="p-1 text-cyan-400 hover:text-cyan-300 transition-colors"
                          >
                            {mem.enabled ? (
                              <ToggleRight className="w-5 h-5 text-emerald-400" />
                            ) : (
                              <ToggleLeft className="w-5 h-5 text-slate-600" />
                            )}
                          </button>

                          <button
                            onClick={() => startEdit(mem)}
                            className="p-1 text-slate-400 hover:text-cyan-300 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              if (window.confirm('Delete this memory record?')) {
                                deleteMemory(mem.id);
                              }
                            }}
                            className="p-1 text-slate-400 hover:text-rose-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs font-mono text-slate-300 leading-relaxed">
                        {mem.content}
                      </p>

                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[10px] font-mono text-slate-500">
                        <span>Source: {mem.source}</span>
                        <span className={mem.enabled ? 'text-emerald-400' : 'text-slate-500'}>
                          {mem.enabled ? '• Injected into EDITH context' : '• Inactive'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-cyan-500/20 bg-slate-950 flex items-center justify-between text-xs font-mono text-slate-500">
          <span>{memories.filter((m) => m.enabled).length} of {memories.length} memories actively transmitted to Gemini</span>
          <button
            onClick={() => setIsMemoryModalOpen(false)}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
