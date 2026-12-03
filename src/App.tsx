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
  Languages,
  FileText
} from 'lucide-react';
import JSZip from 'jszip';
import { 
  ImageStyle, 
  ProjectState, 
  ImagePrompt,
  PackagingInputs,
  PackagingResult,
  DynamicPacingConfig,
  DEFAULT_DYNAMIC_PACING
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
  segmentScriptWithDynamicPacing,
  formatTimestamp,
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
  isGeneratingPackaging: false,
  dynamicPacingConfig: DEFAULT_DYNAMIC_PACING
};

export default function App() {
  const [state, setState] = useState<ProjectState>(INITIAL_PROJECT_STATE);

  const [currentStep, setCurrentStep] = useState<string>('idle'); // idle, generating-voice, generating-prompts, finished
  const [progress, setProgress] = useState(0);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('saved');
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [mobilePane, setMobilePane] = useState<'input' | 'output'>('input');
  const audioRef = useRef<HTMLAudioElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isResettingRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ type, message });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4000);
  };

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

  const loadWordTimestampedSample = () => {
    const sample = `[00:00.00] In [00:00.35] the [00:00.60] heart [00:00.95] of [00:01.25] the [00:01.50] dry [00:01.85] Jalisco [00:02.30] valley, [00:02.80]
[00:03.10] Maria [00:03.50] tightened [00:03.95] her [00:04.25] dusty [00:04.60] blue [00:04.90] rebozo. [00:05.40]
[00:05.70] Before [00:06.00] her [00:06.30] stood [00:06.70] Don [00:07.05] Rodolfo [00:07.50] on [00:07.80] his [00:08.10] black [00:08.45] stallion, [00:08.90]
[00:09.20] holding [00:09.60] the [00:09.90] forged [00:10.25] deed [00:10.60] to [00:10.90] her [00:11.20] family's [00:11.70] ancestral [00:12.20] rancho. [00:12.75]
[00:13.20] "Your [00:13.50] father [00:13.90] owed [00:14.30] everything [00:14.80] to [00:15.10] the [00:15.40] hacienda," [00:15.90] Don [00:16.20] Rodolfo [00:16.70] sneered, [00:17.20]
[00:17.60] his [00:17.90] silver [00:18.25] spurs [00:18.65] glinting [00:19.10] sharply [00:19.50] in [00:19.75] the [00:20.05] afternoon [00:20.60] sun. [00:21.10]
[00:21.50] "Sign [00:21.85] this [00:22.15] surrender, [00:22.70] or [00:23.00] my [00:23.30] pistoleros [00:23.90] will [00:24.20] burn [00:24.60] the [00:24.90] crops [00:25.30] tonight." [00:25.85]
[00:26.40] The [00:26.70] peones [00:27.10] watched [00:27.50] in [00:27.80] fearful [00:28.25] silence, [00:28.70]
[00:29.10] knowing [00:29.50] that [00:29.80] no [00:30.10] one [00:30.40] had [00:30.70] ever [00:31.05] defied [00:31.55] the [00:31.85] master [00:32.25] of [00:32.50] Hacienda [00:33.00] del [00:33.30] Oro. [00:33.75]
[00:34.20] But [00:34.50] Maria [00:34.90] did [00:35.20] not [00:35.50] flinch. [00:35.95]
[00:36.40] Slowly, [00:36.90] with [00:37.20] unwavering [00:37.85] calmness, [00:38.35]
[00:38.75] she [00:39.05] drew [00:39.40] a [00:39.70] wax-sealed [00:40.40] parchment [00:41.00] from [00:41.35] inside [00:41.75] her [00:42.05] embroidered [00:42.75] bodice. [00:43.25]
[00:43.80] It [00:44.10] was [00:44.35] the [00:44.65] presidential [00:45.35] land [00:45.75] decree [00:46.20] bearing [00:46.70] the [00:47.00] official [00:47.50] stamp [00:47.95] of [00:48.20] the [00:48.50] supreme [00:49.05] court. [00:49.60]
[00:50.20] For [00:50.55] thirty [00:51.05] years, [00:51.50] the [00:51.80] Rodolfo [00:52.30] dynasty [00:52.80] had [00:53.10] seized [00:53.60] the [00:53.90] land [00:54.30] of [00:54.60] humble [00:55.05] campesinos [00:55.70] through [00:56.10] terror [00:56.55] and [00:56.85] bribery, [00:57.35] forcing [00:57.85] generations [00:58.50] into [00:58.85] debt [00:59.25] slavery [00:59.75] while [01:00.10] building [01:00.60] an [01:00.85] empire [01:01.30] of [01:01.60] stolen [01:02.10] sugar [01:02.60] and [01:02.90] cattle. [01:03.45]
[01:04.10] But [01:04.40] now, [01:04.85] the [01:05.15] federal [01:05.70] magistrates [01:06.40] had [01:06.75] finalized [01:07.45] the [01:07.75] audit, [01:08.20] revoking [01:08.80] every [01:09.25] fraudulent [01:09.95] title [01:10.40] and [01:10.75] returning [01:11.35] full [01:11.75] autonomy [01:12.45] to [01:12.75] the [01:13.05] communal [01:13.65] rancho [01:14.20] elders. [01:14.75]
[01:15.50] The [01:15.85] patron's [01:16.45] smile [01:16.90] collapsed [01:17.50] into [01:17.85] pure [01:18.25] disbelief [01:18.90] as [01:19.25] Maria [01:19.70] spoke: [01:20.15] "The [01:20.50] land [01:20.90] belongs [01:21.45] to [01:21.75] those [01:22.15] who [01:22.45] work [01:22.85] it. [01:23.30] Your [01:23.70] reign [01:24.15] ends [01:24.60] today." [01:25.20]`;

    setState(prev => ({
      ...prev,
      text: sample,
      isAlreadyCleaned: true,
      dynamicPacingConfig: {
        ...(prev.dynamicPacingConfig || DEFAULT_DYNAMIC_PACING),
        enabled: true
      }
    }));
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
    state.minBeatDuration ?? 0,
    state.dynamicPacingConfig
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
    setMobilePane('input');
    showToast('Session reset and local storage cleared.', 'success');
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
        showToast("Project loaded successfully.", "success");
      }
    } catch (err) {
      showToast("Failed to load project file. Please verify it is a valid JSON export.", "error");
    }
    // Reset input
    e.target.value = '';
  };

  const downloadCleanScript = () => {
    if (!state.cleanScript) return;
    const blob = new Blob([state.cleanScript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    downloadFile(url, "script.txt");
    URL.revokeObjectURL(url);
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
    if (!state.text.trim()) {
      const msg = "Please enter or paste your script in the editor first before generating a storyboard.";
      setErrorDetails(msg);
      showToast(msg, "error");
      setCurrentStep('idle');
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setMobilePane('output');
    setErrorDetails(null);
    setCurrentStep('initializing-pipeline');
    setProgress(5);
    setState(prev => ({
      ...prev,
      isGenerating: true,
      hasGeneratedPrompts: true,
      imagePrompts: []
    }));

    const isDynamicPacing = !!state.dynamicPacingConfig?.enabled;
    const isTimestamped = state.scriptMode === 'timestamped' && !isDynamicPacing;

    try {
      const styleToUse = state.imageStyle === ImageStyle.CUSTOM ? state.customStyle || 'cinematic' : state.imageStyle;
      
      const hasTimestamps = state.text.includes('[') || state.text.includes('-->') || /^\s*\d+:\d+/m.test(state.text) || /"(?:word|text|start)"\s*:/.test(state.text) || state.text.trim().startsWith('{');
      const scriptTask = (state.isAlreadyCleaned || isTimestamped || isDynamicPacing) ? Promise.resolve(state.text) : extractSpokenScript(state.text);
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
        minBeatDurationToUse,
        state.dynamicPacingConfig
      );

      const isDynamicPacingEnabled = isDynamicPacing;
      let estDuration = plannedCalc.duration;
      let initialPrompts: ImagePrompt[] = [];
      let dynamicScenesForPipeline: any[] = [];

      if (isDynamicPacing) {
        dynamicScenesForPipeline = segmentScriptWithDynamicPacing(
          cleanScript,
          state.dynamicPacingConfig!,
          state.customDuration
        );
        if (dynamicScenesForPipeline.length === 0) {
          throw new Error("Unable to segment script with Dynamic Retention Pacing. Please ensure your script contains text or timestamps.");
        }
        estDuration = plannedCalc.duration;
        initialPrompts = dynamicScenesForPipeline.map((s, idx) => ({
          id: crypto.randomUUID(),
          timestamp: s.seconds,
          duration: s.durationSec,
          phase: s.phase,
          scriptLine: s.text,
          prompt: '',
          status: idx < batchSizeToUse ? 'in-progress' : 'pending'
        }));
      } else if (isTimestamped) {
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

      if (isDynamicPacing) {
        await generateTimestampedImagePrompts(
          dynamicScenesForPipeline,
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
      } else if (isTimestamped) {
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
        console.error("[Vengeance Studio]", error);
        let msg = "Generation Interrupted";
        try {
          const errObj = JSON.parse(error.message);
          if (errObj.error?.message) msg = errObj.error.message;
        } catch {
          msg = error?.message || msg;
        }
        if (msg.includes("503") || msg.includes("high demand") || msg.includes("UNAVAILABLE")) {
          msg = "The AI service is experiencing temporary peak load. Please retry in a few moments or click Resume.";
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

    setMobilePane('output');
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

    const isDynamicPacing = !!state.dynamicPacingConfig?.enabled;
    const isTimestamped = state.scriptMode === 'timestamped' && !isDynamicPacing;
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

      if (state.dynamicPacingConfig?.enabled) {
        const dynamicScenes = segmentScriptWithDynamicPacing(
          scriptToUse,
          state.dynamicPacingConfig,
          state.customDuration
        );
        await generateTimestampedImagePrompts(
          dynamicScenes,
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
      } else if (isTimestamped) {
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
    if ((!state.cleanScript && !state.text.trim()) || state.isGenerating) return;
    handleGenerateStoryboard();
  };

  const handleGenerate = async () => {
    handleGenerateStoryboard();
  };

  const loadSampleScript = () => {
    const sample = `Elena pushed open the heavy oak doors of the Valderrama estate, her emerald dress rustling against the cold marble floor. 
Across the dimly lit living room, Victor stood beside the blazing stone fireplace, swirling amber liquor in his crystal glass. 
"You shouldn't have returned, Elena," Victor said coldly, without turning around.
Elena held up the sealed gold envelope, her eyes flashing with defiance. "This envelope contains the truth about what happened five years ago. And tonight, everyone will know."
Victor turned slowly, his jaw clenched in fury as the shadows flickered across his face.`;
    setState(prev => ({
      ...prev,
      text: sample,
      isAlreadyCleaned: false
    }));
    setErrorDetails(null);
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
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setShowResetModal(true);
  };

  const [isExtractingPackaging, setIsExtractingPackaging] = useState(false);
  const [isGeneratingPackaging, setIsGeneratingPackaging] = useState(false);

  const handleAutoExtractPackaging = async () => {
    if (!state.text.trim()) {
      showToast("Please write or paste a narrative script in the editor first.", "error");
      setMobilePane('input');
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
      showToast("Story parameters extracted from script.", "success");
    } catch (err: any) {
      console.error("Auto-extract failed:", err);
      showToast("Could not auto-extract parameters from script: " + (err?.message || err), "error");
    } finally {
      setIsExtractingPackaging(false);
    }
  };

  const handleGeneratePackaging = async () => {
    const inputs = state.packagingInputs || DEFAULT_PACKAGING_INPUTS;
    setIsGeneratingPackaging(true);
    setMobilePane('output');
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
      showToast("Thumbnail prompt, titles, and description ready.", "success");
    } catch (err: any) {
      console.error("Thumbnail/Metadata generation failed:", err);
      showToast(`Failed to generate thumbnail and metadata: ${err?.message || err}`, "error");
    } finally {
      setIsGeneratingPackaging(false);
    }
  };

  const completedPrompts = state.imagePrompts.filter(p => p.prompt && p.prompt.trim().length > 0);
  const completedCount = completedPrompts.length;
  const totalBeats = state.imagePrompts.length;
  const hasIncomplete = totalBeats > 0 && completedCount < totalBeats;

  return (
    <div className="min-h-screen md:h-screen bg-slate-950 text-slate-200 flex flex-col font-sans md:overflow-hidden">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur-sm z-20 flex-shrink-0 px-3 sm:px-6 py-2.5 sm:py-0 sm:h-16 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-6">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center font-bold text-white shadow-sm shrink-0">V</div>
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap">
            Vengeance Studio
          </h1>
        </div>

        {/* Workspace Mode Switcher Tabs */}
        <div className="order-3 sm:order-2 w-full sm:w-auto flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 shadow-inner">
          <button
            type="button"
            onClick={() => setState(prev => ({ ...prev, activeTab: 'storyboard' }))}
            className={cn(
              "flex-1 sm:flex-initial px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0",
              state.activeTab !== 'packaging'
                ? "bg-slate-800 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            )}
            title={`Storyboard visual prompts language: ${state.language}`}
          >
            <Film className="w-3.5 h-3.5 text-red-500 shrink-0" />
            <span className="sm:hidden">Storyboard</span>
            <span className="hidden sm:inline">Storyboard Beats</span>
            <span className="text-[10px] font-mono text-slate-400 hidden lg:inline">
              · {state.language}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setState(prev => ({ ...prev, activeTab: 'packaging' }))}
            className={cn(
              "flex-1 sm:flex-initial px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0",
              state.activeTab === 'packaging'
                ? "bg-red-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            )}
            title={`Thumbnail & metadata language: ${state.packagingInputs?.language || 'Spanish'}`}
          >
            <Youtube className="w-3.5 h-3.5 fill-current shrink-0" />
            <span className="sm:hidden">Packaging</span>
            <span className="hidden sm:inline">Thumbnail & Metadata</span>
            <span className={cn(
              "text-[10px] font-mono hidden lg:inline",
              state.activeTab === 'packaging' ? "text-red-100" : "text-slate-400"
            )}>
              · {state.packagingInputs?.language || 'Spanish'}
            </span>
          </button>
        </div>

        <div className="order-2 sm:order-3 flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden xl:flex items-center gap-1.5 text-[11px] text-slate-400 font-medium whitespace-nowrap">
            {saveStatus === 'saving' && <RefreshCw className="w-3 h-3 text-slate-400 animate-spin" />}
            {saveStatus === 'saved' && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
            <span>{saveStatus === 'saving' ? 'Saving...' : 'Saved'}</span>
          </div>

          <div className="h-5 w-px bg-slate-800 hidden xl:block" />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              id="reset-session-header-btn"
              type="button"
              onClick={() => setShowResetModal(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs text-slate-400 hover:text-red-400 hover:bg-red-950/40 border border-slate-800 hover:border-red-900/50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Reset session and clean local storage"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="font-semibold text-[11px] hidden md:inline">Reset</span>
            </button>
            <button
              id="export-project-btn"
              type="button"
              onClick={handleExport}
              className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Export Project JSON"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              id="import-project-btn"
              type="button"
              onClick={handleImportClick}
              className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Import Project JSON"
            >
              <FileDown className="w-4 h-4" />
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleFileImport} />
          </div>
        </div>
      </header>

      {/* Mobile Pane Switcher (Visible below md breakpoint so neither panel clips) */}
      <div className="md:hidden px-3 py-2 bg-slate-900/80 border-b border-slate-800 flex items-center gap-1.5 sticky top-0 z-10 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => setMobilePane('input')}
          className={cn(
            "flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap",
            mobilePane === 'input'
              ? "bg-slate-800 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          )}
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Script & Pacing</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('output')}
          className={cn(
            "flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap",
            mobilePane === 'output'
              ? "bg-red-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          )}
        >
          {state.activeTab === 'packaging' ? (
            <>
              <Youtube className="w-3.5 h-3.5" />
              <span>Packaging{state.packagingResult ? ' · Ready' : ''}</span>
            </>
          ) : (
            <>
              <Film className="w-3.5 h-3.5" />
              <span className="tabular-nums">
                Storyboard{totalBeats > 0 ? ` (${completedCount}/${totalBeats})` : ''}
              </span>
            </>
          )}
        </button>
      </div>

      <main className="flex-1 flex flex-col md:flex-row md:overflow-hidden min-h-0">
        {/* Left: Input Panel */}
        <section
          className={cn(
            "w-full md:w-[44%] lg:w-[40%] xl:w-[37%] flex-col md:border-r border-slate-800 bg-slate-950 md:h-full md:overflow-hidden",
            mobilePane === 'input' ? "flex" : "hidden md:flex"
          )}
        >
          <div className="p-4 sm:p-5 flex flex-col flex-1 md:overflow-y-auto custom-scroll space-y-3.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Edit3 className="w-3.5 h-3.5" />
                  Script Input
                </h2>
                {state.durationEstimate > 0 && (
                  <div className="flex items-center gap-1.5 text-red-400 font-mono text-[11px] tabular-nums">
                    <Clock className="w-3 h-3" />
                    <span>~{Math.ceil(state.durationEstimate)}s</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                {!state.text && (
                  <button
                    type="button"
                    onClick={loadSampleScript}
                    className="text-[10px] text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20"
                    title="Load an example script to test storyboard generation immediately"
                  >
                    <FileText className="w-3 h-3" />
                    <span>Try Sample</span>
                  </button>
                )}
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
                    "flex items-center gap-1.5 group transition-colors cursor-pointer",
                    state.isAlreadyCleaned ? "text-red-500" : "text-slate-500 hover:text-slate-400"
                  )}
                  title="Skip AI cleaning if your script is already clean spoken narration"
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

            {/* Workflow Mode Selector Tabs (Strictly Mutually Exclusive) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Film className="w-3 h-3 text-red-400" />
                  Pacing & Workflow Engine
                </span>
                {state.dynamicPacingConfig?.enabled ? (
                  <span className="text-[9px] font-mono font-bold text-amber-400 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-600/40">
                    ⚡ Retention Optimizer Active
                  </span>
                ) : state.scriptMode === 'timestamped' ? (
                  <span className="text-[9px] font-mono font-bold text-blue-400 bg-blue-950/80 px-1.5 py-0.5 rounded border border-blue-600/40">
                    1:1 Timestamp Mode
                  </span>
                ) : (
                  <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                    Fixed Timing Mode
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 bg-slate-900 border border-slate-800 p-1 rounded-xl gap-1">
                <button
                  type="button"
                  onClick={() => setState(prev => ({
                    ...prev,
                    scriptMode: 'standard',
                    dynamicPacingConfig: {
                      ...(prev.dynamicPacingConfig || DEFAULT_DYNAMIC_PACING),
                      enabled: false
                    }
                  }))}
                  className={cn(
                    "py-2 px-1 text-[9px] font-extrabold uppercase tracking-wider rounded-lg transition-all cursor-pointer text-center",
                    !state.dynamicPacingConfig?.enabled && state.scriptMode !== 'timestamped' 
                      ? "bg-red-600 text-white shadow-md font-black"
                      : "text-slate-400 hover:text-slate-200"
                  )}
                >
                  Standard
                </button>
                <button
                  type="button"
                  onClick={() => setState(prev => ({
                    ...prev,
                    scriptMode: 'timestamped',
                    dynamicPacingConfig: {
                      ...(prev.dynamicPacingConfig || DEFAULT_DYNAMIC_PACING),
                      enabled: false
                    }
                  }))}
                  className={cn(
                    "py-2 px-1 text-[9px] font-extrabold uppercase tracking-wider rounded-lg transition-all cursor-pointer text-center",
                    !state.dynamicPacingConfig?.enabled && state.scriptMode === 'timestamped'
                      ? "bg-red-600 text-white shadow-md font-black"
                      : "text-slate-400 hover:text-slate-200"
                  )}
                >
                  Timestamped (1:1)
                </button>
                <button
                  type="button"
                  onClick={() => setState(prev => ({
                    ...prev,
                    dynamicPacingConfig: {
                      ...(prev.dynamicPacingConfig || DEFAULT_DYNAMIC_PACING),
                      enabled: true
                    }
                  }))}
                  className={cn(
                    "py-2 px-1 text-[9px] font-extrabold uppercase tracking-wider rounded-lg transition-all cursor-pointer text-center flex items-center justify-center gap-1",
                    state.dynamicPacingConfig?.enabled
                      ? "bg-amber-500 text-slate-950 shadow-md font-black"
                      : "text-amber-400 hover:text-amber-300"
                  )}
                >
                  <Zap className="w-3 h-3" />
                  <span>Dynamic Pacing</span>
                </button>
              </div>
            </div>

            {/* Script Textarea (Guaranteed Room, Never Squashed) */}
            <div className="space-y-1.5 flex flex-col">
              <textarea 
                className="w-full min-h-[220px] h-[250px] md:h-[270px] card-base bg-slate-900/50 p-4 text-xs text-slate-300 leading-relaxed focus:ring-1 focus:ring-red-600/50 outline-none font-mono custom-scroll resize-y" 
                placeholder={
                  state.dynamicPacingConfig?.enabled
                    ? "Enter narrative script or word-timestamped text here (No character limit — paste full word-by-word JSON or timestamps)...\n\nDynamic Retention Pacing will automatically generate fast cuts for the hook window and extended scenes for the story to cut image generation costs.\n\nExample:\n[00:00.00] Maria [00:00.35] tightened [00:00.60] her [00:00.95] dusty [00:01.25] blue [00:01.50] rebozo..."
                    : state.scriptMode === 'timestamped'
                      ? "Enter a timestamped script here (each timestamp produces EXACTLY one visual prompt).\n\nExample:\n[00:00] First-person POV stick mom with ponytail, blue vest starts walking\n[00:01] Suddenly, a glowing red '50% DISCOUNT' tag drops in front of her\n[00:03] She gasps in surprise, body shaking with hand-drawn wobble lines"
                      : "Paste your narrative script here..."
                }
                value={state.text}
                onChange={(e) => setState(prev => ({ ...prev, text: e.target.value }))}
              />
              <div className="flex justify-between items-center text-[9px] font-bold text-slate-600 uppercase tracking-widest px-1">
                <span>{state.text.trim().split(/\s+/).filter(w => w.length > 0).length} Words</span>
                <span className="font-mono text-amber-400 font-bold">
                  {beatCalc.beats} Planned {beatCalc.beats === 1 ? 'Beat' : 'Beats'}
                </span>
                <span className={state.dynamicPacingConfig?.enabled ? "text-amber-400/90 font-mono font-bold" : "text-slate-500 font-mono"}>
                  {state.text.length.toLocaleString()} Chars {state.dynamicPacingConfig?.enabled ? "(No Limit)" : ""}
                </span>
              </div>
            </div>

            {/* Mutually Exclusive Workflow Engine Controls */}
            {state.dynamicPacingConfig?.enabled ? (
              /* ================= 1. DYNAMIC RETENTION PACING CONTROLS ================= */
              <div className="p-3.5 rounded-xl border bg-gradient-to-br from-amber-950/30 via-slate-900 to-slate-900 border-amber-500/40 shadow-lg shadow-amber-950/20 space-y-3">
                {/* Header with Switch to Standard */}
                <div className="flex items-center justify-between pb-2 border-b border-amber-500/20">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-400">
                      <Zap className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white tracking-wide">
                          Dynamic Retention Pacing
                        </span>
                        <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Active Engine
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-tight">
                        Fast hook cuts + extended story scenes to slash image costs.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setState(prev => ({
                      ...prev,
                      dynamicPacingConfig: { ...(prev.dynamicPacingConfig || DEFAULT_DYNAMIC_PACING), enabled: false }
                    }))}
                    className="text-[10px] font-semibold text-slate-400 hover:text-amber-300 underline cursor-pointer"
                    title="Turn off dynamic pacing and return to standard workflow"
                  >
                    Turn Off
                  </button>
                </div>

                {/* Non-conflict active banner */}
                <div className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-[10px]">
                  <span className="text-amber-300 font-medium">
                    Standard fixed timing is <strong>bypassed</strong>.
                  </span>
                  <span className="text-amber-400 font-mono font-bold">
                    {beatCalc.beats} Beats Planned
                  </span>
                </div>

                {/* Phase 1: Hook Window */}
                <div className="p-2.5 rounded-lg bg-slate-950/60 border border-amber-500/20 space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Phase 1: Hook Window (First {state.dynamicPacingConfig.hookCutoffSec}s)
                    </span>
                    <span className="text-[9px] font-mono text-amber-400/90 font-semibold">
                      Fast Retention Cuts
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        Cutoff Until
                      </label>
                      <select
                        value={state.dynamicPacingConfig.hookCutoffSec}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          setState(prev => ({
                            ...prev,
                            dynamicPacingConfig: { ...(prev.dynamicPacingConfig || DEFAULT_DYNAMIC_PACING), hookCutoffSec: val }
                          }));
                        }}
                        className="w-full input-base px-2 py-1.5 rounded-lg text-xs text-white bg-slate-900 border-slate-700 font-mono"
                      >
                        <option value="30">30 sec</option>
                        <option value="45">45 sec (Default)</option>
                        <option value="60">1 min (60s)</option>
                        <option value="90">1m 30s (90s)</option>
                        <option value="105">1m 45s (105s)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        Min Timing (&gt;)
                      </label>
                      <select
                        value={state.dynamicPacingConfig.hookMinSec}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          setState(prev => ({
                            ...prev,
                            dynamicPacingConfig: { ...(prev.dynamicPacingConfig || DEFAULT_DYNAMIC_PACING), hookMinSec: val }
                          }));
                        }}
                        className="w-full input-base px-2 py-1.5 rounded-lg text-xs text-white bg-slate-900 border-slate-700 font-mono"
                      >
                        <option value="1">&gt; 1 sec</option>
                        <option value="2">&gt; 2 sec</option>
                        <option value="3">&gt; 3 sec (Default)</option>
                        <option value="4">&gt; 4 sec</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        Max Timing (&lt;)
                      </label>
                      <select
                        value={state.dynamicPacingConfig.hookMaxSec}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          setState(prev => ({
                            ...prev,
                            dynamicPacingConfig: { ...(prev.dynamicPacingConfig || DEFAULT_DYNAMIC_PACING), hookMaxSec: val }
                          }));
                        }}
                        className="w-full input-base px-2 py-1.5 rounded-lg text-xs text-white bg-slate-900 border-slate-700 font-mono"
                      >
                        <option value="5">&lt; 5 sec (Default)</option>
                        <option value="6">&lt; 6 sec</option>
                        <option value="7">&lt; 7 sec</option>
                        <option value="8">&lt; 8 sec</option>
                        <option value="9">&lt; 9 sec</option>
                        <option value="10">&lt; 10 sec</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Phase 2: Story Body */}
                <div className="p-2.5 rounded-lg bg-slate-950/60 border border-blue-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-400" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                        Phase 2: Remaining Video (After {state.dynamicPacingConfig.hookCutoffSec}s)
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-emerald-400 font-bold">
                      💰 Big Image Savings
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        Min Timing (&gt;)
                      </label>
                      <select
                        value={state.dynamicPacingConfig.bodyMinSec}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          setState(prev => ({
                            ...prev,
                            dynamicPacingConfig: { ...(prev.dynamicPacingConfig || DEFAULT_DYNAMIC_PACING), bodyMinSec: val }
                          }));
                        }}
                        className="w-full input-base px-2 py-1.5 rounded-lg text-xs text-white bg-slate-900 border-slate-700 font-mono"
                      >
                        <option value="15">&gt; 15 sec</option>
                        <option value="20">&gt; 20 sec (Default)</option>
                        <option value="25">&gt; 25 sec</option>
                        <option value="30">&gt; 30 sec</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        Max Timing (&lt;)
                      </label>
                      <select
                        value={state.dynamicPacingConfig.bodyMaxSec}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          setState(prev => ({
                            ...prev,
                            dynamicPacingConfig: { ...(prev.dynamicPacingConfig || DEFAULT_DYNAMIC_PACING), bodyMaxSec: val }
                          }));
                        }}
                        className="w-full input-base px-2 py-1.5 rounded-lg text-xs text-white bg-slate-900 border-slate-700 font-mono"
                      >
                        <option value="30">&lt; 30 sec</option>
                        <option value="40">&lt; 40 sec</option>
                        <option value="50">&lt; 50 sec (Default)</option>
                        <option value="60">&lt; 60 sec</option>
                        <option value="75">&lt; 75 sec</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Batch Size & Live Cost Savings */}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-400" /> Batch:
                    </label>
                    <select
                      value={state.batchSize || 50}
                      onChange={(e) => setState(prev => ({ ...prev, batchSize: parseInt(e.target.value, 10) }))}
                      className="input-base px-2 py-1 rounded-md text-xs text-white bg-slate-900 border-slate-700 font-mono"
                    >
                      <option value="50">50 / Batch</option>
                      <option value="25">25 / Batch</option>
                      <option value="15">15 / Batch</option>
                    </select>
                  </div>

                  <div className="p-1.5 px-2.5 rounded-lg bg-emerald-950/60 border border-emerald-800/40 text-[11px] font-mono font-bold text-emerald-300">
                    ⚡ {beatCalc.hookBeats ?? 0} Hook + 🎬 {beatCalc.bodyBeats ?? 0} Story • ~{beatCalc.savingsPercent ?? 0}% Saved
                  </div>
                </div>

                {/* Word-by-Word Timestamp Sample Button */}
                <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-800/60">
                  <span>Supports word timestamps or plain text</span>
                  <button
                    type="button"
                    onClick={loadWordTimestampedSample}
                    className="text-amber-400 hover:text-amber-300 font-semibold underline flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" /> Load Word-Timestamped Sample
                  </button>
                </div>
              </div>
            ) : state.scriptMode === 'timestamped' ? (
              /* ================= 2. TIMESTAMPED WORKFLOW CONTROLS ================= */
              <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-800/80">
                  <span className="text-[11px] font-semibold text-slate-200 tabular-nums">
                    Calculated Output: <strong className="text-white font-mono">{beatCalc.beats}</strong> Visual {beatCalc.beats === 1 ? 'Beat' : 'Beats'}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-blue-400">
                    {state.batchSize || 50} Prompts / Batch
                  </span>
                </div>

                <div className="space-y-3 pt-0.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Timer className="w-3 h-3 text-red-400" />
                        Timestamp Preservation
                      </label>
                      <select
                        value={state.minBeatDuration ?? 0}
                        onChange={(e) => setState(prev => ({ ...prev, minBeatDuration: parseInt(e.target.value, 10) }))}
                        className="w-full input-base px-2.5 py-2 rounded-lg text-xs text-white bg-slate-900 border-slate-700"
                      >
                        <option value="0">Preserve All (1:1 Exact Match)</option>
                        <option value="2">Merge scenes &lt; 2s</option>
                        <option value="3">Merge scenes &lt; 3s (Voiceover Pacing)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Zap className="w-3 h-3 text-amber-400" />
                        Batch Size
                      </label>
                      <select
                        value={state.batchSize || 50}
                        onChange={(e) => setState(prev => ({ ...prev, batchSize: parseInt(e.target.value, 10) }))}
                        className="w-full input-base px-2.5 py-2 rounded-lg text-xs text-white bg-slate-900 border-slate-700 font-mono"
                      >
                        <option value="50">50 Prompts / Batch</option>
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
              </div>
            ) : (
              /* ================= 3. STANDARD WORKFLOW CONTROLS ================= */
              <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-800/80">
                  <span className="text-[11px] font-semibold text-slate-200 tabular-nums">
                    Calculated Output: <strong className="text-white font-mono">{beatCalc.beats}</strong> Visual {beatCalc.beats === 1 ? 'Beat' : 'Beats'}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-emerald-400">
                    {state.batchSize || 50} Prompts / Batch
                  </span>
                </div>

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
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <button
                        type="button"
                        onClick={() => setState(prev => ({ ...prev, targetBeatCount: 50 }))}
                        className={cn(
                          "py-2 px-2 rounded-lg text-xs font-mono font-bold transition-all border text-center flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap",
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
                          "py-2 px-2 rounded-lg text-xs font-mono font-bold transition-all border text-center cursor-pointer whitespace-nowrap",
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
                          "py-2 px-2 rounded-lg text-xs font-mono font-bold transition-all border text-center cursor-pointer whitespace-nowrap",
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
                          className="w-full h-full min-h-[34px] py-1.5 px-2 rounded-lg text-xs font-mono text-white bg-slate-900 border border-slate-700 text-center placeholder:text-slate-600 focus:border-red-500 outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
              </div>
            )}
          </div>
        </section>

        {/* Right: Output Panel */}
        <section
          className={cn(
            "flex-1 flex-col bg-slate-950 md:h-full md:overflow-hidden min-w-0",
            mobilePane === 'output' ? "flex" : "hidden md:flex"
          )}
        >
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
              <div className="p-3.5 sm:p-4 border-b border-slate-800 bg-slate-900/50 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 min-w-0">
                    <div className="relative">
                      <select
                        className="w-full input-base pl-3 pr-8 py-2.5 rounded-lg text-xs font-bold text-slate-200 tracking-wide appearance-none cursor-pointer"
                        value={state.imageStyle}
                        onChange={(e) => setState(prev => ({ ...prev, imageStyle: e.target.value as ImageStyle }))}
                        aria-label="Visual Style Preset"
                      >
                        <option value={ImageStyle.CINEMATIC_HISTORICAL_ENGRAVING}>The Unseen Past (Historical Engraving)</option>
                        <option value={ImageStyle.MEXICAN_WESTERN_1930S}>Mexican Telenovela Western 1930s</option>
                        <option value={ImageStyle.FACELESS_SILHOUETTE}>Faceless Silhouette (Mexican Interior)</option>
                        <option value={ImageStyle.FINANCE_SKETCHNOTE}>Finance Sketchnote</option>
                        <option value={ImageStyle.TELENOVELA_DRAMA}>Telenovela Drama Illustration</option>
                        <option value={ImageStyle.QALB_NOOR}>Qalb Noor (Sacred Geometry)</option>
                        <option value={ImageStyle.NOIR_90S}>90s Mystery Noir</option>
                        <option value={ImageStyle.STICKMAN}>Stickmen Animation Style</option>
                        <option value={ImageStyle.PREHISTORIC_COMPARISON}>Prehistoric Comparison (Normal vs Ancient)</option>
                        <option value={ImageStyle.CINEMATIC}>Modern Cinematic</option>
                        <option value={ImageStyle.NOIR}>Classic Noir</option>
                        <option value={ImageStyle.GRITTY}>Gritty / Raw</option>
                        <option value={ImageStyle.CYBERPUNK}>Cyberpunk</option>
                        <option value={ImageStyle.ANIME}>Anime Style</option>
                        <option value={ImageStyle.CUSTOM}>Custom Style...</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                    </div>

                    <div className="relative">
                      <div className="absolute left-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none text-slate-400">
                        <Languages className="w-3.5 h-3.5 text-blue-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 hidden xl:inline">
                          Prompts:
                        </span>
                      </div>
                      <select
                        id="storyboard-beats-language-select"
                        className="w-full input-base pl-8 xl:pl-24 pr-8 py-2.5 rounded-lg text-xs font-bold text-slate-200 tracking-wide appearance-none cursor-pointer"
                        value={state.language}
                        onChange={(e) => setState(prev => ({ ...prev, language: e.target.value }))}
                        title="Target language specifically for Storyboard Beat visual prompts"
                        aria-label="Prompt Target Language"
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
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                    {hasIncomplete && !state.isGenerating && (
                      <button
                        type="button"
                        onClick={handleResumeGeneration}
                        className="flex-1 sm:flex-initial px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
                        title="Resume generation from last completed beat"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span className="tabular-nums">Resume ({completedCount}/{totalBeats})</span>
                      </button>
                    )}

                    <button
                      type="button"
                      id="generate-storyboard-btn"
                      onClick={state.isGenerating ? stopGeneration : handleGenerateStoryboard}
                      className={cn(
                        "flex-1 sm:flex-initial px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap",
                        state.isGenerating
                          ? "bg-slate-800 text-red-400 hover:bg-slate-700 border border-red-500/30"
                          : !state.text.trim()
                            ? "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 hover:text-white"
                            : "bg-red-600 hover:bg-red-500 text-white"
                      )}
                    >
                      {state.isGenerating ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 text-red-400 animate-spin" />
                          <span>Stop Generation</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5 fill-current" />
                          <span className="tabular-nums">
                            {hasIncomplete
                              ? `Restart All (${beatCalc.beats} Beats)`
                              : beatCalc.beats > 0
                                ? `Generate (${beatCalc.beats} Beats)`
                                : 'Generate Storyboard'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {state.imageStyle === ImageStyle.CUSTOM && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                    <label htmlFor="custom-style-input" className="text-[11px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
                      Custom Visual Style:
                    </label>
                    <input
                      id="custom-style-input"
                      type="text"
                      value={state.customStyle || ''}
                      onChange={(e) => setState(prev => ({ ...prev, customStyle: e.target.value }))}
                      placeholder="e.g., 1970s Italian giallo cinema, warm tungsten rim light, 35mm Kodak grain, shallow DOF..."
                      className="flex-1 input-base px-3 py-2 rounded-lg text-xs text-white"
                    />
                  </div>
                )}
              </div>

          {/* Banner notification for error / validation details */}
          {errorDetails && !state.isGenerating && (
            <div className="mx-3.5 sm:mx-6 mt-3 p-3 rounded-lg bg-red-950/40 border border-red-800/60 flex items-start justify-between gap-3 text-red-300 text-xs">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                <span className="leading-relaxed">{errorDetails}</span>
              </div>
              <button 
                onClick={() => setErrorDetails(null)} 
                className="text-red-400 hover:text-white text-[10px] font-bold uppercase cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Results List */}
          <div className="flex-1 overflow-y-auto custom-scroll p-3.5 sm:p-6">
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
                            <h4 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                              Canonical Character Roster ({state.characters.length})
                            </h4>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {state.characters.map((char, i) => (
                              <div key={i} className="card-base p-3.5 bg-slate-900/70 space-y-2.5">
                                <div className="flex items-center justify-between gap-2">
                                  <h5 className="text-xs font-bold text-white font-mono tracking-wide truncate">{char.name}</h5>
                                  <span className="text-[10px] text-red-400 font-semibold shrink-0">
                                    Locked
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 leading-relaxed">{char.appearance}</p>

                                {/* Locked Dress Color & Outfit Wardrobe Lock */}
                                <div className="pt-2 border-t border-slate-800/80 space-y-2">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400 font-mono">
                                      Dress Color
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
                                      className="text-[11px] font-mono font-semibold text-amber-200 bg-slate-950 border border-slate-800 rounded px-2 py-1 focus:border-amber-400 outline-none w-36 sm:w-44 text-right"
                                      title="Locked dress/clothing color repeated across all storyboard beats to prevent wardrobe drift"
                                    />
                                  </div>
                                  
                                  <div className="space-y-1">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 font-mono block">
                                      Locked Wardrobe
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
                                      className="w-full text-[11px] font-mono text-slate-300 bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 focus:border-red-500/50 outline-none"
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
                            <h4 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                              Master Scene Environments ({state.environments.length})
                            </h4>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {state.environments.map((env, i) => (
                              <div key={i} className="card-base p-3.5 bg-slate-900/70">
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                  <h5 className="text-xs font-bold text-cyan-300 font-mono tracking-wide truncate">{env.name}</h5>
                                  <span className="text-[10px] text-cyan-400 font-semibold shrink-0">
                                    Locked
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 leading-relaxed">{env.visualDetails}</p>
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
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[10px] font-bold text-red-500 uppercase">Beat {idx + 1}</span>
                                  <span className="flex items-center gap-1 text-[9px] font-mono font-semibold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                                    <CheckCircle2 className="w-3 h-3" /> Ready
                                  </span>
                                  {p.phase && (
                                    <span className={cn(
                                      "text-[9px] font-mono font-semibold px-2 py-0.5 rounded border flex items-center gap-1",
                                      p.phase === 'hook' 
                                        ? "text-amber-300 bg-amber-950/60 border-amber-600/40" 
                                        : "text-blue-300 bg-blue-950/60 border-blue-600/40"
                                    )}>
                                      {p.phase === 'hook' ? '⚡ Hook Cut' : '🎬 Story Scene'}
                                      {p.duration ? ` (${p.duration}s)` : ''}
                                    </span>
                                  )}
                                  {idx > 0 && (
                                    <span className="text-[9px] text-emerald-400/80 font-mono flex items-center gap-1 bg-emerald-950/30 px-1.5 py-0.5 rounded border border-emerald-900/40">
                                      ↳ Continues from Beat {idx}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                                    {p.timestamp}s
                                  </span>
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
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-bold text-amber-400 uppercase">Beat {idx + 1}</span>
                                <span className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/40 animate-pulse">
                                  <Loader2 className="w-2.5 h-2.5 animate-spin text-amber-400" /> In Progress...
                                </span>
                                {p.phase && (
                                  <span className={cn(
                                    "text-[9px] font-mono font-semibold px-2 py-0.5 rounded border",
                                    p.phase === 'hook' ? "text-amber-300 bg-amber-950/60 border-amber-600/40" : "text-blue-300 bg-blue-950/60 border-blue-600/40"
                                  )}>
                                    {p.phase === 'hook' ? '⚡ Hook Cut' : '🎬 Story Scene'}
                                    {p.duration ? ` (${p.duration}s)` : ''}
                                  </span>
                                )}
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
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="text-[10px] font-bold text-slate-500 uppercase">Beat {idx + 1}</span>
                              <span className="flex items-center gap-1 text-[9px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 font-medium">
                                <Clock className="w-2.5 h-2.5" /> Queued
                              </span>
                              {p.phase && (
                                <span className={cn(
                                  "text-[9px] font-mono font-semibold px-2 py-0.5 rounded border",
                                  p.phase === 'hook' ? "text-amber-400/80 bg-amber-950/40 border-amber-800/30" : "text-blue-400/80 bg-blue-950/40 border-blue-800/30"
                                )}>
                                  {p.phase === 'hook' ? '⚡ Hook Cut' : '🎬 Story Scene'}
                                  {p.duration ? ` (${p.duration}s)` : ''}
                                </span>
                              )}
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
          
        </section>
      </main>

      {/* Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.15 }}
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
                  className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors flex items-center gap-1.5 shadow-lg cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset & Clear</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Non-Blocking Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "fixed top-16 right-4 sm:right-6 z-50 max-w-sm flex items-start gap-2.5 px-4 py-2.5 rounded-xl border text-xs font-medium shadow-xl backdrop-blur-sm",
              toast.type === 'error'
                ? "bg-red-950/95 border-red-700/70 text-red-200"
                : toast.type === 'success'
                  ? "bg-emerald-950/95 border-emerald-700/70 text-emerald-200"
                  : "bg-slate-900/95 border-slate-700 text-slate-200"
            )}
            role="status"
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            )}
            <span className="leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-white text-[11px] font-bold ml-1 cursor-pointer"
              aria-label="Close notification"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
