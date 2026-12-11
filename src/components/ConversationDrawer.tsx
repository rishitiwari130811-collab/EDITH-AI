import React, { useState } from 'react';
import { useOfficer } from '../context/OfficerContext';
import { sounds } from '../data/initialData';
import { EdithMode } from '../types';
import {
  MessageSquare,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Search,
  Sparkles,
  BookOpen,
  AlertTriangle,
  Clock,
} from 'lucide-react';

interface ConversationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConversationDrawer: React.FC<ConversationDrawerProps> = ({ isOpen, onClose }) => {
  const {
    conversations,
    allMessages,
    currentConversationId,
    startNewChatSession,
    switchConversation,
    renameConversation,
    deleteConversation,
    setEdithOverlayMode,
  } = useOfficer();

  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [newChatMode, setNewChatMode] = useState<EdithMode>('free_time');

  if (!isOpen) return null;

  const qLower = searchQuery.toLowerCase().trim();
  const filtered = conversations.filter((c) => {
    if (!qLower) return true;
    const titleMatch = c.title.toLowerCase().includes(qLower);
    const msgs = allMessages[c.id] || [];
    const bodyMatch = msgs.some((m) => m.content.toLowerCase().includes(qLower));
    return titleMatch || bodyMatch;
  });

  const handleStartRename = (id: string, current: string) => {
    setEditingId(id);
    setEditingTitle(current);
  };

  const handleSaveRename = (id: string) => {
    if (editingTitle.trim()) {
      renameConversation(id, editingTitle.trim());
    }
    setEditingId(null);
  };

  const handleCreateNew = () => {
    sounds.playClick();
    startNewChatSession(undefined, newChatMode);
    setEdithOverlayMode('chat');
    onClose();
  };

  const getModeIcon = (mode: EdithMode) => {
    switch (mode) {
      case 'study_mode':
        return <BookOpen className="w-3.5 h-3.5 text-cyan-400" />;
      case 'urgent':
        return <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-teal-400" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex bg-black/75 backdrop-blur-md animate-fade-in"
      data-testid="edith-history-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="EDITH Conversation History Vault"
    >
      <div className="w-full max-w-md h-full bg-slate-950/95 border-r border-cyan-500/30 flex flex-col shadow-2xl relative">
        {/* Header */}
        <div className="p-5 border-b border-cyan-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-mono text-sm font-semibold tracking-wider text-cyan-100 uppercase">
                EDITH Session Vault
              </h3>
              <p
                className="text-[11px] text-slate-400"
                data-testid="history-saved-count"
              >
                {conversations.length} persistent conversations saved
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close History Drawer"
            data-testid="close-history-drawer-btn"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Bar: New Chat & Mode Selector */}
        <div className="p-4 border-b border-cyan-500/10 space-y-3 bg-slate-900/40">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setNewChatMode('free_time')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-mono border transition-all flex items-center justify-center gap-1.5 ${
                newChatMode === 'free_time'
                  ? 'bg-teal-950/60 border-teal-500/50 text-teal-200'
                  : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3 h-3 text-teal-400" /> Free Time
            </button>
            <button
              onClick={() => setNewChatMode('study_mode')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-mono border transition-all flex items-center justify-center gap-1.5 ${
                newChatMode === 'study_mode'
                  ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-200'
                  : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3 h-3 text-cyan-400" /> Study Mode
            </button>
            <button
              onClick={() => setNewChatMode('urgent')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-mono border transition-all flex items-center justify-center gap-1.5 ${
                newChatMode === 'urgent'
                  ? 'bg-amber-950/60 border-amber-500/50 text-amber-200'
                  : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <AlertTriangle className="w-3 h-3 text-amber-400" /> Urgent
            </button>
          </div>

          <button
            onClick={handleCreateNew}
            data-testid="drawer-new-chat-btn"
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500/20 to-teal-500/20 hover:from-cyan-500/30 hover:to-teal-500/30 border border-cyan-500/40 text-cyan-100 font-mono text-xs font-medium flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-950/50"
          >
            <Plus className="w-4 h-4 text-cyan-400" />
            Start New Chat (Save Current to History)
          </button>

          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search conversation history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-900/80 border border-slate-800 focus:border-cyan-500/50 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Sessions List */}
        <div
          className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar"
          data-testid="history-conversation-list"
        >
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs font-mono">
              No matching conversations found.
            </div>
          ) : (
            filtered.map((conv) => {
              const isActive = conv.id === currentConversationId;
              const isEditing = editingId === conv.id;
              const convMsgs = allMessages[conv.id] || [];
              const lastUserOrAssistantMsg =
                [...convMsgs]
                  .reverse()
                  .find((m) => m.content && m.content.trim().length > 0) || null;

              return (
                <div
                  key={conv.id}
                  data-testid={`history-item-${conv.id}`}
                  onClick={() => {
                    if (!isEditing) {
                      switchConversation(conv.id);
                      setEdithOverlayMode('chat');
                      onClose();
                    }
                  }}
                  className={`group relative p-3 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-cyan-950/40 border-cyan-500/50 shadow-md shadow-cyan-950/40'
                      : 'bg-slate-900/30 border-slate-800/80 hover:bg-slate-900/70 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 flex-1 min-w-0">
                      <div className="mt-0.5 p-1 rounded-md bg-slate-800/80 border border-slate-700/60 shrink-0">
                        {getModeIcon(conv.mode)}
                      </div>

                      <div className="flex-1 min-w-0">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveRename(conv.id);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                              className="w-full text-xs font-mono bg-slate-950 border border-cyan-500/60 rounded px-2 py-1 text-white focus:outline-none"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveRename(conv.id)}
                              className="p-1 rounded bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="p-1 rounded bg-slate-800 text-slate-400 hover:bg-slate-700"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 min-w-0">
                              <h4
                                className={`text-xs font-mono font-medium truncate ${
                                  isActive ? 'text-cyan-200' : 'text-slate-200'
                                }`}
                              >
                                {conv.title}
                              </h4>
                              <span
                                className={`shrink-0 text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border ${
                                  isActive
                                    ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                                    : 'bg-slate-800/80 border-slate-700 text-slate-400'
                                }`}
                              >
                                {isActive ? 'Active' : 'Saved'}
                              </span>
                            </div>
                            {lastUserOrAssistantMsg && (
                              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                {lastUserOrAssistantMsg.role === 'user' ? 'You: ' : 'EDITH: '}
                                {lastUserOrAssistantMsg.content}
                              </p>
                            )}
                            <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-500 font-mono">
                              <span className="flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" />
                                {new Date(conv.updatedAt).toLocaleDateString([], {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </span>
                              <span>{convMsgs.length || conv.messageCount || 1} messages</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {!isEditing && (
                      <div
                        className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => handleStartRename(conv.id, conv.title)}
                          title="Rename conversation"
                          className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteConversation(conv.id)}
                          title="Delete conversation"
                          className="p-1 rounded hover:bg-rose-950/50 text-slate-400 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-cyan-500/20 bg-slate-950/80 text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>All previous chats auto-archived</span>
          <span className="text-cyan-400 font-semibold">EDITH CORE V2</span>
        </div>
      </div>

      {/* Backdrop click to close */}
      <div className="flex-1" onClick={onClose} />
    </div>
  );
};

