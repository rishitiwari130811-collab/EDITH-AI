import React, { useState } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { sounds } from '../../data/initialData';
import { SyllabusTopic, MasteryState, EdithMode } from '../../types';
import { EdithPortrait } from '../EdithPortrait';
import { AIOrb } from '../AIOrb';
import { ConversationDrawer } from '../ConversationDrawer';
import { KnowledgeCoreWorkspace } from '../KnowledgeCoreWorkspace';
import {
  Sparkles,
  Lightbulb,
  Send,
  Coffee,
  GraduationCap,
  AlertTriangle,
  UserCheck,
  Eye,
  MessageSquare,
  Brain,
  BookOpen,
  Pin,
  Upload,
} from 'lucide-react';

export const AcademyView: React.FC = () => {
  const {
    syllabus,
    updateTopicStatus,
    profile,
    conversations,
    currentConversationId,
    messages,
    addMessageToCurrentConversation,
    updateConversationMessage,
    memories,
    weakTopics,
    goals,
    activeStudyDocument,
    setIsMemoryModalOpen,
    setIsLibraryModalOpen,
    openEdithOverlay,
    coachingKits,
    activeCoachingKitId,
    setIsCoachingUploadOpen,
  } = useOfficer();

  const [selectedTopic, setSelectedTopic] = useState<SyllabusTopic>(syllabus[0]);
  const [edithMode, setEdithMode] = useState<EdithMode>('study_mode');
  const [userChatInput, setUserChatInput] = useState<string>('');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [showPortrait, setShowPortrait] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const activeConv = conversations.find((c) => c.id === currentConversationId);
  const activeCoachingKit =
    coachingKits.find((k) => k.id === activeCoachingKitId) || coachingKits[0];

  const handleSelectTopic = (top: SyllabusTopic) => {
    sounds.playClick();
    setSelectedTopic(top);
    setEdithMode('study_mode');
    setShowHint(false);
    setShowPortrait(false);

    addMessageToCurrentConversation({
      role: 'assistant',
      content: `Switched into Study Mode: ${top.title}.\n💡 Commerce Parallel: "${top.commercePrerequisite}".\n\nNo memorizing blind formulas, Rishi. Let's start from Step 1: Tell me your current intuition on this, or type "teach from zero" to derive it from absolute fundamentals.`,
      status: 'received',
    });
  };

  const handleSendChat = async (directText?: string) => {
    const cadetMsg = (directText || userChatInput).trim();
    if (!cadetMsg || isAiLoading) return;

    sounds.playClick();
    setUserChatInput('');

    addMessageToCurrentConversation({
      role: 'user',
      content: cadetMsg,
      status: 'sent',
    });

    const placeholder = addMessageToCurrentConversation({
      role: 'assistant',
      content: '',
      status: 'streaming',
    });

    setIsAiLoading(true);

    try {
      const { streamEdithResponse } = await import('../../services/edithProvider');
      const activeMemories = memories.filter((m) => m.enabled);

      // Ground in activeStudyDocument OR the currently open CoachingNoteKit
      const groundedDocPayload = activeStudyDocument
        ? {
            title: activeStudyDocument.title,
            text: activeStudyDocument.extractedText || activeStudyDocument.notes || '',
          }
        : activeCoachingKit
        ? {
            title: activeCoachingKit.title,
            text: `[LAYER A ORIGINAL CLASS NOTES]\n${activeCoachingKit.layerA.rawCombinedText}\n\n[LAYER B ORGANIZED SECTIONS]\n${activeCoachingKit.layerB.sections
              .map((s) => `${s.title}:\n${s.content}`)
              .join('\n\n')}`,
          }
        : null;

      const result = await streamEdithResponse({
        userMessage: cadetMsg,
        conversationMessages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        tools: {
          webSearch: false,
          thinkDeeper: false,
          studyMode: edithMode === 'study_mode',
          voiceResponseEnabled: false,
        },
        userName: profile.name || 'Rishi',
        language: profile.language,
        background: profile.background,
        activeTabContext: 'ai_academy',
        topic: activeCoachingKit?.classification.chapter || selectedTopic.title,
        subject: activeCoachingKit?.classification.subject || selectedTopic.subject,
        memories: activeMemories,
        weakTopics,
        activeGoals: goals,
        attachedDocument: groundedDocPayload,
        onDelta: (_piece, accumulated) => {
          updateConversationMessage(placeholder.id, {
            content: accumulated,
            status: 'streaming',
          });
        },
      });

      updateConversationMessage(placeholder.id, {
        content: result.text || 'Response complete.',
        status: 'received',
        citations: result.citations.length > 0 ? result.citations : undefined,
        telemetry: result.telemetry,
      });
    } catch {
      updateConversationMessage(placeholder.id, {
        content: 'Unable to complete response right now. Please try again.',
        status: 'error',
      });
    } finally {
      setIsAiLoading(false);
      sounds.playSuccess();
    }
  };

  const handleMarkMastery = (status: MasteryState) => {
    sounds.playCompleteChime();
    updateTopicStatus(selectedTopic.id, status);
    setSelectedTopic((prev) => ({ ...prev, status }));
  };

  return (
    <div className="space-y-6 pb-28 animate-fade-in text-[#211F28]">
      {/* Primary Header & Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-[#D8CEF8]/60">
        <div>
          <div className="flex items-center space-x-2 text-[11px] font-mono font-semibold text-[#7857DE]">
            <span className="tracking-wider uppercase">MISSION OFFICER · KNOWLEDGE CORE</span>
            <span className="text-[#777382]">·</span>
            <span className="text-[#777382]">EVERY CLASS BECOMES A LEARNING RESOURCE</span>
          </div>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#211F28] tracking-tight mt-1">
            Academy & Daily Coaching Notes Engine
          </h1>
          <p className="text-xs text-[#777382] mt-0.5">
            Upload your daily coaching notes for 3-layer structured study kits, language switching, YouTube lessons, and grounded AI tutoring.
          </p>
        </div>

        {/* Top Control Bar: Upload Class Notes, EDITH Overlay, History, Memory, Grounding */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              sounds.playClick();
              setIsCoachingUploadOpen(true);
            }}
            data-testid="academy-upload-notes-btn"
            className="px-4 py-2 rounded-xl bg-[#7857DE] hover:bg-[#6645C9] text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Class Notes</span>
          </button>

          <button
            onClick={() => openEdithOverlay()}
            className="px-3.5 py-2 rounded-xl bg-[#19171E] hover:bg-black text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#28C8E8]" />
            <span>EDITH Voice & Chat</span>
          </button>

          {/* Conversation History Drawer Button */}
          <button
            onClick={() => {
              sounds.playClick();
              setIsDrawerOpen(true);
            }}
            className="px-3 py-2 rounded-xl border border-[#D8CEF8] bg-[#FFFEFF] hover:bg-[#F3EFFF] text-[#211F28] text-xs font-medium flex items-center gap-1.5 transition-all shadow-xs"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#7857DE]" />
            <span>Sessions ({conversations.length})</span>
          </button>

          {/* Personal Memory Manager Button */}
          <button
            onClick={() => {
              sounds.playClick();
              setIsMemoryModalOpen(true);
            }}
            className="px-3 py-2 rounded-xl border border-[#D8CEF8] bg-[#FFFEFF] hover:bg-[#F3EFFF] text-[#211F28] text-xs font-medium flex items-center gap-1.5 transition-all shadow-xs"
          >
            <Brain className="w-3.5 h-3.5 text-[#B9A4F5]" />
            <span>Memory ({memories.filter((m) => m.enabled).length})</span>
          </button>

          {/* Study Library & Document Grounding Button */}
          <button
            onClick={() => {
              sounds.playClick();
              setIsLibraryModalOpen(true);
            }}
            className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all shadow-xs ${
              activeStudyDocument
                ? 'bg-[#CFF3E7] border-[#9DE6D0] text-[#0A4D3C]'
                : 'bg-[#FFFEFF] border-[#D8CEF8] text-[#777382] hover:text-[#211F28]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#7857DE]" />
            <span>
              {activeStudyDocument ? `Grounded: ${activeStudyDocument.title.slice(0, 14)}...` : 'Library'}
            </span>
          </button>

          {/* Mode Switcher */}
          <div className="flex bg-[#FFFEFF] p-1 rounded-full border border-[#D8CEF8] text-xs shadow-xs">
            <button
              onClick={() => {
                sounds.playClick();
                setEdithMode('free_time');
              }}
              className={`px-3 py-1 rounded-full font-medium transition flex items-center space-x-1 ${
                edithMode === 'free_time'
                  ? 'bg-[#19171E] text-white shadow-xs'
                  : 'text-[#777382] hover:text-[#211F28]'
              }`}
            >
              <Coffee className="w-3 h-3" />
              <span>Free Time</span>
            </button>

            <button
              onClick={() => {
                sounds.playClick();
                setEdithMode('study_mode');
              }}
              className={`px-3 py-1 rounded-full font-medium transition flex items-center space-x-1 ${
                edithMode === 'study_mode'
                  ? 'bg-[#7857DE] text-white shadow-xs'
                  : 'text-[#777382] hover:text-[#211F28]'
              }`}
            >
              <GraduationCap className="w-3 h-3" />
              <span>Study</span>
            </button>

            <button
              onClick={() => {
                sounds.playClick();
                setEdithMode('urgent');
              }}
              className={`px-3 py-1 rounded-full font-medium transition flex items-center space-x-1 ${
                edithMode === 'urgent'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-[#777382] hover:text-[#211F28]'
              }`}
            >
              <AlertTriangle className="w-3 h-3" />
              <span>Urgent</span>
            </button>
          </div>

          {/* Toggle Portrait Feed Button */}
          <button
            onClick={() => {
              sounds.playClick();
              setShowPortrait(!showPortrait);
            }}
            className={`px-3 py-1.5 rounded-full border text-xs font-medium flex items-center space-x-1 transition shadow-xs ${
              showPortrait
                ? 'bg-[#19171E] text-white border-transparent'
                : 'bg-[#FFFEFF] border-[#D8CEF8] text-[#777382] hover:text-[#211F28]'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-[#28C8E8]" />
            <span>Portrait</span>
          </button>
        </div>
      </div>

      {/* Knowledge Core: Daily Coaching Notes 3-Layer System */}
      <KnowledgeCoreWorkspace
        onAskEdithAboutKit={(prompt) => handleSendChat(prompt)}
      />

      {/* Main Grid: Syllabus Topics (left) & Chat Interface with EDITH (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Topics & Syllabus Explorer (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Visual Portrait Card (when visible) */}
          {showPortrait && (
            <div className="bg-[#FFFEFF] rounded-[28px] p-4 border border-[#EBE4FA] shadow-[0_8px_30px_rgba(185,164,245,0.2)] space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-[#7857DE] uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#28C8E8] animate-pulse" />
                  OPTIC SENSOR FEED
                </span>
                <span className="text-[10px] text-[#777382]">ENGAGED</span>
              </div>
              <div className="flex justify-center">
                <EdithPortrait compact={true} onDismiss={() => setShowPortrait(false)} />
              </div>
              <p className="text-center font-serif text-xs text-[#211F28] italic">
                &ldquo;Observant and composed, Rishi. What do you need, Dear?&rdquo;
              </p>
            </div>
          )}

          {/* Grounding Status Card */}
          {activeStudyDocument && (
            <div className="p-3.5 rounded-[22px] bg-[#CFF3E7]/60 border border-[#9DE6D0] space-y-1.5 text-xs text-[#0A4D3C]">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <Pin className="w-3.5 h-3.5 text-[#0A4D3C]" /> Grounded Document
                </span>
                <button
                  onClick={() => setIsLibraryModalOpen(true)}
                  className="text-[10px] text-[#0A4D3C] underline hover:opacity-80"
                >
                  Change
                </button>
              </div>
              <p className="font-medium text-[#0A4D3C] truncate">
                {activeStudyDocument.title}
              </p>
              <p className="text-[11px] text-[#0A4D3C]/80">
                EDITH verifies formulas directly against this source.
              </p>
            </div>
          )}

          {/* Syllabus Topics Card */}
          <div className="bg-[#FFFEFF] rounded-[28px] border border-[#EBE4FA] shadow-[0_4px_20px_rgba(185,164,245,0.12)] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#F3EFFF]">
              <div className="flex items-center space-x-2">
                <GraduationCap className="w-4 h-4 text-[#7857DE]" />
                <h2 className="font-serif font-bold text-sm text-[#211F28]">
                  NDA Syllabus Tracker
                </h2>
              </div>
              <span className="text-[10px] text-[#777382] font-medium">
                {syllabus.filter((s) => s.status === 'mastered').length} of {syllabus.length} Mastered
              </span>
            </div>

            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {syllabus.map((top) => {
                const isSelected = selectedTopic.id === top.id;
                return (
                  <div
                    key={top.id}
                    onClick={() => handleSelectTopic(top)}
                    className={`p-3.5 rounded-[20px] border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#F3EFFF] border-[#B9A4F5] shadow-xs'
                        : 'bg-[#FFFEFF] border-[#EBE4FA] hover:bg-[#FAF8FF]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-[#211F28] line-clamp-1">
                        {top.title}
                      </span>
                      <span className="text-[10px] text-[#777382] font-medium shrink-0">
                        {top.status === 'mastered' ? 'Mastered' : top.status === 'needs_revision' ? 'Revision' : 'In Progress'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#777382] mt-1 line-clamp-1">
                      {top.commercePrerequisite}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Active Interactive Chat with EDITH (8 cols) */}
        <div className="lg:col-span-8 bg-[#FFFEFF] rounded-[32px] border border-[#EBE4FA] shadow-[0_12px_40px_rgba(185,164,245,0.18)] flex flex-col h-[680px] overflow-hidden relative">
          {/* Chat Window Header */}
          <div className="px-5 py-3.5 bg-[#FAF8FF] border-b border-[#EBE4FA] flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <span className="w-2 h-2 rounded-full bg-[#28C8E8] shadow-[0_0_8px_#28c8e8]" />
              <div>
                <span className="text-xs font-semibold text-[#211F28] block">
                  {activeConv?.title || 'Tactical Sync & NDA I 2027 Strategy'}
                </span>
                <span className="text-[10px] text-[#777382]">
                  {edithMode === 'free_time'
                    ? 'Free Time · Casual flow & creative exploration'
                    : edithMode === 'study_mode'
                    ? `Study Mode · ${selectedTopic.title}`
                    : 'Urgent Problem Solving'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {edithMode === 'study_mode' && (
                <select
                  value={selectedTopic.status}
                  onChange={(e) => handleMarkMastery(e.target.value as MasteryState)}
                  className="bg-[#FFFEFF] border border-[#D8CEF8] rounded-full px-3 py-1 text-xs text-[#211F28] focus:outline-none shadow-xs font-medium"
                >
                  <option value="not_started">Not Started</option>
                  <option value="learning">Learning</option>
                  <option value="practising">Practising</option>
                  <option value="needs_revision">Needs Revision</option>
                  <option value="mastered">Mastered</option>
                </select>
              )}
            </div>
          </div>

          {/* Commerce Intuition Banner (When in Study Mode) */}
          {edithMode === 'study_mode' && (
            <div className="bg-[#F7E7B2]/40 px-4 py-2 border-b border-[#F0DFA2] text-xs text-[#634E0A] flex items-center space-x-2.5">
              <Lightbulb className="w-4 h-4 text-[#8C6D0F] shrink-0" />
              <span className="leading-snug">
                <strong>Commerce Grounding:</strong> {selectedTopic.commercePrerequisite}
              </span>
            </div>
          )}

          {/* Quick Starter Chips */}
          <div className="px-4 py-2.5 bg-[#FAF8FF] border-b border-[#EBE4FA] flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[10px] font-medium text-[#777382]">Suggested:</span>
            {[
              { label: 'Say "Hey"', text: 'Hey' },
              { label: 'Show portrait', text: 'Show me your portrait' },
              { label: 'Teach Logarithms', text: 'Teach me Logarithms from basics with commerce analogies.' },
              { label: 'Sets & Venn PYQ', text: 'Give me a diagnostic question on Sets and Venn diagrams.' },
              { label: 'NDA 1 2027 Plan', text: 'Review my NDA 1 2027 target and weak topics summary.' },
            ].map((quick, idx) => (
              <button
                key={idx}
                onClick={() => handleSendChat(quick.text)}
                className="px-3 py-1 rounded-full bg-[#FFFEFF] hover:bg-[#F3EFFF] border border-[#D8CEF8] text-[11px] text-[#211F28] transition shadow-xs"
              >
                {quick.label}
              </button>
            ))}
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                {/* English Correction Coaching Card (if present on assistant message) */}
                {msg.englishCorrection && (
                  <div className="max-w-[90%] sm:max-w-[82%] mb-2 p-3.5 rounded-[20px] bg-[#F7E7B2]/60 border border-[#F0DFA2] text-xs space-y-1.5 text-[#634E0A]">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold uppercase tracking-wider flex items-center gap-1 text-[#8C6D0F]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8C6D0F]" />
                        English Grammar Coaching
                      </span>
                      <span className="font-bold text-[#634E0A]">
                        Accuracy: {msg.englishCorrection.accuracyPercent}%
                      </span>
                    </div>

                    <div>
                      <span className="line-through text-rose-700 mr-1.5">
                        &quot;{msg.englishCorrection.original}&quot;
                      </span>
                      →{' '}
                      <span className="font-semibold text-emerald-800">
                        &quot;{msg.englishCorrection.corrected}&quot;
                      </span>
                    </div>

                    {msg.englishCorrection.explanation && (
                      <p className="text-[11px] text-[#7A6216] italic">
                        {msg.englishCorrection.explanation}
                      </p>
                    )}
                  </div>
                )}

                <div
                  className={`max-w-[90%] sm:max-w-[82%] p-4 rounded-[24px] text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-xs transition-all ${
                    msg.role === 'user'
                      ? 'bg-[#19171E] text-white rounded-tr-xs'
                      : 'bg-[#F3EFFF] text-[#211F28] border border-[#E0D8F7] rounded-tl-xs'
                  }`}
                >
                  {msg.content}
                </div>

                <div className="flex items-center space-x-1.5 text-[10px] text-[#777382] mt-1 px-1">
                  {msg.role === 'user' ? (
                    <>
                      <UserCheck className="w-3 h-3 text-[#7857DE]" />
                      <span>Rishi</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 text-[#28C8E8]" />
                      <span className="font-medium text-[#7857DE]">E.D.I.T.H.</span>
                    </>
                  )}
                  <span>·</span>
                  <span>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            ))}

            {isAiLoading && (
              <div className="flex items-center space-x-3 text-xs text-[#211F28] p-3 rounded-2xl bg-[#F3EFFF] border border-[#E0D8F7] w-fit">
                <AIOrb size="sm" isThinking={true} />
                <span className="font-medium text-[#7857DE]">E.D.I.T.H. synthesizing answer...</span>
              </div>
            )}
          </div>

          {/* Hint Drawer */}
          {showHint && (
            <div className="p-3 bg-[#F7E7B2]/50 border-t border-[#F0DFA2] text-xs text-[#634E0A] flex items-start space-x-2.5">
              <Lightbulb className="w-4 h-4 shrink-0 text-[#8C6D0F] mt-0.5" />
              <div>
                <span className="font-bold">E.D.I.T.H. HINT: </span>
                Recall that tan A = sin A / cos A. In any right-angled triangle, Pythagoras theorem states: Hypotenuse² = Base² + Perpendicular². Never jump to quadratic formula without first checking if factoring is possible.
              </div>
            </div>
          )}

          {/* Input & Action Bar */}
          <div className="p-3.5 sm:p-4 bg-[#FAF8FF] border-t border-[#EBE4FA] space-y-2">
            <div className="flex space-x-2">
              <input
                type="text"
                value={userChatInput}
                onChange={(e) => setUserChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder={
                  edithMode === 'free_time'
                    ? "Talk to E.D.I.T.H. (e.g. 'Hey', ideas, questions, projects)..."
                    : profile.language === 'Hinglish'
                    ? "Apna reasoning ya step-by-step answer yahan likhein..."
                    : "Type your step-by-step reasoning or answer here..."
                }
                className="flex-1 bg-[#FFFEFF] border border-[#D8CEF8] rounded-full px-4 py-2.5 text-xs sm:text-sm text-[#211F28] placeholder-[#777382] focus:outline-none focus:border-[#7857DE] focus:ring-1 focus:ring-[#7857DE]"
              />
              <button
                type="button"
                disabled={isAiLoading || !userChatInput.trim()}
                onClick={() => handleSendChat()}
                className="px-5 py-2.5 bg-[#19171E] hover:bg-black text-white text-xs font-semibold rounded-full transition flex items-center space-x-1.5 disabled:opacity-40 active:scale-95 shadow-sm"
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5 text-[#28C8E8]" />
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] pt-1">
              <button
                type="button"
                onClick={() => setShowHint(!showHint)}
                className="text-[#7857DE] hover:underline flex items-center space-x-1 font-medium"
              >
                <Lightbulb className="w-3.5 h-3.5 text-[#8C6D0F]" />
                <span>{showHint ? 'Hide Hint' : 'Show Conceptual Hint'}</span>
              </button>

              <div className="flex items-center space-x-2 text-[11px] text-[#777382]">
                <span>{profile.language}</span>
                <span>·</span>
                <span className="text-[#7857DE] font-medium capitalize">{edithMode.replace('_', ' ')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Persistent Conversation Drawer */}
      <ConversationDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </div>
  );
};
