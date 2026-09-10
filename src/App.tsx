/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Download, 
  Trash2, 
  Loader2, 
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Clock,
  Zap,
  Box,
  FileJson,
  ChevronUp,
  ChevronDown,
  Edit3,
  Video,
  Sparkles,
  RefreshCw,
  FileDown,
  Timer,
  Copy,
  Check,
  Play,
  Square,
  RotateCcw,
  Youtube,
  Film,
  Languages
} from 'lucide-react';
import JSZip from 'jszip';
import { 
  ImageStyle, 
  ProjectState, 
  ImagePrompt,
  PackagingInputs,
  PackagingResult
} from './types';
import { 
  generateImagePrompts, 
  generateTimestampedImagePrompts,
  generateCharacterAndStyle,
  extractSpokenScript,
  detectLanguage,
  extractPackagingInputsFromScript,
  generateThumbnailAndPackaging,
  GeneratedBatchItem
} from './services/aiService';
import { DEFAULT_PACKAGING_INPUTS } from './services/packagingPresets';
import { PackagingStudio } from './components/PackagingStudio';
import { 
  cn, 
  estimateDuration, 
  downloadFile,
  parseTimestampedScript,
  calculateBeatsCount,
} from './lib/utils';
import { saveProject, loadProject, clearProject, exportProject, importProject } from './lib/persistence';

const INITIAL_PROJECT_STATE: ProjectState = {
  text: '',
  language: 'Auto Detect',
  imageStyle: ImageStyle.STICKMAN,
  isGenerating: false,
  durationEstimate: 0,
  imagePrompts: [],
  hasGeneratedPrompts: false,
  customDuration: undefined,
  sceneTiming: 5,
  targetBeatCount: undefined,
  batchSize: 50,
  minBeatDuration: 0,
  isAlreadyCleaned: true,
  scriptMode: 'standard',
  activeTab: 'storyboard',
  packagingInputs: DEFAULT_PACKAGING_INPUTS,
  packagingResult: undefined,
  isGeneratingPackaging: false
};

