import React, { useState } from 'react';
import { 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  RefreshCw, 
  Layers, 
  Eye, 
  HelpCircle, 
  KeyRound, 
  FileText, 
  Youtube, 
  Image as ImageIcon, 
  Flame, 
  ChevronDown, 
  ChevronUp, 
  Building2, 
  ShieldAlert, 
  Info,
  CheckCircle2,
  Clock,
  MessageSquare,
  Wand2,
  Languages,
  Users,
  User
} from 'lucide-react';
import { PackagingInputs, PackagingResult } from '../types';
import { 
  CHANNEL_PRESETS, 
  THUMBNAIL_PRESETS, 
  TITLE_DESC_PRESETS, 
  DEFAULT_PACKAGING_INPUTS 
} from '../services/packagingPresets';
import { cn, downloadFile } from '../lib/utils';

interface PackagingStudioProps {
  script: string;
  inputs: PackagingInputs;
  onUpdateInputs: (inputs: PackagingInputs | ((prev: PackagingInputs) => PackagingInputs)) => void;
  result?: PackagingResult;
  isGenerating: boolean;
  onGenerate: () => void;
  onAutoExtract: () => void;
  isExtracting: boolean;
}

export function PackagingStudio({
  script,
  inputs,
  onUpdateInputs,
  result,
  isGenerating,
  onGenerate,
  onAutoExtract,
  isExtracting
}: PackagingStudioProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showFormDrawer, setShowFormDrawer] = useState<boolean>(!result);
  const [activeDescTab, setActiveDescTab] = useState<'preview' | 'raw'>('preview');

  const selectedChannelPreset = CHANNEL_PRESETS[inputs.preset] || CHANNEL_PRESETS['lo-que-nadie-vio'];
  const selectedThumbnailPreset = THUMBNAIL_PRESETS.find(p => p.id === inputs.thumbnailPreset) || THUMBNAIL_PRESETS[0];
  const selectedTitleDescPreset = TITLE_DESC_PRESETS.find(p => p.id === inputs.titleDescPreset) || TITLE_DESC_PRESETS[0];

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadPackage = () => {
    if (!result) return;
    const content = `=====================================================
CHANNEL: "${selectedChannelPreset.channelName}" - YOUTUBE PACKAGING SUITE
DATE GENERATED: ${new Date(result.generatedAt).toLocaleString()}
LANGUAGE: ${result.language || inputs.language || 'Spanish'}
INTERNAL TITLE: ${inputs.internalTitle || 'Untitled Story'}
GENRE / SETTING: ${inputs.genre}
PROTAGONIST: ${inputs.protagonistName || 'N/A'}
ANTAGONIST: ${inputs.antagonistName || 'N/A'}
ACCOMPLICE: ${inputs.accompliceName || 'N/A'}
THUMBNAIL FORMULA: ${selectedThumbnailPreset.name}
TITLE & DESC STRATEGY: ${selectedTitleDescPreset.name}
=====================================================

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PART 1 — CINEMATIC THUMBNAIL PROMPT (1280x720px - 16:9)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RECOMMENDED OVERLAY TEXT BADGE:
"${result.overlayTextSuggestion}"

CONTINUOUS MIDJOURNEY / FLUX / DALL-E PROMPT:
${result.thumbnailPrompt}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PART 2 — YOUTUBE TITLES (3 OPTIMIZED HIGH-CTR VARIANTS)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[Variant A - Direct Conflict]:
${result.titles.variantA}

[Variant B - Curiosity / Question Hook]:
${result.titles.variantB}

[Variant C - Proof Object Focused]:
${result.titles.variantC}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PART 3 — PUBLICATION-READY YOUTUBE DESCRIPTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${result.description.fullText}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ORIGINAL STORY INPUTS USED:
• Channel Formula: ${selectedChannelPreset.name}
• Target Language: ${result.language || inputs.language || 'Spanish'}
• Canonical Characters: Protagonist: ${inputs.protagonistName || 'N/A'} | Antagonist: ${inputs.antagonistName || 'N/A'} | Accomplice: ${inputs.accompliceName || 'N/A'}
• Protagonist Role: ${inputs.protagonistJob} (${inputs.cityYear})
• Proof Object: ${inputs.proofObject}
• Humiliation Quote: "${inputs.humiliationQuote}"
• Antagonist Profile: ${inputs.ceoVisualDesc}
• Accomplice / In-Law: ${inputs.accompliceVisualDesc || 'N/A'}
• 3-Line Arc:
${inputs.summary3Lines}
=====================================================
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    downloadFile(
      url,
      `youtube_packaging_${String(inputs?.internalTitle || 'story').replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase()}.txt`
    );
    URL.revokeObjectURL(url);
  };

  const getCharCountColor = (count: number) => {
    if (count >= 60 && count <= 100) {
      return 'text-emerald-400 bg-emerald-950/80 border-emerald-700/60';
    }
    if (count > 100) {
      return 'text-amber-400 bg-amber-950/80 border-amber-700/60';
    }
    return 'text-slate-400 bg-slate-800 border-slate-700';
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-slate-950 p-4 md:p-6 space-y-6">
      
      {/* Top Header & Master Action Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500 flex-shrink-0 mt-0.5">
            <Youtube className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800/50 font-bold">
                {selectedChannelPreset.badge}
              </span>
              <h2 className="text-base md:text-lg font-black text-white tracking-tight">
                {selectedChannelPreset.name}
              </h2>
              <span className="text-xs text-slate-400 hidden sm:inline">• High-CTR YouTube Suite</span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              {selectedChannelPreset.description}
            </p>
          </div>
        </div>

        {/* Action Controls & Language Selector */}
        <div className="flex items-center gap-2.5 flex-wrap self-end md:self-auto">
          {/* Dedicated Packaging Language Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 shadow-sm">
            <Languages className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 hidden sm:inline">
              Thumbnail & Pkg:
            </span>
            <select
              id="packaging-language-select-top"
              value={inputs.language || 'Auto Detect'}
              onChange={(e) => onUpdateInputs(prev => ({ ...prev, language: e.target.value }))}
              className="bg-transparent text-xs font-bold text-slate-200 uppercase tracking-wider outline-none cursor-pointer pr-1"
              title="Target language specifically for Thumbnail prompt, YouTube Titles, and Description"
            >
              <option value="Auto Detect" className="bg-slate-900 text-slate-200">Auto Detect (Script)</option>
              <option value="Spanish" className="bg-slate-900 text-slate-200">Spanish (Español)</option>
              <option value="English" className="bg-slate-900 text-slate-200">English</option>
              <option value="Portuguese" className="bg-slate-900 text-slate-200">Portuguese (Português)</option>
              <option value="French" className="bg-slate-900 text-slate-200">French (Français)</option>
              <option value="German" className="bg-slate-900 text-slate-200">German (Deutsch)</option>
              <option value="Italian" className="bg-slate-900 text-slate-200">Italian (Italiano)</option>
              <option value="Japanese" className="bg-slate-900 text-slate-200">Japanese (日本語)</option>
              <option value="Korean" className="bg-slate-900 text-slate-200">Korean (한국어)</option>
              <option value="Chinese" className="bg-slate-900 text-slate-200">Chinese (中文)</option>
              <option value="Arabic" className="bg-slate-900 text-slate-200">Arabic (العربية)</option>
              <option value="Russian" className="bg-slate-900 text-slate-200">Russian (Русский)</option>
              <option value="Hindi" className="bg-slate-900 text-slate-200">Hindi (हिन्दी)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onAutoExtract}
            disabled={isExtracting || isGenerating || !script.trim()}
            className="px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            title="Scan narrative script and auto-fill all 9 story parameters with AI in the chosen language"
          >
            {isExtracting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 text-red-400 animate-spin" />
                <span>Scanning Script...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Auto-Fill from Script</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onGenerate}
            disabled={isGenerating || isExtracting}
            className={cn(
              "px-5 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-lg cursor-pointer",
              isGenerating 
                ? "bg-slate-800 text-red-400 border border-red-500/40" 
                : "bg-red-600 hover:bg-red-500 text-white"
            )}
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Generating Assets...</span>
              </>
            ) : (
              <>
                <Flame className="w-3.5 h-3.5 fill-current" />
                <span>{result ? "Regenerate Package" : "Generate Thumbnail & Metadata"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Preset Selectors Bar (Channel Formula, Thumbnail Formula, & Title/Desc Strategy) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Channel Formula Preset Dropdown */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Youtube className="w-3.5 h-3.5 text-red-500" />
              <span>Channel Story Formula</span>
            </label>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-400 font-bold border border-red-800/50">
              {selectedChannelPreset.badge}
            </span>
          </div>
          
          <select
            value={inputs.preset || 'lo-que-nadie-vio'}
            onChange={(e) => {
              const newId = e.target.value;
              const presetDef = CHANNEL_PRESETS[newId];
              if (!presetDef) return;
              onUpdateInputs(prev => ({
                ...prev,
                preset: newId,
                thumbnailPreset: presetDef.defaultThumbnailPreset,
                titleDescPreset: presetDef.defaultTitleDescPreset,
                genre: presetDef.defaultGenre
              }));
            }}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-white focus:ring-1 focus:ring-red-500 outline-none cursor-pointer"
          >
            {Object.values(CHANNEL_PRESETS).map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>

          <p className="text-[11px] text-slate-400 leading-normal pl-0.5 line-clamp-2">
            {selectedChannelPreset.description}
          </p>
        </div>

        {/* Thumbnail Prompt Formula Dropdown */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>Thumbnail Prompt Formula</span>
            </label>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-bold border border-slate-700">
              {selectedThumbnailPreset.badge}
            </span>
          </div>
          
          <select
            value={inputs.thumbnailPreset || selectedChannelPreset.defaultThumbnailPreset}
            onChange={(e) => onUpdateInputs(prev => ({ ...prev, thumbnailPreset: e.target.value }))}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-medium text-white focus:ring-1 focus:ring-red-500 outline-none cursor-pointer"
          >
            {THUMBNAIL_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <p className="text-[11px] text-slate-400 leading-normal pl-0.5 line-clamp-2">
            {selectedThumbnailPreset.description}
          </p>
        </div>

        {/* Title & Description Strategy Dropdown */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-emerald-400" />
              <span>Title & Description Strategy</span>
            </label>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-emerald-400 font-bold border border-slate-700">
              {selectedTitleDescPreset.badge}
            </span>
          </div>
          
          <select
            value={inputs.titleDescPreset || selectedChannelPreset.defaultTitleDescPreset}
            onChange={(e) => onUpdateInputs(prev => ({ ...prev, titleDescPreset: e.target.value }))}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-medium text-white focus:ring-1 focus:ring-red-500 outline-none cursor-pointer"
          >
            {TITLE_DESC_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <p className="text-[11px] text-slate-400 leading-normal pl-0.5 line-clamp-2">
            {selectedTitleDescPreset.description}
          </p>
        </div>
      </div>

      {/* Collapsible Input Form Accordion */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-lg transition-all">
        <button
          type="button"
          onClick={() => setShowFormDrawer(!showFormDrawer)}
          className="w-full px-5 py-3.5 bg-slate-900/90 hover:bg-slate-800/80 flex items-center justify-between transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Layers className="w-4 h-4 text-red-500" />
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                Story Formula Parameters (Input Fields)
              </span>
              <span className="text-[11px] text-slate-500 block">
                {inputs.internalTitle 
                  ? `"${inputs.internalTitle}" (${inputs.genre}) • ${selectedChannelPreset.channelName}` 
                  : `Configure or auto-extract the required parameters for ${selectedChannelPreset.channelName}`}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <span>{showFormDrawer ? "Hide Inputs" : "Edit Inputs"}</span>
            {showFormDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {showFormDrawer && (
          <div className="p-5 border-t border-slate-800/80 space-y-4 bg-slate-950/40">
            {/* Row 1: Title, Genre */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FileText className="w-3 h-3 text-red-400" />
                  Internal Title / Story Formula
                </label>
                <input
                  type="text"
                  placeholder="e.g. The Public Humiliation of the Night Chauffeur"
                  value={inputs.internalTitle}
                  onChange={(e) => onUpdateInputs(prev => ({ ...prev, internalTitle: e.target.value }))}
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-red-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3 h-3 text-red-400" />
                  Setting Genre
                </label>
                <div className="flex flex-wrap gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-lg">
                  {selectedChannelPreset.genreOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateInputs(prev => ({ ...prev, genre: opt.id }))}
                      className={cn(
                        "flex-1 py-1.5 px-2 text-[10px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer text-center",
                        inputs.genre === opt.id
                          ? "bg-red-600 text-white font-black shadow"
                          : "text-slate-400 hover:text-white"
                      )}
                      title={opt.description}
                    >
                      {opt.label.split('(')[0].trim()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row: Script Language & Canonical Characters Consistency */}
            <div className="bg-slate-900/90 border border-slate-800/90 rounded-xl p-3.5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Languages className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                    Language & Canonical Characters Consistency
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-medium">
                  Ensures 100% language matching with script & character visual continuity
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Languages className="w-3 h-3 text-red-400" />
                    Packaging Language
                  </label>
                  <select
                    id="packaging-language-select-drawer"
                    value={inputs.language || 'Auto Detect'}
                    onChange={(e) => onUpdateInputs(prev => ({ ...prev, language: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white focus:ring-1 focus:ring-red-500 outline-none cursor-pointer"
                    title="Target language specifically for Thumbnail prompt, YouTube Titles, and Description"
                  >
                    <option value="Auto Detect">Auto Detect (From Script)</option>
                    <option value="Spanish">Spanish (Español)</option>
                    <option value="English">English</option>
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
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <User className="w-3 h-3 text-emerald-400" />
                    Protagonist Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. MATEO, CARLOS"
                    value={inputs.protagonistName || ''}
                    onChange={(e) => onUpdateInputs(prev => ({ ...prev, protagonistName: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:ring-1 focus:ring-emerald-500 outline-none uppercase font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <User className="w-3 h-3 text-red-400" />
                    Antagonist Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. DIEGO, SEBASTIÁN"
                    value={inputs.antagonistName || ''}
                    onChange={(e) => onUpdateInputs(prev => ({ ...prev, antagonistName: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:ring-1 focus:ring-red-500 outline-none uppercase font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Users className="w-3 h-3 text-amber-400" />
                    Accomplice / In-Law
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. DOÑA CARMEN"
                    value={inputs.accompliceName || ''}
                    onChange={(e) => onUpdateInputs(prev => ({ ...prev, accompliceName: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:ring-1 focus:ring-amber-500 outline-none uppercase font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Job, Proof Object, City */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Protagonist Profession / Role
                </label>
                <input
                  type="text"
                  placeholder="e.g. Night Janitor, Rideshare Driver, Guard, Betrayed Spouse"
                  value={inputs.protagonistJob}
                  onChange={(e) => onUpdateInputs(prev => ({ ...prev, protagonistJob: e.target.value }))}
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-red-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <KeyRound className="w-3 h-3 text-amber-400" />
                  Key Proof Object (Crucial Evidence)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Phone with secret chat logs, hotel receipt, notarized deed, encrypted USB"
                  value={inputs.proofObject}
                  onChange={(e) => onUpdateInputs(prev => ({ ...prev, proofObject: e.target.value }))}
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-red-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  City & Setting Year
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chicago 2026, CDMX 2026, Madrid 2026"
                  value={inputs.cityYear}
                  onChange={(e) => onUpdateInputs(prev => ({ ...prev, cityYear: e.target.value }))}
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-red-500 outline-none"
                />
              </div>
            </div>

            {/* Row 3: Humiliation Quote */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ShieldAlert className="w-3 h-3 text-red-400" />
                Exact Humiliation Quote from Script
              </label>
              <input
                type="text"
                placeholder='e.g. "You are nobody here, know your place" or "She is just a friend, you are insane" or "This house is mine, get out"'
                value={inputs.humiliationQuote}
                onChange={(e) => onUpdateInputs(prev => ({ ...prev, humiliationQuote: e.target.value }))}
                className="w-full bg-slate-900/90 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-red-500 outline-none"
              />
            </div>

            {/* Row 4: Visual Profiles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Antagonist Visual Profile
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. 38-year-old partner, trimmed beard, guilty look / 42-year-old CEO woman, tailored navy suit, cold scowl"
                  value={inputs.ceoVisualDesc}
                  onChange={(e) => onUpdateInputs(prev => ({ ...prev, ceoVisualDesc: e.target.value }))}
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:ring-1 focus:ring-red-500 outline-none resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Protagonist Visual Profile
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. 35-year-old Latina woman, dark hair, beige blouse, wide shock eyes / 48-year-old working man, weathered hands"
                  value={inputs.protagonistVisualDesc}
                  onChange={(e) => onUpdateInputs(prev => ({ ...prev, protagonistVisualDesc: e.target.value }))}
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:ring-1 focus:ring-red-500 outline-none resize-none"
                />
              </div>
            </div>

            {/* Row 4b: Accomplice / In-Law Visual Profile */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Accomplice / In-Law / Relative Visual Profile</span>
                <span className="text-[9px] text-slate-500 font-normal">
                  (Crucial for "Historias de Infieles" and "Mi Familia Me Traicionó")
                </span>
              </label>
              <textarea
                rows={2}
                placeholder="e.g. 60-year-old blonde mother-in-law, expensive gold jewelry, guilty downcast look, or smug brother-in-law"
                value={inputs.accompliceVisualDesc || ''}
                onChange={(e) => onUpdateInputs(prev => ({ ...prev, accompliceVisualDesc: e.target.value }))}
                className="w-full bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:ring-1 focus:ring-red-500 outline-none resize-none"
              />
            </div>

            {/* Row 5: 3-Line Summary */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                3-Line Story Arc (Premise, Discovery of Proof, Impending Retribution)
              </label>
              <textarea
                rows={3}
                placeholder={"1) Public humiliation or growing suspicion.\n2) Discovery of devastating secret and family complicity via proof object.\n3) Calculated retribution and turning the tables without revealing final twist."}
                value={inputs.summary3Lines}
                onChange={(e) => onUpdateInputs(prev => ({ ...prev, summary3Lines: e.target.value }))}
                className="w-full bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:ring-1 focus:ring-red-500 outline-none font-mono"
              />
            </div>
          </div>
        )}
      </div>

      {/* Generated Packaging Output Display */}
      {result ? (
        <div className="space-y-6">

          {/* Master Download Action Bar */}
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-white">
                  Package Ready for Production
                </h3>
                <p className="text-[11px] text-slate-400 flex items-center gap-2 flex-wrap mt-0.5">
                  <span>Generated on {new Date(result.generatedAt).toLocaleTimeString()}</span>
                  <span>•</span>
                  <span>Formula: {selectedThumbnailPreset.badge}</span>
                  <span>•</span>
                  <span className="text-blue-400 font-semibold flex items-center gap-1">
                    <Languages className="w-3 h-3 inline" />
                    Language: {result.language || inputs.language || 'Spanish'}
                  </span>
                  {(inputs.protagonistName || inputs.antagonistName) && (
                    <>
                      <span>•</span>
                      <span className="text-emerald-400 font-mono text-[10px]">
                        Characters: {[inputs.protagonistName, inputs.antagonistName, inputs.accompliceName].filter(Boolean).join(', ')}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>
            
            <button
              type="button"
              onClick={handleDownloadPackage}
              className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 flex items-center gap-2 transition-all cursor-pointer shadow"
            >
              <Download className="w-3.5 h-3.5 text-red-400" />
              <span>Download Package (.txt)</span>
            </button>
          </div>

          {/* PART 1: THUMBNAIL STUDIO */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-red-600/20 text-red-500 text-xs font-black flex items-center justify-center border border-red-500/40">
                  1
                </span>
                <h3 className="text-sm font-black uppercase tracking-wider text-white">
                  16:9 Thumbnail Visual & Midjourney / Flux Prompt
                </h3>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1 shadow-sm">
                  <Languages className="w-3.5 h-3.5 text-red-400" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Lang:</span>
                  <select
                    id="thumbnail-section-language-select"
                    value={inputs.language || 'Auto Detect'}
                    onChange={(e) => onUpdateInputs(prev => ({ ...prev, language: e.target.value }))}
                    className="bg-transparent text-xs font-bold text-slate-200 uppercase tracking-wider outline-none cursor-pointer pr-1"
                    title="Target language specifically for Thumbnail prompt, YouTube Titles, and Description"
                  >
                    <option value="Auto Detect" className="bg-slate-900 text-slate-200">Auto Detect</option>
                    <option value="Spanish" className="bg-slate-900 text-slate-200">Spanish (Español)</option>
                    <option value="English" className="bg-slate-900 text-slate-200">English</option>
                    <option value="Portuguese" className="bg-slate-900 text-slate-200">Portuguese (Português)</option>
                    <option value="French" className="bg-slate-900 text-slate-200">French (Français)</option>
                    <option value="German" className="bg-slate-900 text-slate-200">German (Deutsch)</option>
                    <option value="Italian" className="bg-slate-900 text-slate-200">Italian (Italiano)</option>
                    <option value="Japanese" className="bg-slate-900 text-slate-200">Japanese (日本語)</option>
                    <option value="Korean" className="bg-slate-900 text-slate-200">Korean (한국어)</option>
                    <option value="Chinese" className="bg-slate-900 text-slate-200">Chinese (中文)</option>
                    <option value="Arabic" className="bg-slate-900 text-slate-200">Arabic (العربية)</option>
                    <option value="Russian" className="bg-slate-900 text-slate-200">Russian (Русский)</option>
                    <option value="Hindi" className="bg-slate-900 text-slate-200">Hindi (हिन्दी)</option>
                  </select>
                </div>
                <span className="text-[10px] font-mono uppercase bg-slate-800 text-amber-400 px-2.5 py-1 rounded border border-slate-700 font-bold">
                  1280 × 720 px • 16:9 Aspect Ratio
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Simulated 16:9 Frame */}
              <div className="lg:col-span-5 space-y-3">
                <div className="relative aspect-video w-full rounded-xl overflow-hidden border-2 border-slate-700 shadow-2xl bg-black flex flex-col justify-between p-4 group">
                  {/* Visual Background Simulation */}
                  {inputs.thumbnailPreset === 'extreme-70-30' ? (
                    <div className="absolute inset-0 flex">
                      {/* 70% Foreground: Protagonist with giant shock face & proof object */}
                      <div className="w-[70%] bg-gradient-to-r from-amber-950/70 via-slate-900 to-slate-950 p-3 flex flex-col justify-end relative z-0 border-r-2 border-amber-500/30">
                        <div className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-black flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                          [70% Foreground • Razor Sharp Shock & Proof]
                        </div>
                        <div className="text-[9px] text-slate-200 line-clamp-2 mt-1 font-medium">
                          {inputs.protagonistVisualDesc || 'Protagonist extreme close-up (mouth agape, raw emotion, warm 3200K key light)'}
                        </div>
                      </div>

                      {/* 30% Blurred Background: Antagonist + Accomplice under cold blue light */}
                      <div className="w-[30%] bg-gradient-to-b from-blue-950/80 via-slate-950 to-black p-2.5 flex flex-col justify-end text-right relative backdrop-blur-sm">
                        <div className="text-[9px] font-mono uppercase tracking-wider text-cyan-400 font-bold">
                          [30% Bokeh Background]
                        </div>
                        <div className="text-[8px] text-slate-400 line-clamp-2 mt-0.5">
                          {inputs.ceoVisualDesc || 'Guilty partner & accomplice in background (cold 5600K rim light)'}
                        </div>

                        {/* Thick Red Indicator Arrow */}
                        <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-red-600/90 text-white text-[8px] font-black uppercase tracking-wider shadow flex items-center gap-1 border border-red-400">
                          <span>➔ Red Arrow</span>
                        </div>
                      </div>
                    </div>
                  ) : inputs.thumbnailPreset === 'split-50-50' || !inputs.thumbnailPreset ? (
                    <div className="absolute inset-0 grid grid-cols-2">
                      <div className="bg-gradient-to-br from-slate-900 via-blue-950/40 to-slate-900 flex flex-col justify-end p-3 border-r border-cyan-500/20">
                        <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/80 font-bold">
                          [Left: Power & Contempt]
                        </div>
                        <div className="text-[9px] text-slate-400 line-clamp-2 mt-1">
                          {inputs.ceoVisualDesc || 'Executive Antagonist (5600K Cold Light)'}
                        </div>
                      </div>
                      <div className="bg-gradient-to-bl from-slate-950 via-amber-950/30 to-slate-900 flex flex-col justify-end p-3 text-right">
                        <div className="text-[10px] font-mono uppercase tracking-widest text-amber-400/80 font-bold">
                          [Right: Dignity & Evidence]
                        </div>
                        <div className="text-[9px] text-slate-400 line-clamp-2 mt-1">
                          {inputs.protagonistVisualDesc || 'Protagonist holding key evidence (3200K Warm Light)'}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900 to-blue-950/50 p-4 flex flex-col justify-end">
                      <div className="text-[10px] font-mono uppercase tracking-widest text-red-400 font-bold">
                        [{selectedThumbnailPreset.name}]
                      </div>
                      <div className="text-[9px] text-slate-300 line-clamp-2 mt-1">
                        {selectedThumbnailPreset.description}
                      </div>
                    </div>
                  )}

                  {/* Impact Overlay Text Badge */}
                  <div className="relative z-10 self-center mt-2">
                    <div className="px-3.5 py-1.5 bg-black/90 border-2 border-yellow-400 text-yellow-300 font-black text-xs md:text-sm uppercase tracking-wider rounded-lg shadow-2xl transform -rotate-1 text-center font-mono">
                      {result.overlayTextSuggestion || "KEY EVIDENCE"}
                    </div>
                    <span className="text-[8px] text-slate-400 block text-center mt-1 uppercase tracking-widest font-mono">
                      (Recommended 2–3 Word Impact Overlay)
                    </span>
                  </div>

                  {/* Simulated Proof Object Badge */}
                  <div className="relative z-10 self-end bg-slate-950/90 border border-amber-500/40 px-2.5 py-1 rounded-md text-[10px] font-mono text-amber-300 font-bold flex items-center gap-1.5 shadow">
                    <KeyRound className="w-3 h-3 text-amber-400" />
                    <span className="truncate max-w-[140px]">{inputs.proofObject || "Proof Object"}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                  <span>Composition: <strong className="text-slate-200">{selectedThumbnailPreset.name}</strong></span>
                  <button
                    type="button"
                    onClick={() => handleCopy('overlay-text', result.overlayTextSuggestion)}
                    className="text-red-400 hover:text-red-300 font-mono text-[10px] flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'overlay-text' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>Copy Text Badge</span>
                  </button>
                </div>
              </div>

              {/* Master Continuous Image Prompt Box */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5 text-red-400" />
                    <span>Continuous Descriptive Prompt (Copy & Paste Ready)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleCopy('prompt', result.thumbnailPrompt)}
                    className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    {copiedKey === 'prompt' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-red-400" />
                        <span>Copy Image Prompt</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <textarea
                    readOnly
                    rows={6}
                    value={result.thumbnailPrompt}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-200 leading-relaxed outline-none focus:border-red-500 select-all"
                  />
                </div>

                <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                  <div className="text-slate-300 font-bold flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-amber-400" />
                    <span>Midjourney / Flux Generation Tip:</span>
                  </div>
                  <p>
                    Paste this exact prompt into Midjourney v6 with <code className="text-amber-300 bg-slate-900 px-1 py-0.5 rounded font-mono">--ar 16:9 --style raw --v 6.0</code> for photorealistic 35mm film results.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* PART 2: YOUTUBE TITLES (3 HIGH-CTR VARIANTS) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-red-600/20 text-red-500 text-xs font-black flex items-center justify-center border border-red-500/40">
                  2
                </span>
                <h3 className="text-sm font-black uppercase tracking-wider text-white">
                  YouTube Titles (Strict 60–100 Characters, High Mobile CTR)
                </h3>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                Formula: {selectedTitleDescPreset.badge}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Variant A: Direct */}
              <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-4 flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-red-400">
                      Variant A • Direct Conflict
                    </span>
                    <span className={cn("text-[10px] font-mono px-2 py-0.5 rounded border font-bold", getCharCountColor(result.titles.variantA.length))}>
                      {result.titles.variantA.length} chars
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white leading-snug">
                    "{result.titles.variantA}"
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy('title-a', result.titles.variantA)}
                  className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {copiedKey === 'title-a' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Variant A</span>
                    </>
                  )}
                </button>
              </div>

              {/* Variant B: Intrigue / Question */}
              <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-4 flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                      Variant B • Intrigue Hook
                    </span>
                    <span className={cn("text-[10px] font-mono px-2 py-0.5 rounded border font-bold", getCharCountColor(result.titles.variantB.length))}>
                      {result.titles.variantB.length} chars
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white leading-snug">
                    "{result.titles.variantB}"
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy('title-b', result.titles.variantB)}
                  className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {copiedKey === 'title-b' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Variant B</span>
                    </>
                  )}
                </button>
              </div>

              {/* Variant C: Proof Object */}
              <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-4 flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400">
                      Variant C • Key Evidence
                    </span>
                    <span className={cn("text-[10px] font-mono px-2 py-0.5 rounded border font-bold", getCharCountColor(result.titles.variantC.length))}>
                      {result.titles.variantC.length} chars
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white leading-snug">
                    "{result.titles.variantC}"
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy('title-c', result.titles.variantC)}
                  className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {copiedKey === 'title-c' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Variant C</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>

          {/* PART 3: YOUTUBE DESCRIPTION */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-red-600/20 text-red-500 text-xs font-black flex items-center justify-center border border-red-500/40">
                  3
                </span>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white">
                    Publication-Ready YouTube Description
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    Hook + Context (Zero Spoilers) + CTA + Pinned Comment Question + Chapters + Hashtags
                  </span>
                </div>
              </div>

              {/* View Mode Switcher */}
              <div className="flex items-center gap-2">
                <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveDescTab('preview')}
                    className={cn(
                      "px-3 py-1 text-xs font-bold uppercase rounded cursor-pointer transition-all",
                      activeDescTab === 'preview' ? "bg-slate-800 text-white shadow" : "text-slate-400 hover:text-white"
                    )}
                  >
                    Formatted View
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDescTab('raw')}
                    className={cn(
                      "px-3 py-1 text-xs font-bold uppercase rounded cursor-pointer transition-all",
                      activeDescTab === 'raw' ? "bg-slate-800 text-white shadow" : "text-slate-400 hover:text-white"
                    )}
                  >
                    Raw Text
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy('desc-all', result.description.fullText)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider bg-red-600 hover:bg-red-500 text-white flex items-center gap-1.5 transition-all cursor-pointer shadow"
                >
                  {copiedKey === 'desc-all' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-white" />
                      <span>Copied Full!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy All</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {activeDescTab === 'raw' ? (
              <div className="relative">
                <textarea
                  readOnly
                  rows={12}
                  value={result.description.fullText}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-200 leading-relaxed outline-none focus:border-red-500 select-all"
                />
              </div>
            ) : (
              <div className="space-y-4">
                {/* Hook Line Card */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-red-400 flex items-center gap-1">
                      <Flame className="w-3 h-3 text-red-500" />
                      First 2 Preview Lines (The Hook)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('hook', result.description.hookLine)}
                      className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === 'hook' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>Copy Hook</span>
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-white leading-relaxed">
                    {result.description.hookLine}
                  </p>
                </div>

                {/* Context Paragraph Card */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      Narrative Context (Zero Spoilers)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('context', result.description.contextParagraph)}
                      className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === 'context' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>Copy Context</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {result.description.contextParagraph}
                  </p>
                </div>

                {/* Call to Action & Pinned Comment */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        Pinned Comment Debate Question
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('pinned', result.description.pinnedCommentQuestion)}
                        className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === 'pinned' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>Copy Question</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-200 italic leading-relaxed">
                      "{result.description.pinnedCommentQuestion}"
                    </p>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Chapter Timestamps Template
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('timestamps', result.description.timestampMarkers)}
                        className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === 'timestamps' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>Copy Chapters</span>
                      </button>
                    </div>
                    <pre className="text-[11px] font-mono text-slate-300 whitespace-pre-line leading-relaxed">
                      {result.description.timestampMarkers}
                    </pre>
                  </div>
                </div>

                {/* Hashtags Card */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Hashtags:
                    </span>
                    {result.description.hashtags.map((tag, idx) => (
                      <span 
                        key={idx} 
                        className="text-xs font-mono text-red-400 bg-red-950/40 border border-red-900/40 px-2.5 py-0.5 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy('hashtags', result.description.hashtags.join(' '))}
                    className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'hashtags' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>Copy Hashtags</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      ) : (
        /* Empty State */
        <div className="border-2 border-dashed border-slate-800/80 rounded-2xl p-12 text-center space-y-4 max-w-xl mx-auto my-8">
          <div className="w-14 h-14 rounded-2xl bg-red-600/10 border border-red-500/20 flex items-center justify-center text-red-500 mx-auto shadow-inner">
            <Youtube className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-black text-white uppercase tracking-wider">
              No Packaging Generated Yet
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md mx-auto">
              Select your preferred <strong className="text-slate-200">Thumbnail Prompt Formula</strong> and <strong className="text-slate-200">Title Strategy</strong> above, click <strong className="text-amber-400">"Auto-Fill from Script"</strong> or fill out the parameters, and hit <strong className="text-red-400">"Generate Thumbnail & Metadata"</strong>.
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onAutoExtract}
              disabled={isExtracting || isGenerating || !script.trim()}
              className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Auto-Fill from Script</span>
            </button>
            <button
              type="button"
              onClick={onGenerate}
              disabled={isGenerating || isExtracting}
              className="px-5 py-2 rounded-lg text-xs font-black uppercase tracking-wider bg-red-600 hover:bg-red-500 text-white flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
            >
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>Generate Packaging</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
