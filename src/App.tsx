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
  Check
} from 'lucide-react';
import JSZip from 'jszip';
import { 
  ImageStyle, 
  ProjectState, 
} from './types';
import { 
  generateImagePrompts, 
  generateTimestampedImagePrompts,
  generateCharacterAndStyle,
  extractSpokenScript,
  detectLanguage,
} from './services/aiService';
import { 
  cn, 
  estimateDuration, 
  downloadFile,
  parseTimestampedScript,
} from './lib/utils';
import { saveProject, loadProject, clearProject, exportProject, importProject } from './lib/persistence';

export default function App() {
  const [state, setState] = useState<ProjectState>({
    text: '',
    language: 'Auto Detect',
    imageStyle: ImageStyle.STICKMAN, // Defaulting to STICKMAN style based on user request "improve stickman animation style"
    isGenerating: false,
    durationEstimate: 0,
    imagePrompts: [],
    hasGeneratedPrompts: false,
    customDuration: undefined,
    sceneTiming: 5,
    isAlreadyCleaned: true,
    scriptMode: 'standard'
  });

  const [currentStep, setCurrentStep] = useState<string>('idle'); // idle, generating-voice, generating-prompts, finished
  const [progress, setProgress] = useState(0);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('saved');
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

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

  const handleRegeneratePrompts = async () => {
    if (!state.cleanScript || state.isGenerating) return;

    setState(prev => ({ 
      ...prev, 
      isGenerating: true,
      hasGeneratedPrompts: false,
      imagePrompts: []
    }));
    setCurrentStep('generating-prompts');
    setProgress(10);
    setErrorDetails(null);

    const isTimestamped = state.scriptMode === 'timestamped';

    try {
      const styleToUse = state.imageStyle === ImageStyle.CUSTOM ? state.customStyle || 'cinematic' : state.imageStyle;
      const { characters, environments, style } = await generateCharacterAndStyle(state.cleanScript, styleToUse);
      setProgress(40);

      let imagePrompts;

      if (isTimestamped) {
        const parsedScenes = parseTimestampedScript(state.cleanScript);
        if (parsedScenes.length === 0) {
          throw new Error("No timestamp formats (e.g., [00:03] or 0:05) found to convert. Please ensure your script matches timestamp format.");
        }
        const timestampedSequence = await generateTimestampedImagePrompts(
          parsedScenes,
          characters,
          style,
          (p) => setProgress(40 + Math.floor(p * 0.59)),
          environments
        );
        imagePrompts = timestampedSequence.map(p => ({
          id: crypto.randomUUID(),
          timestamp: p.timestamp,
          prompt: p.prompt
        }));
      } else {
        const duration = state.customDuration || estimateDuration(state.cleanScript, 1.0);
        const promptSequence = await generateImagePrompts(
          state.cleanScript, 
          duration, 
          characters, 
          style, 
          state.sceneTiming, 
          state.customDuration,
          (p) => setProgress(40 + Math.floor(p * 0.59)),
          environments
        );
        
        imagePrompts = promptSequence.map(p => ({
          id: crypto.randomUUID(),
          timestamp: p.timestamp,
          prompt: p.prompt
        }));
      }

      setState(prev => ({ 
        ...prev, 
        characters,
        environments,
        stylePrompt: style,
        imagePrompts,
        hasGeneratedPrompts: true,
        isGenerating: false
      }));
      setCurrentStep('finished');
      setProgress(100);
    } catch (error: any) {
      console.error(error);
      setErrorDetails(error.message || "Prompt regeneration failed.");
      setCurrentStep('error');
      setState(prev => ({ ...prev, isGenerating: false }));
    }
  };

  const handleGeneratePromptsOnly = async () => {
    if (!state.text.trim() || state.isGenerating) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setState(prev => ({ 
      ...prev, 
      isGenerating: true,
      hasGeneratedPrompts: false,
      imagePrompts: []
    }));
    setCurrentStep('initializing-pipeline');
    setProgress(5);
    setErrorDetails(null);

    const isTimestamped = state.scriptMode === 'timestamped';

    try {
      const styleToUse = state.imageStyle === ImageStyle.CUSTOM ? state.customStyle || 'cinematic' : state.imageStyle;
      
      const scriptTask = (state.isAlreadyCleaned || isTimestamped) ? Promise.resolve(state.text) : extractSpokenScript(state.text);
      const characterTask = generateCharacterAndStyle(state.text, styleToUse);

      const [cleanScript, charAndStyle] = await Promise.all([
        scriptTask,
        characterTask
      ]);

      if (controller.signal.aborted) throw new Error("Aborted");
      const { characters, environments, style } = charAndStyle;
      setProgress(40);

      setCurrentStep('generating-prompts');
      let imagePrompts;
      let duration = state.customDuration || estimateDuration(cleanScript, 1.0);

      if (isTimestamped) {
        const parsedScenes = parseTimestampedScript(cleanScript);
        if (parsedScenes.length === 0) {
          throw new Error("No timestamp formats (e.g., [00:03] or 0:05) found to convert. Please check your script format.");
        }
        const timestampedSequence = await generateTimestampedImagePrompts(
          parsedScenes,
          characters,
          style,
          (p) => setProgress(40 + Math.floor(p * 0.59)),
          environments
        );
        if (controller.signal.aborted) throw new Error("Aborted");
        imagePrompts = timestampedSequence.map(p => ({
          id: crypto.randomUUID(),
          timestamp: p.timestamp,
          prompt: p.prompt
        }));
        duration = imagePrompts.length > 0 ? Math.max(...imagePrompts.map(p => p.timestamp)) : 0;
      } else {
        const promptSequence = await generateImagePrompts(
          cleanScript, 
          duration, 
          characters, 
          style, 
          state.sceneTiming, 
          state.customDuration,
          (p) => setProgress(40 + Math.floor(p * 0.59)),
          environments
        );
        if (controller.signal.aborted) throw new Error("Aborted");
        imagePrompts = promptSequence.map(p => ({
          id: crypto.randomUUID(),
          timestamp: p.timestamp,
          prompt: p.prompt
        }));
      }

      setState(prev => ({ 
        ...prev, 
        cleanScript,
        characters,
        environments,
        stylePrompt: style,
        imagePrompts,
        hasGeneratedPrompts: true,
        durationEstimate: duration,
        isGenerating: false
      }));
      setCurrentStep('finished');
      setProgress(100);
    } catch (error: any) {
      if (error.message === "Aborted") {
        setErrorDetails("Generation stopped.");
      } else {
        console.error(error);
        setErrorDetails(error.message || "Prompt generation failed.");
      }
      setCurrentStep('error');
      setState(prev => ({ ...prev, isGenerating: false }));
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleGenerateStoryboard = async () => {
    if (!state.text.trim()) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setState(prev => ({ 
      ...prev, 
      isGenerating: true, 
      hasGeneratedPrompts: false,
      imagePrompts: [],
      characters: undefined,
      environments: undefined,
      stylePrompt: undefined
    }));
    
    setCurrentStep('initializing-pipeline');
    setProgress(5);
    setErrorDetails(null);

    const isTimestamped = state.scriptMode === 'timestamped';

    try {
      const styleToUse = state.imageStyle === ImageStyle.CUSTOM ? state.customStyle || 'cinematic' : state.imageStyle;
      
      const scriptTask = (state.isAlreadyCleaned || isTimestamped) ? Promise.resolve(state.text) : extractSpokenScript(state.text);
      const characterTask = generateCharacterAndStyle(state.text, styleToUse);

      const [cleanScript, charAndStyle] = await Promise.all([
        scriptTask,
        characterTask,
      ]);

      if (controller.signal.aborted) throw new Error("Aborted");
      const { characters, environments, style } = charAndStyle;
      
      setProgress(25);
      setCurrentStep('generating-prompts'); 

      let imagePrompts;
      let estDuration = state.customDuration || estimateDuration(cleanScript, 1.0);

      if (isTimestamped) {
        const parsedScenes = parseTimestampedScript(cleanScript);
        if (parsedScenes.length === 0) {
          throw new Error("No timestamp formats (e.g., [00:03] or 0:05) found. In Timestamped Conversion mode, please ensure each moment starts with a timestamp (like [00:00] or 0:05).");
        }
        
        const timestampedSequence = await generateTimestampedImagePrompts(
          parsedScenes,
          characters,
          style,
          (p) => setProgress(25 + Math.floor(p * 0.65)),
          environments
        );
        
        if (controller.signal.aborted) throw new Error("Aborted");
        
        imagePrompts = timestampedSequence.map(p => ({
          id: crypto.randomUUID(),
          timestamp: p.timestamp,
          prompt: p.prompt
        }));
        estDuration = imagePrompts.length > 0 ? Math.max(...imagePrompts.map(p => p.timestamp)) : 0;
      } else {
        const promptSequence = await generateImagePrompts(
          cleanScript, 
          estDuration, 
          characters, 
          style, 
          state.sceneTiming, 
          state.customDuration,
          (p) => setProgress(25 + Math.floor(p * 0.65)),
          environments
        );

        if (controller.signal.aborted) throw new Error("Aborted");

        imagePrompts = promptSequence.map(p => ({
          id: crypto.randomUUID(),
          timestamp: p.timestamp,
          prompt: p.prompt
        }));
      }

      setState(prev => ({ 
        ...prev, 
        cleanScript,
        durationEstimate: estDuration,
        characters,
        environments,
        stylePrompt: style,
        imagePrompts,
        hasGeneratedPrompts: true,
        isGenerating: false
      }));
      setCurrentStep('finished');
      setProgress(100);
    } catch (error: any) {
      if (error.message === "Aborted") {
        setErrorDetails("Generation stopped.");
      } else {
        console.error(error);
        let msg = "Generation Failed";
        try {
          const errObj = JSON.parse(error.message);
          if (errObj.error?.message) msg = errObj.error.message;
        } catch {
          msg = error.message || msg;
        }
        setErrorDetails(msg);
      }
      setCurrentStep('error');
      setState(prev => ({ ...prev, isGenerating: false }));
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleGenerate = async () => {
    handleGenerateStoryboard();
  };

  const downloadPrompts = () => {
    if (!state.imagePrompts.length) return;
    
    let content = "=== PRODUCTION BIBLE: CANONICAL CHARACTER ROSTER ===\n";
    if (state.characters && state.characters.length > 0) {
      state.characters.forEach(c => {
        content += `[CHARACTER: ${c.name.toUpperCase()}]: ${c.appearance}\n`;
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
    content += state.imagePrompts.map((p, idx) => `[Beat ${idx + 1} | ${p.timestamp}s]\n${p.prompt}`).join('\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    downloadFile(url, "prompts.txt");
  };

  const handleClear = async () => {
    if (confirm("Delete this project and all generated assets? This cannot be undone.")) {
      await clearProject();
      window.location.reload();
    }
  };

  return (
    <div className="h-screen bg-slate-950 text-slate-200 flex flex-col font-sans overflow-hidden">
      {/* Top Header */}
      <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900 z-20 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center font-bold text-white shadow-lg">V</div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">Vengeance Studio</h1>
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Storyboard Assistant</p>
          </div>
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
              onClick={handleExport}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              title="Export Project"
            >
              <Download className="w-4 h-4" />
            </button>
            <button 
              onClick={handleImportClick}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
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
              <div className="flex items-center gap-4">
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
              {state.scriptMode === 'timestamped' && (
                <span className="text-red-500 font-bold font-mono">
                  {parseTimestampedScript(state.text).length} Parsed Timestamps
                </span>
              )}
              <span className={state.text.length >= 100000 ? "text-amber-500 font-bold" : ""}>
                {state.text.length.toLocaleString()} / 100,000 Chars
              </span>
            </div>

            {/* Controls */}
            {state.scriptMode === 'timestamped' ? (
              <div className="mt-4 p-3.5 bg-red-600/5 border border-red-900/30 rounded-lg text-slate-400 leading-relaxed text-[11px] flex gap-2.5">
                <Sparkles className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-extrabold text-red-400 uppercase tracking-wide block mb-1">Timestamped Mode Active</span>
                  The app converts <strong className="text-slate-200">every single timestamp</strong> parsed on the left into <strong className="text-slate-200">exactly one</strong> storyboard prompt at that exact timeline moment. Bypasses automatic beat-spacing filters.
                </div>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Timer className="w-3 h-3" />
                    Beat Duration (s)
                  </label>
                  <input 
                    type="number" min="1" max="60"
                    className="w-full input-base px-3 py-2 rounded-lg text-sm text-white font-mono"
                    value={state.sceneTiming}
                    onChange={(e) => setState(prev => ({ ...prev, sceneTiming: parseInt(e.target.value) || 1 }))}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    Total Duration (s)
                    {state.customDuration === undefined && state.durationEstimate > 0 && (
                      <span className="text-[10px] text-slate-700 ml-auto">
                        Auto: {state.durationEstimate.toFixed(1)}s
                      </span>
                    )}
                  </label>
                  <input 
                    type="number" 
                    placeholder="Auto"
                    className="w-full input-base px-3 py-2 rounded-lg text-sm text-white font-mono placeholder:text-slate-700"
                    value={state.customDuration || ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? undefined : parseFloat(e.target.value);
                      setState(prev => ({ ...prev, customDuration: val }));
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: Output Panel */}
        <section className="flex-1 flex flex-col bg-slate-950 overflow-hidden">
          {/* Action Header */}
          <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-4 flex-1 min-w-[200px]">
              <div className="relative flex-1">
                <select 
                  className="w-full input-base pl-3 pr-8 py-2 rounded-lg text-xs font-bold text-slate-300 uppercase tracking-wider appearance-none cursor-pointer"
                  value={state.imageStyle}
                  onChange={(e) => setState(prev => ({ ...prev, imageStyle: e.target.value as ImageStyle }))}
                >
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
                <select 
                  className="w-full input-base pl-3 pr-8 py-2 rounded-lg text-xs font-bold text-slate-300 uppercase tracking-wider appearance-none cursor-pointer"
                  value={state.language}
                  onChange={(e) => setState(prev => ({ ...prev, language: e.target.value }))}
                >
                  <option value="Auto Detect">Auto Detect</option>
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="Japanese">Japanese</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" />
              </div>
            </div>

            <button 
              onClick={state.isGenerating ? stopGeneration : handleGenerateStoryboard}
              disabled={!state.isGenerating && !state.text}
              className={cn(
                "px-6 py-2 rounded-lg font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2 shadow-lg",
                state.isGenerating 
                  ? "bg-slate-800 text-white" 
                  : "bg-red-600 hover:bg-red-700 text-white"
              )}
            >
              {state.isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 fill-current" />}
              {state.isGenerating ? "Processing" : "Generate Storyboard"}
            </button>
          </div>

          {/* Results List */}
          <div className="flex-1 overflow-y-auto custom-scroll p-6">
            <AnimatePresence mode="wait">
              {state.isGenerating ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                  <div className="relative">
                    <Loader2 className="w-12 h-12 text-red-600 animate-spin" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-lg font-bold text-white tabular-nums">{Math.round(progress)}%</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                      {currentStep === 'initializing-pipeline' ? "Analyzing Script..." :
                       currentStep === 'generating-prompts' ? "Creating Visual Beats..." :
                       "Finalizing..."}
                    </p>
                  </div>
                </div>
              ) : currentStep === 'error' ? (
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
                    className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded text-[10px] font-bold uppercase tracking-widest"
                  >
                    Retry
                  </button>
                </div>
              ) : state.imagePrompts.length > 0 ? (
                <div className="max-w-4xl mx-auto space-y-8">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Synchronized Storyboard</h3>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 font-mono font-semibold tracking-wide">
                        Synchronized Sequence
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={downloadPrompts} className="text-[9px] font-bold text-slate-500 hover:text-red-500 uppercase tracking-widest flex items-center gap-1.5">
                        <Download className="w-3 h-3" /> Export TXT
                      </button>
                      <button onClick={handleRegeneratePrompts} className="text-[9px] font-bold text-slate-500 hover:text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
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
                              <div key={i} className="card-base p-3.5 border-l-2 border-l-red-600/70 bg-slate-900/60">
                                <div className="flex items-center justify-between mb-1.5">
                                  <h5 className="text-[11px] font-bold text-white font-mono tracking-wider">{char.name}</h5>
                                  <span className="text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-950/70 text-red-400 border border-red-900/40 font-semibold">
                                    Locked Character
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-400 italic leading-relaxed">{char.appearance}</p>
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

                  <div className="space-y-4 pb-10">
                    {state.imagePrompts.map((p, idx) => (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={p.id} 
                        className="card-base p-5 hover:bg-slate-900/80 transition-colors"
                      >
                         <div className="flex justify-between items-center mb-3">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-red-500 uppercase">Beat {idx + 1}</span>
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
                                className="text-[10px] font-mono text-slate-400 hover:text-white transition-colors flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700"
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
                         <p className="text-xs text-slate-300 leading-relaxed italic">
                           {p.prompt}
                         </p>
                      </motion.div>
                    ))}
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
          
          {/* Simple Status Footer */}
          <footer className="h-8 border-t border-slate-800 px-6 flex items-center justify-between text-[9px] text-slate-700 font-bold uppercase tracking-widest">
            <span>Vengeance v1.2</span>
            <div className="flex gap-4 items-center">
              <span className={cn("w-1.5 h-1.5 rounded-full", state.isGenerating ? "bg-amber-500 animate-pulse" : "bg-emerald-500")} />
              <span>{state.isGenerating ? "Processing" : "Ready"}</span>
            </div>
          </footer>
        </section>
      </main>

      {/* Floating Clear Button */}
      <button 
        onClick={handleClear}
        className="fixed bottom-12 right-6 p-3 bg-slate-900 border border-slate-800 rounded-full text-slate-600 hover:text-red-500 hover:border-red-500/50 transition-all shadow-xl"
        title="Clear Session"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