export default function App() {
  const [state, setState] = useState<ProjectState>(INITIAL_PROJECT_STATE);

  const [currentStep, setCurrentStep] = useState<string>('idle'); // idle, generating-voice, generating-prompts, finished
  const [progress, setProgress] = useState(0);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('saved');
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetToast, setResetToast] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isResettingRef = useRef(false);

  const copyPrompt = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPromptId(id);
    setTimeout(() => setCopiedPromptId(null), 2000);
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  };

  // Load project on mount
  useEffect(() => {
    const init = async () => {
      const saved = await loadProject();
      if (saved) {
        setState(prev => ({
          ...prev,
          ...saved
        }));
      }
    };
    init();
  }, []);

  // Update duration estimate when text changes
  useEffect(() => {
    setState(prev => ({
      ...prev,
      durationEstimate: estimateDuration(state.text)
    }));
  }, [state.text]);

  // Autosave useEffect
  useEffect(() => {
    if (state.isGenerating) return;
    if (isResettingRef.current) {
      isResettingRef.current = false;
      return;
    }
    // Don't clutter localStorage if project is completely blank
    if (!state.text.trim() && state.imagePrompts.length === 0 && !state.packagingResult) {
      setSaveStatus('idle');
      return;
    }

    const timer = setTimeout(async () => {
      setSaveStatus('saving');
      try {
        await saveProject(state);
        setSaveStatus('saved');
      } catch (e) {
        console.error('Autosave hook error:', e);
        setSaveStatus('error');
      }
    }, 2000); // 2 second debounce

    return () => clearTimeout(timer);
  }, [state]);

  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const beatCalc = calculateBeatsCount(
    state.text,
    state.scriptMode || 'standard',
    state.sceneTiming,
    state.customDuration,
    state.targetBeatCount,
    state.minBeatDuration ?? 0
  );

  const handleResetSession = async () => {
    stopGeneration();
    isResettingRef.current = true;
    try {
      await clearProject();
    } catch (e) {
      console.error('Failed to clear storage:', e);
    }
    setState({ ...INITIAL_PROJECT_STATE });
    setCurrentStep('idle');
    setProgress(0);
    setErrorDetails(null);
    setSaveStatus('idle');
    setShowResetModal(false);
    setResetToast('Session reset and local storage cleared.');
    setTimeout(() => setResetToast(null), 3500);
  };

  const handleManualSave = async () => {
    setSaveStatus('saving');
    try {
      await saveProject(state);
      setSaveStatus('saved');
    } catch (e) {
      setSaveStatus('error');
    }
  };

  const handleExport = async () => {
    await exportProject(state);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const importedState = await importProject(file);
      if (importedState) {
        setState(importedState);
        alert("Project loaded successfully.");
      }
    } catch (err) {
      alert("Failed to load project file.");
    }
    // Reset input
    e.target.value = '';
  };

  const downloadCleanScript = () => {
    if (!state.cleanScript) return;
    const blob = new Blob([state.cleanScript], { type: 'text/plain' });
    downloadFile(URL.createObjectURL(blob), "script.txt");
  };

  const handleBatchArrival = (newBatch: GeneratedBatchItem[]) => {
    setState(prev => {
      const updated = [...prev.imagePrompts];
      for (const item of newBatch) {
        // Priority 1: Direct index match if valid
        if (typeof item.index === 'number' && item.index >= 0 && item.index < updated.length) {
          updated[item.index] = {
            ...updated[item.index],
            timestamp: item.timestamp,
            prompt: item.prompt,
            status: 'completed'
          };
          continue;
        }

        // Priority 2: Match existing slot by timestamp and incomplete status
        const matchIdx = updated.findIndex(p => p.timestamp === item.timestamp && p.status !== 'completed');
        if (matchIdx !== -1) {
          updated[matchIdx] = {
            ...updated[matchIdx],
            prompt: item.prompt,
            status: 'completed'
          };
          continue;
        }

        // Priority 3: Find first slot without prompt or non-completed
        const firstIncomplete = updated.findIndex(p => (!p.prompt || p.prompt.trim() === '') || p.status !== 'completed');
        if (firstIncomplete !== -1) {
          updated[firstIncomplete] = {
            ...updated[firstIncomplete],
            timestamp: item.timestamp,
            prompt: item.prompt,
            status: 'completed'
          };
        }
        // STRICT LOCK: Never push new items into updated. The planned beat count is the absolute ceiling.
      }

      // Mark the next batch of pending items as 'in-progress'
      const completedCount = updated.filter(p => p.status === 'completed' && p.prompt && p.prompt.trim().length > 0).length;
      const batchSize = prev.batchSize || 50;
      for (let k = 0; k < updated.length; k++) {
        if (updated[k].status !== 'completed') {
          if (k >= completedCount && k < completedCount + batchSize) {
            updated[k].status = 'in-progress';
          } else {
            updated[k].status = 'pending';
          }
        }
      }

      return {
        ...prev,
        imagePrompts: updated
      };
    });
  };

  const handleGenerateStoryboard = async () => {
    if (!state.text.trim()) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorDetails(null);
    setCurrentStep('initializing-pipeline');
    setProgress(5);

    const isTimestamped = state.scriptMode === 'timestamped';

    try {
      const styleToUse = state.imageStyle === ImageStyle.CUSTOM ? state.customStyle || 'cinematic' : state.imageStyle;
      
      const scriptTask = (state.isAlreadyCleaned || isTimestamped) ? Promise.resolve(state.text) : extractSpokenScript(state.text);
      const characterTask = generateCharacterAndStyle(state.text, styleToUse, state.language);

      const [cleanScript, charAndStyle] = await Promise.all([
        scriptTask,
        characterTask,
      ]);

      if (controller.signal.aborted) throw new Error("Aborted");
      const { characters, environments, style } = charAndStyle;
      
      setProgress(20);
      setCurrentStep('generating-prompts'); 

      const batchSizeToUse = state.batchSize || 50;
      const minBeatDurationToUse = state.minBeatDuration ?? 0;

      // STRICT PARITY WITH CALCULATED BEATS:
      // Always derive exact beat count from calculateBeatsCount to guarantee 100% parity with UI calculation
      const plannedCalc = calculateBeatsCount(
        state.text,
        state.scriptMode || 'standard',
        state.sceneTiming,
        state.customDuration,
        state.targetBeatCount,
        minBeatDurationToUse
      );

      let estDuration = plannedCalc.duration;
      let initialPrompts: ImagePrompt[] = [];

      if (isTimestamped) {
        const parsedScenes = parseTimestampedScript(cleanScript, minBeatDurationToUse);
        if (parsedScenes.length === 0) {
          throw new Error("No timestamp formats (e.g., [00:03] or 0:05) found. In Timestamped Conversion mode, please ensure each moment starts with a timestamp (like [00:00] or 0:05).");
        }
        estDuration = parsedScenes.length > 0 ? Math.max(...parsedScenes.map(p => p.seconds)) : 0;
        initialPrompts = parsedScenes.map((s, idx) => ({
          id: crypto.randomUUID(),
          timestamp: s.seconds,
          scriptLine: s.text,
          prompt: '',
          status: idx < batchSizeToUse ? 'in-progress' : 'pending'
        }));
      } else {
        const timingToUse = Math.max(1, state.sceneTiming);
        const numImages = plannedCalc.beats;
        
        const allTimestamps = Array.from({ length: numImages }, (_, i) => i * timingToUse);
        const scriptSentences = cleanScript
          .split(/(?<=[.!?])\s+|\n+/)
          .map(s => s.trim())
          .filter(s => s.length > 0);

        initialPrompts = allTimestamps.map((ts, idx) => {
          const startIdx = Math.floor((idx / allTimestamps.length) * scriptSentences.length);
          const endIdx = Math.max(startIdx + 1, Math.floor(((idx + 1) / allTimestamps.length) * scriptSentences.length));
          const line = scriptSentences.slice(startIdx, endIdx).join(' ') || scriptSentences[0] || cleanScript.substring(0, 150);
          return {
            id: crypto.randomUUID(),
            timestamp: ts,
            scriptLine: line,
            prompt: '',
            status: idx < batchSizeToUse ? 'in-progress' : 'pending'
          };
        });
      }

      // Immediately display the storyboard with placeholders and progress
      setState(prev => ({ 
        ...prev, 
        cleanScript,
        durationEstimate: estDuration,
        characters,
        environments,
        stylePrompt: style,
        imagePrompts: initialPrompts,
        hasGeneratedPrompts: true,
        isGenerating: true
      }));

      if (isTimestamped) {
        const parsedScenes = parseTimestampedScript(cleanScript, minBeatDurationToUse);
        await generateTimestampedImagePrompts(
          parsedScenes,
          characters,
          style,
          (p) => setProgress(20 + Math.floor(p * 0.79)),
          environments,
          handleBatchArrival,
          undefined,
          controller.signal,
          batchSizeToUse,
          state.language
        );
      } else {
        await generateImagePrompts(
          cleanScript, 
          estDuration, 
          characters, 
          style, 
          Math.max(1, state.sceneTiming), 
          state.customDuration,
          (p) => setProgress(20 + Math.floor(p * 0.79)),
          environments,
          handleBatchArrival,
          undefined,
          controller.signal,
          batchSizeToUse,
          plannedCalc.beats,
          state.language
        );
      }

      if (controller.signal.aborted) throw new Error("Aborted");

      setState(prev => ({ 
        ...prev, 
        imagePrompts: prev.imagePrompts.map(p => ({
          ...p,
          status: (p.prompt && p.prompt.trim().length > 0) ? 'completed' : p.status
        })),
        isGenerating: false
      }));
      setCurrentStep('finished');
      setProgress(100);
    } catch (error: any) {
      const isAbort = error.message === "Aborted" || error.name === "AbortError";
      if (isAbort) {
        setErrorDetails("Generation stopped by user.");
      } else {
        console.error(error);
        let msg = "Generation Interrupted";
        try {
          const errObj = JSON.parse(error.message);
          if (errObj.error?.message) msg = errObj.error.message;
        } catch {
          msg = error.message || msg;
        }
        setErrorDetails(msg);
      }
      setCurrentStep('error');
      setState(prev => ({
        ...prev,
        isGenerating: false,
        imagePrompts: prev.imagePrompts.map(p => {
          if (p.prompt && p.prompt.trim().length > 0) {
            return { ...p, status: 'completed' as const };
          }
          return { ...p, status: 'pending' as const };
        })
      }));
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleResumeGeneration = async () => {
    if (state.isGenerating) return;

    const completedPrompts = state.imagePrompts.filter(p => p.prompt && p.prompt.trim().length > 0);
    if (completedPrompts.length === state.imagePrompts.length && state.imagePrompts.length > 0) {
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorDetails(null);
    setCurrentStep('generating-prompts');
    
    const batchSizeToUse = state.batchSize || 50;
    const minBeatDurationToUse = state.minBeatDuration ?? 0;

    // Set next batch of prompts to in-progress
    setState(prev => {
      const updated = prev.imagePrompts.map((p, idx) => {
        if (p.prompt && p.prompt.trim().length > 0) {
          return { ...p, status: 'completed' as const };
        }
        if (idx >= completedPrompts.length && idx < completedPrompts.length + batchSizeToUse) {
          return { ...p, status: 'in-progress' as const };
        }
        return { ...p, status: 'pending' as const };
      });
      return {
        ...prev,
        isGenerating: true,
        imagePrompts: updated
      };
    });

    const isTimestamped = state.scriptMode === 'timestamped';
    const scriptToUse = state.cleanScript || state.text;
    const styleToUse = state.imageStyle === ImageStyle.CUSTOM ? state.customStyle || 'cinematic' : state.imageStyle;

    try {
      let characters = state.characters;
      let environments = state.environments;
      let style = state.stylePrompt;

      if (!characters || !environments || !style) {
        const charAndStyle = await generateCharacterAndStyle(scriptToUse, styleToUse, state.language);
        characters = charAndStyle.characters;
        environments = charAndStyle.environments;
        style = charAndStyle.style;
        setState(prev => ({ ...prev, characters, environments, stylePrompt: style }));
      }

      if (controller.signal.aborted) throw new Error("Aborted");

      const existingData = completedPrompts.map((p, idx) => ({ 
        index: idx, 
        timestamp: p.timestamp, 
        prompt: p.prompt 
      }));

      if (isTimestamped) {
        const parsedScenes = parseTimestampedScript(scriptToUse, minBeatDurationToUse);
        await generateTimestampedImagePrompts(
          parsedScenes,
          characters,
          style,
          (p) => setProgress(p),
          environments,
          handleBatchArrival,
          existingData,
          controller.signal,
          batchSizeToUse,
          state.language
        );
      } else {
        const duration = state.customDuration || state.durationEstimate || estimateDuration(scriptToUse, 1.0);
        await generateImagePrompts(
          scriptToUse, 
          duration, 
          characters, 
          style, 
          Math.max(1, state.sceneTiming), 
          state.customDuration,
          (p) => setProgress(p),
          environments,
          handleBatchArrival,
          existingData,
          controller.signal,
          batchSizeToUse,
          state.targetBeatCount || state.imagePrompts.length,
          state.language
        );
      }

      if (controller.signal.aborted) throw new Error("Aborted");

      setState(prev => ({ 
        ...prev, 
        imagePrompts: prev.imagePrompts.map(p => ({
          ...p,
          status: (p.prompt && p.prompt.trim().length > 0) ? 'completed' : p.status
        })),
        isGenerating: false
      }));
      setCurrentStep('finished');
      setProgress(100);
    } catch (error: any) {
      const isAbort = error.message === "Aborted" || error.name === "AbortError";
      if (isAbort) {
        setErrorDetails("Generation stopped by user.");
      } else {
        console.error(error);
        let msg = "Generation Interrupted";
        try {
          const errObj = JSON.parse(error.message);
          if (errObj.error?.message) msg = errObj.error.message;
        } catch {
          msg = error.message || msg;
        }
        setErrorDetails(msg);
      }
      setCurrentStep('error');
      setState(prev => ({
        ...prev,
        isGenerating: false,
        imagePrompts: prev.imagePrompts.map(p => {
          if (p.prompt && p.prompt.trim().length > 0) {
            return { ...p, status: 'completed' as const };
          }
          return { ...p, status: 'pending' as const };
        })
      }));
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleRegeneratePrompts = async () => {
    if (!state.cleanScript || state.isGenerating) return;
    handleGenerateStoryboard();
  };

  const handleGenerate = async () => {
    handleGenerateStoryboard();
  };

  const downloadPrompts = () => {
    const validPrompts = state.imagePrompts.filter(p => p.prompt && p.prompt.trim().length > 0);
    if (!validPrompts.length) return;
    
    let content = "=== PRODUCTION BIBLE: CANONICAL CHARACTER ROSTER ===\n";
    if (state.characters && state.characters.length > 0) {
      state.characters.forEach(c => {
        content += `[CHARACTER: ${c.name.toUpperCase()}]: ${c.appearance}\n`;
        if (c.dressColor) content += `  -> Locked Dress Color: ${c.dressColor}\n`;
        if (c.outfit) content += `  -> Locked Wardrobe: ${c.outfit}\n`;
      });
    } else {
      content += "N/A\n";
    }

    content += "\n=== PRODUCTION BIBLE: MASTER SCENE ENVIRONMENTS ===\n";
    if (state.environments && state.environments.length > 0) {
      state.environments.forEach(e => {
        content += `[SETTING: ${e.name.toUpperCase()}]: ${e.visualDetails}\n`;
      });
    } else {
      content += "N/A\n";
    }

    content += "\n=== MASTER ARTISTIC STYLE SPECIFICATION ===\n";
    content += `${state.stylePrompt || 'N/A'}\n\n`;
    content += "=== SYNCHRONIZED SCENE-BY-SCENE PROMPTS ===\n\n";
    content += validPrompts.map((p, idx) => `[Beat ${idx + 1} | ${p.timestamp}s]\n${p.prompt}`).join('\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    downloadFile(url, "prompts.txt");
  };

  const handleClear = () => {
    setShowResetModal(true);
  };

  const [isExtractingPackaging, setIsExtractingPackaging] = useState(false);
  const [isGeneratingPackaging, setIsGeneratingPackaging] = useState(false);

  const handleAutoExtractPackaging = async () => {
    if (!state.text.trim()) {
      alert("Please write or paste a narrative script in the text panel first.");
      return;
    }
    setIsExtractingPackaging(true);
    try {
      // Independent Thumbnail & Metadata Language (Never fallback to storyboard state.language)
      let targetLang = state.packagingInputs?.language;
      if (!targetLang || targetLang === 'Auto Detect') {
        try {
          targetLang = await detectLanguage(state.text);
        } catch {
          targetLang = 'Spanish';
        }
      }

      const extracted = await extractPackagingInputsFromScript(
        state.text,
        state.packagingInputs,
        state.characters,
        targetLang
      );
      setState(prev => ({
        ...prev,
        packagingInputs: extracted
      }));
    } catch (err: any) {
      console.error("Auto-extract failed:", err);
      alert("Could not auto-extract parameters from script: " + (err?.message || err));
    } finally {
      setIsExtractingPackaging(false);
    }
  };

  const handleGeneratePackaging = async () => {
    const inputs = state.packagingInputs || DEFAULT_PACKAGING_INPUTS;
    setIsGeneratingPackaging(true);
    try {
      // Independent Thumbnail & Metadata Language (Never fallback to storyboard state.language)
      let targetLang = (inputs.language && inputs.language !== 'Auto Detect')
        ? inputs.language
        : '';

      if (!targetLang && state.text.trim()) {
        try {
          targetLang = await detectLanguage(state.text);
        } catch {
          targetLang = 'Spanish';
        }
      }
      if (!targetLang) targetLang = 'Spanish';

      const result = await generateThumbnailAndPackaging(
        inputs, 
        state.text,
        state.characters,
        state.stylePrompt,
        targetLang
      );
      setState(prev => ({
        ...prev,
        packagingResult: result
      }));
    } catch (err: any) {
      console.error("Thumbnail/Metadata generation failed:", err);
      alert(`Failed to generate thumbnail and metadata: ${err?.message || err}`);
    } finally {
      setIsGeneratingPackaging(false);
    }
  };

  const completedPrompts = state.imagePrompts.filter(p => p.prompt && p.prompt.trim().length > 0);
  const completedCount = completedPrompts.length;
  const totalBeats = state.imagePrompts.length;
  const hasIncomplete = totalBeats > 0 && completedCount < totalBeats;

  return (
    <div className="h-screen bg-slate-950 text-slate-200 flex flex-col font-sans overflow-hidden">
      {/* Top Header */}
      <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900 z-20 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center font-bold text-white shadow-lg">V</div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">Vengeance Studio</h1>
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Storyboard & Metadata Suite</p>
          </div>
        </div>

        {/* Mode Switcher Tabs with Independent Language Indicators */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 shadow-inner">
          <button
            type="button"
            onClick={() => setState(prev => ({ ...prev, activeTab: 'storyboard' }))}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer",
              state.activeTab !== 'packaging'
                ? "bg-slate-800 text-white shadow"
                : "text-slate-400 hover:text-slate-200"
            )}
            title={`Storyboard visual prompts language: ${state.language}`}
          >
            <Film className="w-3.5 h-3.5 text-red-500" />
            <span>Storyboard Beats</span>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900/90 text-blue-300 border border-slate-700/60 font-bold ml-0.5 hidden sm:inline">
              {state.language}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setState(prev => ({ ...prev, activeTab: 'packaging' }))}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer relative",
              state.activeTab === 'packaging'
                ? "bg-red-600 text-white shadow"
                : "text-slate-400 hover:text-slate-200"
            )}
            title={`Thumbnail & metadata language: ${state.packagingInputs?.language || 'Spanish'}`}
          >
            <Youtube className="w-3.5 h-3.5 fill-current" />
            <span>Thumbnail & Metadata</span>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-amber-300 font-bold ml-0.5 hidden sm:inline">
              {state.packagingInputs?.language || 'Spanish'}
            </span>
            {state.packagingResult && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 absolute -top-0.5 -right-0.5" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end">
            <div className="flex items-center gap-2">
               {saveStatus === 'saving' && <RefreshCw className="w-3 h-3 text-slate-500 animate-spin" />}
               {saveStatus === 'saved' && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
               <span className="text-[10px] text-slate-400 font-medium">
                 {saveStatus === 'saving' ? 'Saving...' : 'Draft Saved'}
               </span>
            </div>
          </div>
          
          <div className="h-6 w-px bg-slate-800 mx-2 hidden md:block" />

          <div className="flex items-center gap-2">
            <button 
              id="reset-session-header-btn"
              type="button"
              onClick={() => setShowResetModal(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-400 hover:text-red-400 hover:bg-red-950/40 border border-slate-800 hover:border-red-900/50 rounded-lg transition-colors cursor-pointer"
              title="Reset session and clean local storage"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="font-medium text-[11px] hidden sm:inline">Reset Session</span>
            </button>
            <button 
              id="export-project-btn"
              onClick={handleExport}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Export Project"
            >
              <Download className="w-4 h-4" />
            </button>
            <button 
              id="import-project-btn"
              onClick={handleImportClick}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Import Project"
            >
              <FileDown className="w-4 h-4" />
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleFileImport} />
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left: Input Panel */}
        <section className="w-full md:w-[40%] flex flex-col border-r border-slate-800 bg-slate-950">
          <div className="p-6 flex flex-col flex-1 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Edit3 className="w-3.5 h-3.5" />
                  Script Input
                </h2>
                {state.durationEstimate > 0 && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-600/10 border border-red-600/20 rounded-md text-red-400 font-mono text-[10px]">
                    <Clock className="w-3 h-3" />
                    <span>~{Math.ceil(state.durationEstimate)}s</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3">
                {(state.text || state.imagePrompts.length > 0) && (
                  <button
                    id="clear-session-script-btn"
                    type="button"
                    onClick={() => setShowResetModal(true)}
                    className="text-[10px] text-slate-500 hover:text-red-400 transition-colors flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider px-1.5 py-0.5 rounded hover:bg-red-950/30"
                    title="Reset session & clear local storage"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
                <button 
                  onClick={() => setState(prev => ({ ...prev, isAlreadyCleaned: !prev.isAlreadyCleaned }))}
                  className={cn(
                    "flex items-center gap-2 group transition-colors",
                    state.isAlreadyCleaned ? "text-red-500" : "text-slate-500 hover:text-slate-400"
                  )}
                >
                   <div className={cn(
                     "w-3.5 h-3.5 rounded border transition-all flex items-center justify-center",
                     state.isAlreadyCleaned ? "bg-red-500 border-red-500" : "border-slate-700 bg-slate-900"
                   )}>
                     {state.isAlreadyCleaned && <CheckCircle2 className="w-2.5 h-2.5 text-white" />}
                   </div>
                   <span className="text-[10px] font-bold uppercase tracking-wider">Skip AI Clean</span>
                </button>
              </div>
            </div>

            {/* Mode Selector Tabs */}
            <div className="grid grid-cols-2 bg-slate-900 border border-slate-800 p-1 rounded-lg mb-3">
              <button
                type="button"
                onClick={() => setState(prev => ({ ...prev, scriptMode: 'standard' }))}
                className={cn(
                  "py-2 text-[9px] font-extrabold uppercase tracking-wider rounded transition-all cursor-pointer text-center",
                  state.scriptMode !== 'timestamped' 
                    ? "bg-red-600 text-white shadow-md font-black"
                    : "text-slate-500 hover:text-slate-300"
                )}
              >
                Standard (Auto Beats)
              </button>
              <button
                type="button"
                onClick={() => setState(prev => ({ ...prev, scriptMode: 'timestamped' }))}
                className={cn(
                  "py-2 text-[9px] font-extrabold uppercase tracking-wider rounded transition-all cursor-pointer text-center",
                  state.scriptMode === 'timestamped'
                    ? "bg-red-600 text-white shadow-md font-black"
                    : "text-slate-500 hover:text-slate-300"
                )}
              >
                Timestamped (1:1 Conversion)
              </button>
            </div>

            <textarea 
              className="flex-1 w-full card-base bg-slate-900/50 p-4 text-xs text-slate-300 leading-relaxed focus:ring-1 focus:ring-red-600/50 outline-none font-mono custom-scroll resize-none" 
              maxLength={100000}
              placeholder={
                state.scriptMode === 'timestamped'
                  ? "Enter a timestamped script here (each timestamp produces EXACTLY one visual prompt).\n\nExample:\n[00:00] First-person POV stick mom with ponytail, blue vest starts walking\n[00:01] Suddenly, a glowing red '50% DISCOUNT' tag drops in front of her\n[00:03] She gasps in surprise, body shaking with hand-drawn wobble lines"
                  : "Paste your narrative script here..."
              }
              value={state.text}
              onChange={(e) => setState(prev => ({ ...prev, text: e.target.value }))}
            />
            <div className="mt-2 flex justify-between items-center text-[9px] font-bold text-slate-600 uppercase tracking-widest px-1">
              <span>{state.text.trim().split(/\s+/).filter(w => w.length > 0).length} Words</span>
              <span className="font-mono text-amber-400 font-bold">
                {beatCalc.beats} Planned {beatCalc.beats === 1 ? 'Beat' : 'Beats'}
              </span>
              <span className={state.text.length >= 100000 ? "text-amber-500 font-bold" : ""}>
                {state.text.length.toLocaleString()} / 100,000 Chars
              </span>
            </div>

            {/* Dynamic Beat Status & Configuration Bar */}
            <div className="mt-3 p-3 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
              {/* Live calculation banner */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-semibold text-slate-200">
                    Calculated Output: <strong className="text-white font-mono">{beatCalc.beats}</strong> Visual {beatCalc.beats === 1 ? 'Beat' : 'Beats'}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/50">
                  {state.batchSize || 50} Prompts / Batch
                </span>
              </div>

              {state.scriptMode === 'timestamped' ? (
                <div className="space-y-3 pt-0.5">
                  <div className="grid grid-cols-2 gap-3">
                    {/* Timestamp Preservation / Merging Option */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Timer className="w-3 h-3 text-red-400" />
                        Timestamp Preservation
                      </label>
                      <select
                        value={state.minBeatDuration ?? 0}
                        onChange={(e) => setState(prev => ({ ...prev, minBeatDuration: parseInt(e.target.value, 10) }))}
                        className="w-full input-base px-2.5 py-1.5 rounded-lg text-xs text-white bg-slate-900 border-slate-700"
                      >
                        <option value="0">Preserve All (1:1 Exact Match, No Merging)</option>
                        <option value="2">Merge scenes &lt; 2s</option>
                        <option value="3">Merge scenes &lt; 3s (Voiceover Pacing)</option>
                      </select>
                    </div>

                    {/* Batch Size Selector */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Zap className="w-3 h-3 text-amber-400" />
                        Batch Size
                      </label>
                      <select
                        value={state.batchSize || 50}
                        onChange={(e) => setState(prev => ({ ...prev, batchSize: parseInt(e.target.value, 10) }))}
                        className="w-full input-base px-2.5 py-1.5 rounded-lg text-xs text-white bg-slate-900 border-slate-700 font-mono"
                      >
                        <option value="50">50 Prompts / Batch (Single Batch)</option>
                        <option value="25">25 Prompts / Batch</option>
                        <option value="15">15 Prompts / Batch</option>
                      </select>
                    </div>
                  </div>
                  
                  <p className="text-[10px] text-slate-400 leading-snug">
                    {(state.minBeatDuration ?? 0) === 0 
                      ? "Every single timestamp line produces exactly 1 visual prompt without any scenes being dropped or merged."
                      : `Scenes shorter than ${state.minBeatDuration} seconds are smoothly merged with the next timestamp for audio pacing.`}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 pt-0.5">
                  {/* Target Beat Presets */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Film className="w-3 h-3 text-red-400" />
                        Target Storyboard Beats
                      </label>
                      {state.targetBeatCount && (
                        <button
                          type="button"
                          onClick={() => setState(prev => ({ ...prev, targetBeatCount: undefined }))}
                          className="text-[9px] text-slate-400 hover:text-white underline cursor-pointer"
                        >
                          Reset to Auto
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setState(prev => ({ ...prev, targetBeatCount: 50 }))}
                        className={cn(
                          "py-1.5 px-2 rounded-lg text-xs font-mono font-bold transition-all border text-center flex items-center justify-center gap-1 cursor-pointer",
                          state.targetBeatCount === 50 
                            ? "bg-red-600 text-white border-red-500 shadow-md shadow-red-950" 
                            : "bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                        )}
                      >
                        <Sparkles className="w-3 h-3 text-amber-300" /> 50 Beats
                      </button>
                      <button
                        type="button"
                        onClick={() => setState(prev => ({ ...prev, targetBeatCount: 25 }))}
                        className={cn(
                          "py-1.5 px-2 rounded-lg text-xs font-mono font-bold transition-all border text-center cursor-pointer",
                          state.targetBeatCount === 25 
                            ? "bg-red-600 text-white border-red-500 shadow-md shadow-red-950" 
                            : "bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                        )}
                      >
                        25 Beats
                      </button>
                      <button
                        type="button"
                        onClick={() => setState(prev => ({ ...prev, targetBeatCount: undefined }))}
                        className={cn(
                          "py-1.5 px-2 rounded-lg text-xs font-mono font-bold transition-all border text-center cursor-pointer",
                          state.targetBeatCount === undefined 
                            ? "bg-red-600 text-white border-red-500 shadow-md shadow-red-950" 
                            : "bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                        )}
                      >
                        Auto ({Math.max(1, Math.ceil((state.customDuration || estimateDuration(state.text, 1.0)) / Math.max(1, state.sceneTiming)))})
                      </button>
                      <div className="relative">
                        <input
                          type="number"
                          min="1"
                          max="200"
                          placeholder="Custom"
                          value={state.targetBeatCount || ''}
                          onChange={(e) => {
                            const val = e.target.value === '' ? undefined : Math.max(1, parseInt(e.target.value, 10));
                            setState(prev => ({ ...prev, targetBeatCount: val }));
                          }}
                          className="w-full h-full py-1 px-2 rounded-lg text-xs font-mono text-white bg-slate-900 border border-slate-700 text-center placeholder:text-slate-600 focus:border-red-500 outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {/* Beat Duration */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Timer className="w-3 h-3 text-slate-400" />
                        Beat (s)
                      </label>
                      <input 
                        type="number" min="1" max="60"
                        className="w-full input-base px-2.5 py-1.5 rounded-lg text-xs text-white font-mono"
                        value={Math.max(1, state.sceneTiming)}
                        onChange={(e) => setState(prev => ({ ...prev, sceneTiming: Math.max(1, parseInt(e.target.value) || 1) }))}
                      />
                    </div>

                    {/* Total Duration */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        Duration (s)
                      </label>
                      <input 
                        type="number" 
                        placeholder={state.targetBeatCount ? `${state.targetBeatCount * state.sceneTiming}s` : "Auto"}
                        className="w-full input-base px-2.5 py-1.5 rounded-lg text-xs text-white font-mono placeholder:text-slate-600"
                        value={state.customDuration || ''}
                        onChange={(e) => {
                          const val = e.target.value === '' ? undefined : parseFloat(e.target.value);
                          setState(prev => ({ ...prev, customDuration: val }));
                        }}
                      />
                    </div>

                    {/* Batch Size Selector */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Zap className="w-3 h-3 text-amber-400" />
                        Batch Size
                      </label>
                      <select
                        value={state.batchSize || 50}
                        onChange={(e) => setState(prev => ({ ...prev, batchSize: parseInt(e.target.value, 10) }))}
                        className="w-full input-base px-2 py-1.5 rounded-lg text-xs text-white bg-slate-900 border-slate-700 font-mono"
                      >
                        <option value="50">50 / Batch</option>
                        <option value="25">25 / Batch</option>
                        <option value="15">15 / Batch</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right: Output Panel */}
        <section className="flex-1 flex flex-col bg-slate-950 overflow-hidden">
          {state.activeTab === 'packaging' ? (
            <PackagingStudio
              script={state.text}
              inputs={state.packagingInputs || DEFAULT_PACKAGING_INPUTS}
              onUpdateInputs={(updater) => {
                setState(prev => {
                  const current = prev.packagingInputs || DEFAULT_PACKAGING_INPUTS;
                  const next = typeof updater === 'function' ? updater(current) : updater;
                  return { ...prev, packagingInputs: next };
                });
              }}
              result={state.packagingResult}
              isGenerating={isGeneratingPackaging}
              onGenerate={handleGeneratePackaging}
              onAutoExtract={handleAutoExtractPackaging}
              isExtracting={isExtractingPackaging}
            />
          ) : (
            <>
              {/* Action Header */}
              <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-4 flex-1 min-w-[200px]">
              <div className="relative flex-1">
                <select 
                  className="w-full input-base pl-3 pr-8 py-2 rounded-lg text-xs font-bold text-slate-300 uppercase tracking-wider appearance-none cursor-pointer"
                  value={state.imageStyle}
                  onChange={(e) => setState(prev => ({ ...prev, imageStyle: e.target.value as ImageStyle }))}
                >
                  <option value={ImageStyle.TELENOVELA_DRAMA}>🎭 Telenovela Drama Illustration</option>
                  <option value={ImageStyle.QALB_NOOR}>🔒 QALB NOOR (LOCKED)</option>
                  <option value={ImageStyle.NOIR_90S}>90s Mystery Noir</option>
                  <option value={ImageStyle.STICKMAN}>Stickmen Animation Style</option>
                  <option value={ImageStyle.CINEMATIC}>Modern Cinematic</option>
                  <option value={ImageStyle.NOIR}>Classic Noir</option>
                  <option value={ImageStyle.GRITTY}>Gritty / Raw</option>
                  <option value={ImageStyle.CYBERPUNK}>Cyberpunk</option>
                  <option value={ImageStyle.ANIME}>Anime Style</option>
                  <option value={ImageStyle.CUSTOM}>Custom Style...</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" />
              </div>

              <div className="relative flex-1">
                <div className="absolute left-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none text-slate-400">
                  <Languages className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 hidden xl:inline">
                    Storyboard:
                  </span>
                </div>
                <select 
                  id="storyboard-beats-language-select"
                  className="w-full input-base pl-8 xl:pl-28 pr-8 py-2 rounded-lg text-xs font-bold text-slate-300 uppercase tracking-wider appearance-none cursor-pointer"
                  value={state.language}
                  onChange={(e) => setState(prev => ({ ...prev, language: e.target.value }))}
                  title="Target language specifically for Storyboard Beat visual prompts"
                >
                  <option value="Auto Detect">Auto Detect (Script)</option>
                  <option value="English">English</option>
                  <option value="Spanish">Spanish (Español)</option>
                  <option value="Portuguese">Portuguese (Português)</option>
                  <option value="French">French (Français)</option>
                  <option value="German">German (Deutsch)</option>
                  <option value="Italian">Italian (Italiano)</option>
                  <option value="Japanese">Japanese (日本語)</option>
                  <option value="Korean">Korean (한국어)</option>
                  <option value="Chinese">Chinese (中文)</option>
                  <option value="Arabic">Arabic (العربية)</option>
                  <option value="Russian">Russian (Русский)</option>
                  <option value="Hindi">Hindi (हिन्दी)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              {hasIncomplete && !state.isGenerating && (
                <button
                  onClick={handleResumeGeneration}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg font-black text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-lg cursor-pointer animate-pulse"
                  title="Resume generation from last completed beat"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Resume ({completedCount}/{totalBeats})</span>
                </button>
              )}

              <button 
                onClick={state.isGenerating ? stopGeneration : handleGenerateStoryboard}
                disabled={!state.isGenerating && !state.text}
                className={cn(
                  "px-5 py-2 rounded-lg font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2 shadow-lg cursor-pointer",
                  state.isGenerating 
                    ? "bg-slate-800 text-red-400 hover:bg-slate-700 border border-red-500/30" 
                    : "bg-red-600 hover:bg-red-700 text-white"
                )}
              >
                {state.isGenerating ? (
                  <>
                    <Square className="w-3 h-3 fill-current text-red-400" />
                    <span>Stop Generation</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>{hasIncomplete ? `Restart All (${beatCalc.beats} Beats)` : `Generate Storyboard (${beatCalc.beats} Beats)`}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results List */}
          <div className="flex-1 overflow-y-auto custom-scroll p-6">
            <AnimatePresence mode="wait">
              {state.isGenerating && state.imagePrompts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                  <div className="relative">
                    <Loader2 className="w-12 h-12 text-red-600 animate-spin" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-lg font-bold text-white tabular-nums">{Math.round(progress)}%</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                      {currentStep === 'initializing-pipeline' ? "Analyzing Script & Establishing Canonical Roster..." :
                       currentStep === 'generating-prompts' ? "Creating Visual Beats..." :
                       "Finalizing..."}
                    </p>
                  </div>
                </div>
              ) : currentStep === 'error' && state.imagePrompts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <AlertCircle className="w-10 h-10 text-red-500/50" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-white uppercase">Generation Failed</h3>
                    <p className="text-xs text-slate-500 font-mono max-w-sm mx-auto">
                      {errorDetails || "An error occurred during the process."}
                    </p>
                  </div>
                  <button 
                    onClick={handleGenerate}
                    className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded text-[10px] font-bold uppercase tracking-widest cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : state.imagePrompts.length > 0 ? (
                <div className="max-w-4xl mx-auto space-y-6">
                  {/* Progress Banner while actively generating */}
                  {state.isGenerating && (
                    <div className="p-4 rounded-xl bg-slate-900/95 border border-slate-800 space-y-2.5 shadow-xl">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                          <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                            Generating Storyboard Beats...
                          </span>
                          <span className="text-[10px] font-mono text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                            {completedCount} of {totalBeats} Created
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-slate-400 text-xs font-bold">{Math.round(progress)}%</span>
                          <button
                            onClick={stopGeneration}
                            className="text-[10px] uppercase font-black text-red-400 hover:text-red-300 bg-red-950/60 hover:bg-red-900/60 px-2.5 py-1 rounded border border-red-800/40 flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Square className="w-2.5 h-2.5 fill-current" /> Stop
                          </button>
                        </div>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-red-600 via-amber-500 to-emerald-500 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${Math.max(4, (completedCount / Math.max(1, totalBeats)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Resume Banner when paused or interrupted */}
                  {hasIncomplete && !state.isGenerating && (
                    <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/40 space-y-3 shadow-xl">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex-shrink-0 mt-0.5">
                            <AlertTriangle className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                                Generation Paused / Incomplete
                              </h4>
                              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-amber-900/40 text-amber-300 border border-amber-700/40 font-bold">
                                {completedCount} of {totalBeats} Beats Preserved
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              {errorDetails ? (
                                <>Interruption detail: <span className="font-mono text-amber-200">{errorDetails}</span>. Your created prompts are safe.</>
                              ) : (
                                "Generation stopped before completing all beats. All already-created prompts have been preserved."
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col sm:flex-row items-center gap-2 flex-shrink-0">
                          <button
                            onClick={handleResumeGeneration}
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg transition-transform hover:scale-105 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Resume (from Beat {completedCount + 1})
                          </button>
                          <button
                            onClick={handleGenerateStoryboard}
                            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="Discard current progress and restart entire generation"
                          >
                            <RotateCcw className="w-3 h-3" /> Restart All
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Synchronized Storyboard</h3>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 font-mono font-semibold tracking-wide">
                        {completedCount}/{totalBeats} Beats Ready
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={downloadPrompts} 
                        disabled={completedCount === 0}
                        className={cn(
                          "text-[9px] font-bold uppercase tracking-widest flex items-center gap-1.5 cursor-pointer",
                          completedCount > 0 ? "text-slate-400 hover:text-red-500" : "text-slate-600 cursor-not-allowed"
                        )}
                      >
                        <Download className="w-3 h-3" /> Export TXT ({completedCount})
                      </button>
                      <button 
                        onClick={handleRegeneratePrompts} 
                        disabled={state.isGenerating}
                        className={cn(
                          "text-[9px] font-bold uppercase tracking-widest flex items-center gap-1.5 cursor-pointer",
                          !state.isGenerating ? "text-slate-400 hover:text-indigo-400" : "text-slate-600 cursor-not-allowed"
                        )}
                      >
                        <RefreshCw className="w-3 h-3" /> Regenerate
                      </button>
                    </div>
                  </div>

                  {/* Production Bible: Character References & Master Environments */}
                  {((state.characters && state.characters.length > 0) || (state.environments && state.environments.length > 0)) && (
                    <div className="space-y-4">
                      {state.characters && state.characters.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                              Canonical Character Roster ({state.characters.length})
                            </h4>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {state.characters.map((char, i) => (
                              <div key={i} className="card-base p-3.5 border-l-2 border-l-red-600/70 bg-slate-900/60 space-y-2.5">
                                <div className="flex items-center justify-between mb-1">
                                  <h5 className="text-[11px] font-bold text-white font-mono tracking-wider">{char.name}</h5>
                                  <span className="text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-950/70 text-red-400 border border-red-900/40 font-semibold">
                                    Locked Character
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-400 italic leading-relaxed">{char.appearance}</p>

                                {/* Locked Dress Color & Outfit Wardrobe Lock */}
                                <div className="pt-2 border-t border-slate-800/80 space-y-2">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1 font-mono">
                                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                      Dress Color:
                                    </span>
                                    <input
                                      type="text"
                                      value={char.dressColor || ''}
                                      placeholder="e.g. Navy Blue & White"
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setState(prev => {
                                          if (!prev.characters) return prev;
                                          const nextChars = [...prev.characters];
                                          nextChars[i] = { ...nextChars[i], dressColor: val };
                                          return { ...prev, characters: nextChars };
                                        });
                                      }}
                                      className="text-[10px] font-mono font-bold text-amber-200 bg-amber-950/40 border border-amber-800/50 rounded px-2 py-0.5 focus:border-amber-400 outline-none w-36 sm:w-44 text-right"
                                      title="Locked dress/clothing color repeated across all storyboard beats to prevent wardrobe drift"
                                    />
                                  </div>
                                  
                                  <div className="space-y-1">
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
                                      Locked Wardrobe:
                                    </span>
                                    <input
                                      type="text"
                                      value={char.outfit || ''}
                                      placeholder="e.g. Tailored blazer, collared shirt, dark trousers"
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setState(prev => {
                                          if (!prev.characters) return prev;
                                          const nextChars = [...prev.characters];
                                          nextChars[i] = { ...nextChars[i], outfit: val };
                                          return { ...prev, characters: nextChars };
                                        });
                                      }}
                                      className="w-full text-[10px] font-mono text-slate-300 bg-slate-950/60 border border-slate-800 rounded px-2 py-1 focus:border-red-500/50 outline-none"
                                      title="Exact clothing items locked across all storyboard beats"
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {state.environments && state.environments.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                              Master Scene Environments ({state.environments.length})
                            </h4>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {state.environments.map((env, i) => (
                              <div key={i} className="card-base p-3.5 border-l-2 border-l-cyan-500/70 bg-slate-900/60">
                                <div className="flex items-center justify-between mb-1.5">
                                  <h5 className="text-[11px] font-bold text-cyan-300 font-mono tracking-wider">{env.name}</h5>
                                  <span className="text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-cyan-950/70 text-cyan-400 border border-cyan-900/40 font-semibold">
                                    Locked Setting
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-400 italic leading-relaxed">{env.visualDetails}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Storyboard Beats List */}
                  <div className="space-y-4 pb-10">
                    {state.imagePrompts.map((p, idx) => {
                      const isCompleted = (p.status === 'completed' || (p.prompt && p.prompt.trim().length > 0)) && p.status !== 'in-progress';
                      const batchSize = state.batchSize || 50;
                      const isInProgress = p.status === 'in-progress' || (!isCompleted && state.isGenerating && idx >= completedCount && idx < completedCount + batchSize);
                      const isError = p.status === 'error' || (!isCompleted && !state.isGenerating && idx === completedCount && hasIncomplete);

                      if (isCompleted) {
                        return (
                          <motion.div 
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                            key={p.id} 
                            className="card-base p-5 hover:bg-slate-900/80 transition-colors border-slate-800"
                          >
                             <div className="flex justify-between items-center mb-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-bold text-red-500 uppercase">Beat {idx + 1}</span>
                                  <span className="flex items-center gap-1 text-[9px] font-mono font-semibold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                                    <CheckCircle2 className="w-3 h-3" /> Ready
                                  </span>
                                  {idx > 0 && (
                                    <span className="text-[9px] text-emerald-400/80 font-mono flex items-center gap-1 bg-emerald-950/30 px-1.5 py-0.5 rounded border border-emerald-900/40">
                                      ↳ Continues from Beat {idx}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-[10px] font-mono text-slate-500">{p.timestamp}s</span>
                                  <button
                                    onClick={() => copyPrompt(p.id, p.prompt)}
                                    className="text-[10px] font-mono text-slate-400 hover:text-white transition-colors flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 cursor-pointer"
                                    title="Copy prompt for Midjourney / Flux / DALL-E"
                                  >
                                    {copiedPromptId === p.id ? (
                                      <>
                                        <Check className="w-3 h-3 text-emerald-400" />
                                        <span className="text-emerald-400">Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3 text-slate-400" />
                                        <span>Copy</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                             </div>
                             {p.scriptLine && (
                               <div className="mb-2.5 px-3 py-1.5 rounded bg-slate-950/70 border border-slate-800 text-[11px] text-slate-300">
                                 <span className="text-[9px] font-bold uppercase tracking-wider text-red-400 block mb-0.5">
                                   Script Line:
                                 </span>
                                 <p className="font-mono text-slate-300 text-[11px] leading-snug">"{p.scriptLine}"</p>
                               </div>
                             )}
                             <p className="text-xs text-slate-300 leading-relaxed italic">
                               {p.prompt}
                             </p>
                          </motion.div>
                        );
                      }

                      if (isInProgress) {
                        return (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            key={p.id}
                            className="p-5 rounded-xl border border-amber-500/40 bg-amber-950/10 shadow-lg shadow-amber-950/20 space-y-3"
                          >
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-amber-400 uppercase">Beat {idx + 1}</span>
                                <span className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/40 animate-pulse">
                                  <Loader2 className="w-2.5 h-2.5 animate-spin text-amber-400" /> In Progress...
                                </span>
                                {idx > 0 && (
                                  <span className="text-[9px] text-slate-500 font-mono">
                                    ↳ Synchronizing with Beat {idx}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-amber-500/70">{p.timestamp}s</span>
                            </div>

                            {p.scriptLine && (
                              <div className="px-3 py-1.5 rounded bg-amber-950/30 border border-amber-900/40 text-[11px] text-amber-200">
                                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 block mb-0.5">
                                  Illustrating Script Line:
                                </span>
                                <p className="font-mono text-[11px] leading-snug">"{p.scriptLine}"</p>
                              </div>
                            )}
                            
                            <div className="space-y-2 py-1">
                              <div className="h-3 bg-slate-800/90 rounded w-5/6 animate-pulse" />
                              <div className="h-3 bg-slate-800/70 rounded w-11/12 animate-pulse" />
                              <div className="h-3 bg-slate-800/50 rounded w-2/3 animate-pulse" />
                            </div>

                            <p className="text-[10px] text-amber-400/80 font-mono italic flex items-center gap-1.5">
                              <Sparkles className="w-3 h-3 animate-spin" />
                              Generating visual prompt with scene & character continuity...
                            </p>
                          </motion.div>
                        );
                      }

                      if (isError) {
                        return (
                          <div
                            key={p.id}
                            className="p-4 rounded-xl border border-red-900/60 bg-red-950/20 space-y-2"
                          >
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-red-400 uppercase">Beat {idx + 1}</span>
                                <span className="flex items-center gap-1 text-[9px] font-mono text-red-400 bg-red-950/80 px-2 py-0.5 rounded border border-red-800/60 font-semibold">
                                  <AlertCircle className="w-2.5 h-2.5" /> Paused Here
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-slate-600">{p.timestamp}s</span>
                            </div>
                            {p.scriptLine && (
                              <p className="text-[11px] text-slate-400 font-mono italic">
                                Script Line: "{p.scriptLine}"
                              </p>
                            )}
                            <p className="text-[11px] text-slate-400 font-mono">
                              Generation stopped at this beat. Click <strong className="text-amber-400">"Resume"</strong> above to continue without losing completed prompts.
                            </p>
                          </div>
                        );
                      }

                      // Pending queued state
                      return (
                        <div
                          key={p.id}
                          className="p-4 rounded-xl border border-slate-800/60 bg-slate-900/30 opacity-60 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <span className="text-[10px] font-bold text-slate-500 uppercase">Beat {idx + 1}</span>
                              <span className="flex items-center gap-1 text-[9px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 font-medium">
                                <Clock className="w-2.5 h-2.5" /> Queued
                              </span>
                              <span className="text-[10px] text-slate-600 font-mono italic">
                                Awaiting pipeline sequence...
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-600">{p.timestamp}s</span>
                          </div>
                          {p.scriptLine && (
                            <p className="text-[10px] text-slate-500 font-mono italic truncate pl-1">
                              Line: "{p.scriptLine}"
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40 gap-4">
                  <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center">
                    <Video className="w-8 h-8 text-slate-600" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-widest font-bold">No Storyboard Yet</p>
                    <p className="text-[9px] text-slate-500 uppercase font-bold max-w-xs">
                       Paste a script and click generate to start
                    </p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
          </>
          )}
          
          {/* Simple Status Footer */}
          <footer className="h-8 border-t border-slate-800 px-6 flex items-center justify-between text-[9px] text-slate-700 font-bold uppercase tracking-widest">
            <span>Vengeance v1.2</span>
            <div className="flex gap-4 items-center">
              <span className={cn("w-1.5 h-1.5 rounded-full", (state.isGenerating || isGeneratingPackaging) ? "bg-amber-500 animate-pulse" : "bg-emerald-500")} />
              <span>{(state.isGenerating || isGeneratingPackaging) ? "Processing" : "Ready"}</span>
            </div>
          </footer>
        </section>
      </main>

      {/* Floating Reset Button */}
      <button 
        id="floating-reset-session-btn"
        onClick={() => setShowResetModal(true)}
        className="fixed bottom-12 right-6 p-3 bg-slate-900 border border-slate-800 rounded-full text-slate-500 hover:text-red-400 hover:border-red-500/50 transition-all shadow-xl cursor-pointer"
        title="Reset Session & Clear Local Storage"
      >
        <RotateCcw className="w-4 h-4" />
      </button>

      {/* Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 flex-shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Reset Session & Clear Storage?</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    This will permanently delete your active script, storyboard visual prompts, YouTube packaging parameters, and wipe all saved draft data from your browser's local storage.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-lg flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Storage Target:</span>
                <span className="text-red-400 font-semibold">localStorage (vengeance_studio_project)</span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  id="cancel-reset-modal-btn"
                  onClick={() => setShowResetModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="confirm-reset-session-btn"
                  onClick={handleResetSession}
                  className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors flex items-center gap-1.5 shadow-lg shadow-red-950 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Yes, Reset & Clear</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Notification Toast */}
      <AnimatePresence>
        {resetToast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-16 right-6 z-50 flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-950/90 border border-emerald-700/60 text-emerald-300 text-xs font-medium shadow-xl"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{resetToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
