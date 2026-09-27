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
  User,
  ShieldCheck,
  Target,
  Lock,
  AlertCircle
} from 'lucide-react';
import { PackagingInputs, PackagingResult, StoryWallLine } from '../types';
import { 
  CHANNEL_PRESETS, 
  THUMBNAIL_PRESETS, 
  TITLE_DESC_PRESETS, 
  DEFAULT_PACKAGING_INPUTS,
  auditRetentionTriangle,
  RetentionTriangleAudit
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
  const [selectedJusticeVarId, setSelectedJusticeVarId] = useState<number>(1);
  const [selectedStoryWallVarId, setSelectedStoryWallVarId] = useState<number>(1);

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
${result.justiceStamp ? `
-----------------------------------------------------
JUSTICE STAMP (VELVET EXIT) 3 READY-TO-PASTE VARIATIONS:
-----------------------------------------------------
${result.justiceStamp.variations.map(v => `[VARIATION ${v.id}] (${v.totalWords} words)
• SETUP (White): "${v.setup}"
• INSULT (Cyan): "${v.insult}"
• PAYOFF (Red Stamp / Yellow text): "${v.payoff}"
• READY IDEOGRAM 2.0 PROMPT:
${v.ideogramPrompt}
`).join('\n')}
-----------------------------------------------------` : ''}
${result.storyWall ? `
-----------------------------------------------------
STORY WALL (VELVET EXIT LONG TEXT) 3 READY-TO-PASTE VARIATIONS:
-----------------------------------------------------
${result.storyWall.variations.map(v => `[VARIATION ${v.id}] (${v.lines.length} lines total)
${v.lines.map(l => `  • Line ${l.lineNum} [${l.color} / ${l.role}]: "${l.text}"`).join('\n')}
• READY IDEOGRAM 2.0 PROMPT:
${v.ideogramPrompt}
`).join('\n')}
-----------------------------------------------------` : ''}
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
            onChange={(e) => {
              const newThumbId = e.target.value;
              onUpdateInputs(prev => {
                const updated = { ...prev, thumbnailPreset: newThumbId };
                if (newThumbId === 'story-wall-long-text') {
                  updated.titleDescPreset = 'story-wall-drama';
                  updated.preset = 'story-wall-drama';
                } else if (newThumbId === 'justice-stamp-velvet-exit') {
                  updated.titleDescPreset = 'justice-stamp-retribution';
                  updated.preset = 'velvet-exit-storytelling';
                } else if (newThumbId === 'master-v7-night-lshape') {
                  updated.titleDescPreset = 'v7-storytelling-retribution';
                  updated.preset = 'v7-drama-revenge';
                } else if (newThumbId === 'mexican-western-1930s') {
                  updated.titleDescPreset = 'underdog-justice';
                  updated.preset = 'telenovela-western-1930s';
                }
                return updated;
              });
            }}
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
            onChange={(e) => {
              const newTitleDescId = e.target.value;
              onUpdateInputs(prev => {
                const updated = { ...prev, titleDescPreset: newTitleDescId };
                if (newTitleDescId === 'story-wall-drama') {
                  updated.thumbnailPreset = 'story-wall-long-text';
                  updated.preset = 'story-wall-drama';
                } else if (newTitleDescId === 'justice-stamp-retribution') {
                  updated.thumbnailPreset = 'justice-stamp-velvet-exit';
                  updated.preset = 'velvet-exit-storytelling';
                } else if (newTitleDescId === 'v7-storytelling-retribution') {
                  updated.thumbnailPreset = 'master-v7-night-lshape';
                  updated.preset = 'v7-drama-revenge';
                }
                return updated;
              });
            }}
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

          {/* Universal Retention & CTR Triangle Inspector Card */}
          {(() => {
            const audit: RetentionTriangleAudit = auditRetentionTriangle(result, selectedJusticeVarId, selectedStoryWallVarId);
            const passedPillarsCount = [
              !audit.hasHowOrExplanation,
              audit.hasSpecificity,
              audit.hasNoEndingSpoiler,
              audit.isNotQuestion,
              audit.isTitleLengthOptimal,
              audit.hasRetentionLockEcho
            ].filter(Boolean).length;

            return (
              <div className="bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-950 border border-amber-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                      <Target className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-xs font-black uppercase tracking-wider text-white">
                          Universal Retention &amp; CTR Triangle Inspector
                        </h3>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                          Golden Law Audit: {passedPillarsCount}/6 Verified
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        <strong className="text-amber-300 font-semibold">"Title makes them CLICK. Thumbnail text makes them STAY."</strong> — YouTube Retention Triangle Law
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] font-mono">
                    <span className="px-2.5 py-1 rounded bg-slate-950 text-slate-300 border border-slate-800">
                      Active Thumbnail Text: <strong className="text-white">"{audit.thumbnailText}"</strong>
                    </span>
                  </div>
                </div>

                {/* 3 Pillars Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {/* Pillar 1: Thumbnail Text (Makes Them STAY) */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5 text-amber-400" />
                          1. Thumbnail Text (Brain Gap)
                        </span>
                        <span className="text-[9px] font-mono text-slate-500">[I/MY] + [PAIN/RESULT]</span>
                      </div>

                      <div className="mt-2 space-y-1.5 text-[11px]">
                        <div className="flex items-center gap-2">
                          {!audit.hasHowOrExplanation ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                          )}
                          <span className={!audit.hasHowOrExplanation ? "text-slate-300" : "text-red-300 font-medium"}>
                            {!audit.hasHowOrExplanation ? "Result or Pain ONLY (No HOW explanation)" : "Warning: Contains 'HOW/CÓMO' explanation"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {audit.hasSpecificity ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          )}
                          <span className={audit.hasSpecificity ? "text-slate-300" : "text-amber-300"}>
                            {audit.hasSpecificity ? "Extreme Specificity (Person, time or anchor)" : "Rule: Add specific time, money, or person"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {audit.hasNoEndingSpoiler && audit.isNotQuestion ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                          )}
                          <span className={audit.hasNoEndingSpoiler && audit.isNotQuestion ? "text-slate-300" : "text-red-300"}>
                            {audit.hasNoEndingSpoiler && audit.isNotQuestion ? "Untold ending & declarative statement" : "Rule: Never spoil ending or ask questions"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-900 text-[10px] text-slate-400 font-mono">
                      Rule: Creates 1 burning question viewer MUST click to close.
                    </div>
                  </div>

                  {/* Pillar 2: Title Context (Makes Them CLICK) */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                          <Youtube className="w-3.5 h-3.5 text-cyan-400" />
                          2. Title (Emotional Context)
                        </span>
                        <span className="text-[9px] font-mono text-slate-500">60-100 Chars</span>
                      </div>

                      <div className="mt-2 space-y-1.5 text-[11px]">
                        <div className="flex items-center gap-2">
                          {audit.isTitleLengthOptimal ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          )}
                          <span className={audit.isTitleLengthOptimal ? "text-slate-300" : "text-amber-300"}>
                            Length: <strong className="text-white font-mono">{audit.titleLength} chars</strong> {audit.isTitleLengthOptimal ? "(Optimal mobile sweet spot)" : "(Target: 60-100 chars)"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {audit.isTitleNotWeakQuestion ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          )}
                          <span className="text-slate-300">
                            {audit.isTitleNotWeakQuestion ? "Provides conflict context (No weak rhetorical questions)" : "Avoid weak generic rhetorical questions"}
                          </span>
                        </div>

                        <div className="text-[10px] text-slate-400 line-clamp-1 italic pt-1">
                          "{audit.activeTitle}"
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-900 text-[10px] text-slate-400 font-mono">
                      Rule: Delivers the emotional context without spoiling the turning point.
                    </div>
                  </div>

                  {/* Pillar 3: Retention Lock (Makes Them STAY) */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-red-400" />
                          3. 15-30s Retention Lock
                        </span>
                        <span className="text-[9px] font-mono text-emerald-400">First 30 Seconds</span>
                      </div>

                      <div className="mt-2 space-y-1.5 text-[11px]">
                        <div className="flex items-center gap-2">
                          {audit.hasRetentionLockEcho ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          )}
                          <span className={audit.hasRetentionLockEcho ? "text-slate-300" : "text-amber-300"}>
                            {audit.hasRetentionLockEcho ? "Description Line 1 echoes thumbnail claim" : "Description Line 1 must echo thumbnail words"}
                          </span>
                        </div>

                        <div className="text-[10px] text-slate-400 leading-snug">
                          {audit.matchedKeywords.length > 0 ? (
                            <span className="text-emerald-400/90 font-mono">
                              Echoed anchors: {audit.matchedKeywords.slice(0, 3).join(', ')}
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              Instant proof in opening prevents 70% retention collapse.
                            </span>
                          )}
                        </div>

                        <div className="text-[10px] text-slate-400 line-clamp-1 italic pt-1">
                          "{audit.hookLine}"
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-900 text-[10px] text-slate-400 font-mono">
                      Rule: Spoken word-for-word in 0:00-0:30 to lock viewer retention.
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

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
                  {inputs.thumbnailPreset === 'story-wall-long-text' || result?.storyWall ? (
                    (() => {
                      const activeVar = result?.storyWall?.variations.find(v => v.id === selectedStoryWallVarId) || result?.storyWall?.variations[0];
                      const isSpanish = (result?.language || inputs.language || '').toLowerCase().includes('span');
                      const fallbackLines: StoryWallLine[] = isSpanish ? [
                        { lineNum: 1, text: "Mi esposo me dejó en la calle", color: "white", role: "hook-setup" },
                        { lineNum: 2, text: "diciendo que no valía nada.", color: "white", role: "hook-setup" },
                        { lineNum: 3, text: "“NO ERES NADIE SIN MÍ,", color: "cyan", role: "cruel-quote" },
                        { lineNum: 4, text: "ESTA CASA ES MÍA.”", color: "cyan", role: "cruel-quote" },
                        { lineNum: 5, text: "PERO NO RECORDÓ QUE EL TÍTULO", color: "yellow", role: "escalation" },
                        { lineNum: 6, text: "ESTABA SOLO A MI NOMBRE.", color: "yellow", role: "escalation" },
                        { lineNum: 7, text: "A LAS 3:00 AM FIRMÉ SU DESALOJO.", color: "yellow-bar", role: "payoff-bar" },
                        { lineNum: 8, text: "AHÍ SE LE BORRÓ LA SONRISA PARA SIEMPRE.", color: "red-bar", role: "payoff-bar" }
                      ] : [
                        { lineNum: 1, text: "My husband kicked me out", color: "white", role: "hook-setup" },
                        { lineNum: 2, text: "saying I had zero value.", color: "white", role: "hook-setup" },
                        { lineNum: 3, text: "“YOU ARE NOTHING WITHOUT ME,", color: "cyan", role: "cruel-quote" },
                        { lineNum: 4, text: "EVERYTHING IS MINE.”", color: "cyan", role: "cruel-quote" },
                        { lineNum: 5, text: "HE FORGOT WHOSE NAME", color: "yellow", role: "escalation" },
                        { lineNum: 6, text: "WAS ON THE ORIGINAL DEED.", color: "yellow", role: "escalation" },
                        { lineNum: 7, text: "AT 3:00 AM I SIGNED THE EVICTION.", color: "yellow-bar", role: "payoff-bar" },
                        { lineNum: 8, text: "THAT'S WHEN HIS SMILE DISAPPEARED FOREVER.", color: "red-bar", role: "payoff-bar" }
                      ];
                      const displayLines = activeVar?.lines || fallbackLines;

                      return (
                        <div className="absolute inset-0 bg-[#000000] flex overflow-hidden">
                          {/* Left 70%: 8-10 lines filled edge to edge with ultra bold condensed text */}
                          <div className="w-[70%] p-2 md:p-3 flex flex-col justify-center space-y-0.5 z-10">
                            {displayLines.map((line) => {
                              if (line.color === 'yellow-bar') {
                                return (
                                  <div key={line.lineNum} className="bg-[#FFEB00] px-1 py-0.2 shadow-sm inline-block self-start max-w-full">
                                    <span className="text-[7px] sm:text-[8px] md:text-[9.5px] font-black text-black uppercase tracking-tight font-sans leading-none block truncate">
                                      {line.text}
                                    </span>
                                  </div>
                                );
                              }
                              if (line.color === 'red-bar') {
                                return (
                                  <div key={line.lineNum} className="bg-[#FF0000] px-1 py-0.2 shadow-sm inline-block self-start max-w-full">
                                    <span className="text-[7px] sm:text-[8px] md:text-[9.5px] font-black text-[#FFFF00] uppercase tracking-tight font-sans leading-none block truncate">
                                      {line.text}
                                    </span>
                                  </div>
                                );
                              }
                              const colorClass = line.color === 'cyan'
                                ? 'text-[#00E5FF] uppercase'
                                : line.color === 'yellow'
                                ? 'text-[#FFEB00] uppercase'
                                : line.color === 'pink'
                                ? 'text-[#FF6EC7] uppercase'
                                : 'text-[#FFFFFF]';

                              return (
                                <div
                                  key={line.lineNum}
                                  className={cn(
                                    "font-black tracking-tight leading-none truncate font-sans text-[7px] sm:text-[8.5px] md:text-[10px]",
                                    colorClass
                                  )}
                                  style={{
                                    WebkitTextStroke: line.color !== 'white' ? '0.5px #000000' : undefined,
                                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.95))'
                                  }}
                                >
                                  {line.text}
                                </div>
                              );
                            })}
                          </div>

                          {/* Right 30%: Close-up serious woman age 38, black shirt, dramatic side lighting */}
                          <div className="w-[30%] bg-gradient-to-l from-neutral-900 via-neutral-950 to-transparent p-2 flex flex-col justify-end relative z-10 border-l border-white/5">
                            <div className="mt-auto space-y-0.5 text-right">
                              <span className="text-[7px] font-mono uppercase tracking-widest text-[#FFEB00] font-bold bg-yellow-950/80 px-1 py-0.5 rounded border border-yellow-700/50 inline-block">
                                [Right 30% Woman 38]
                              </span>
                              <div className="text-[7.5px] text-slate-300 line-clamp-2 leading-tight font-medium">
                                {result?.storyWall?.protagonistDescription || inputs.protagonistVisualDesc || '38-year-old serious woman, dark hair, black t-shirt, dramatic side lighting looking at text'}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : inputs.thumbnailPreset === 'justice-stamp-velvet-exit' || result?.justiceStamp ? (
                    (() => {
                      const activeVar = result?.justiceStamp?.variations.find(v => v.id === selectedJusticeVarId) || result?.justiceStamp?.variations[0];
                      const isSpanish = (result?.language || inputs.language || '').toLowerCase().includes('span');
                      const setupText = activeVar?.setup || (isSpanish ? "Mi esposo dijo que no valgo nada" : "My husband said I'm worthless");
                      const insultText = activeVar?.insult || (inputs.humiliationQuote ? inputs.humiliationQuote.toUpperCase() : "YOU'RE NOTHING WITHOUT ME");
                      const payoffText = activeVar?.payoff || (isSpanish ? "ME DIVORCIÉ A LAS 3AM" : "DIVORCED HIM AT 3AM");

                      return (
                        <div className="absolute inset-0 bg-[#050505] flex overflow-hidden">
                          {/* Left 60%: Stacked Left-Aligned Text */}
                          <div className="w-[60%] p-3 md:p-3.5 flex flex-col justify-center space-y-1.5 z-10">
                            {/* Setup: White Montserrat Bold */}
                            <div className="text-[9px] md:text-[11px] font-black text-white tracking-wide font-sans leading-tight">
                              {setupText}
                            </div>
                            {/* Insult: HUGE Cyan #00D1FF Anton distressed caps */}
                            <div 
                              className="text-xs sm:text-sm md:text-lg lg:text-xl font-black text-[#00D1FF] uppercase leading-none tracking-tight filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                              style={{ WebkitTextStroke: '0.75px #000000' }}
                            >
                              {insultText}
                            </div>
                            {/* Payoff: Distressed Red Stamp #E30613 slanted -5deg with Yellow #FFD400 text */}
                            <div className="pt-0.5">
                              <div className="inline-block transform -rotate-[5deg] bg-[#E30613] border-2 border-red-500 px-2 py-0.5 shadow-2xl">
                                <span className="text-[10px] md:text-xs font-black text-[#FFD400] uppercase tracking-wider font-sans leading-none block">
                                  {payoffText}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Right 40%: Serious strong woman 35-42, Rembrandt lighting, dark hair, black t-shirt looking left */}
                          <div className="w-[40%] bg-gradient-to-l from-slate-900 via-slate-950 to-transparent p-2 flex flex-col justify-end relative z-10 border-l border-white/5">
                            <div className="mt-auto space-y-0.5 text-right">
                              <span className="text-[7.5px] font-mono uppercase tracking-widest text-[#00D1FF] font-bold bg-cyan-950/80 px-1 py-0.5 rounded border border-cyan-700/50 inline-block">
                                [Right 40% Rembrandt]
                              </span>
                              <div className="text-[8px] text-slate-300 line-clamp-2 leading-tight font-medium">
                                {result?.justiceStamp?.protagonistDescription || inputs.protagonistVisualDesc || '35-42 serious strong woman, dark hair, black t-shirt looking toward text'}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : inputs.thumbnailPreset === 'master-v7-night-lshape' || result?.v7CopySet ? (
                    <div className="absolute inset-0 bg-slate-950 flex overflow-hidden">
                      {/* 30% Foreground Left: Protagonist Woman arms crossed confident calm */}
                      <div className="w-[38%] bg-gradient-to-r from-slate-950 via-slate-900/90 to-transparent p-2.5 flex flex-col justify-between relative z-10 border-r border-cyan-500/20">
                        <div className="space-y-0.5">
                          <span className="text-[8px] font-mono uppercase tracking-widest text-pink-400 font-bold bg-pink-950/80 px-1.5 py-0.5 rounded border border-pink-700/50 inline-block">
                            [30% Hero Left • Calm]
                          </span>
                          <div className="text-[8.5px] text-slate-200 line-clamp-2 mt-0.5 font-medium leading-tight">
                            {result?.v7CopySet?.mainWomanDynamic || inputs.protagonistVisualDesc || 'Protagonist (36-45 elegant woman, arms crossed confident calm sharp focus)'}
                          </div>
                        </div>
                        
                        {/* 5-Line Text Stack Overlay directly on thumbnail frame */}
                        <div className="space-y-0.5 mt-auto bg-black/85 p-1.5 rounded backdrop-blur-xs border border-white/10 shadow-lg">
                          <div className="text-[7.5px] font-black text-white leading-tight font-sans tracking-tight">
                            {result?.v7CopySet?.setupWhite || 'Husband & Son Left Me In Hotel'}
                          </div>
                          <div className="text-[8px] font-black text-cyan-300 leading-tight font-sans tracking-tight">
                            "{result?.v7CopySet?.villainQuoteCyan || "It's my vision now. Deal with it."}"
                          </div>
                          <div className="text-[7.5px] font-bold text-pink-400 italic leading-tight">
                            {result?.v7CopySet?.heroReactionPink || "I Didn't Cry. I Smiled."}
                          </div>
                          <div className="text-[7px] font-black bg-yellow-400 text-black px-1 py-0.5 rounded inline-block leading-none mt-0.5 shadow-sm">
                            {result?.v7CopySet?.twistYellow || "Next Morning I Made One Call"}
                          </div>
                          <div className="text-[7px] font-black bg-red-600 text-white px-1 py-0.5 rounded inline-block leading-none ml-1 mt-0.5 shadow-sm">
                            {result?.v7CopySet?.payoffRed || "WHAT I DID SHOCKED THEM"}
                          </div>
                        </div>
                      </div>

                      {/* 70% Background Right: Turning point with bokeh + 3 circles in L-shape */}
                      <div className="w-[62%] bg-gradient-to-br from-slate-950 via-blue-950/40 to-slate-900 p-2.5 flex flex-col justify-between relative">
                        {/* Top right 3 circles in L-shape cluster */}
                        <div className="absolute top-2 right-2 flex flex-col items-end gap-1 z-20">
                          <div className="flex gap-1">
                            <div className="w-8 h-8 rounded-full bg-slate-900 border-2 border-white flex items-center justify-center p-0.5 text-center shadow-lg" title="Circle 1: Evidence">
                              <span className="text-[6px] font-bold text-slate-200 line-clamp-2 leading-none">Evidence</span>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-slate-900 border-2 border-white flex items-center justify-center p-0.5 text-center shadow-lg" title="Circle 2: Isolation">
                              <span className="text-[6px] font-bold text-slate-200 line-clamp-2 leading-none">Isolation</span>
                            </div>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-slate-900 border-2 border-white flex items-center justify-center p-0.5 text-center shadow-lg mr-0" title="Circle 3: Consequence">
                            <span className="text-[6px] font-bold text-slate-200 line-clamp-2 leading-none">Result</span>
                          </div>
                          {/* Red curved indicator arrow */}
                          <div className="text-[9px] text-red-500 font-black animate-pulse flex items-center gap-0.5">
                            <span>➔</span>
                            <span className="text-[7px] uppercase font-mono text-red-400 font-bold">#FF0000 18px</span>
                          </div>
                        </div>

                        <div className="mt-auto pr-18">
                          <span className="text-[8px] font-mono uppercase tracking-widest text-cyan-400 font-bold bg-cyan-950/70 px-1.5 py-0.5 rounded border border-cyan-700/50 inline-block">
                            [70% Night Turning Point Bokeh]
                          </span>
                          <div className="text-[8.5px] text-slate-300 line-clamp-2 mt-0.5">
                            {result?.v7CopySet?.backgroundSceneTurningPoint || 'Power aftermath / turning point at night (bokeh blur)'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : inputs.thumbnailPreset === 'extreme-70-30' ? (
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

                  {/* Impact Overlay Text Badge (if not V7 and not Justice Stamp) */}
                  {!(inputs.thumbnailPreset === 'master-v7-night-lshape' || result?.v7CopySet || inputs.thumbnailPreset === 'justice-stamp-velvet-exit' || result?.justiceStamp) && (
                    <div className="relative z-10 self-center mt-2">
                      <div className="px-3.5 py-1.5 bg-black/90 border-2 border-yellow-400 text-yellow-300 font-black text-xs md:text-sm uppercase tracking-wider rounded-lg shadow-2xl transform -rotate-1 text-center font-mono">
                        {result.overlayTextSuggestion || "KEY EVIDENCE"}
                      </div>
                      <span className="text-[8px] text-slate-400 block text-center mt-1 uppercase tracking-widest font-mono">
                        (Recommended 2–3 Word Impact Overlay)
                      </span>
                    </div>
                  )}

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

            {/* MASTER V7.0 LOCKED 5-LINE COPY SET BREAKDOWN (28-40 WORDS) */}
            {(result.v7CopySet || inputs.thumbnailPreset === 'master-v7-night-lshape') && (
              <div className="mt-5 pt-5 border-t border-slate-800 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                    <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                      <span>Master V7.0 Locked 5-Line Text Stack</span>
                      <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/60">
                        NIGHT + L-SHAPE
                      </span>
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    {result.v7CopySet?.totalWordCount !== undefined && (
                      <span className={cn(
                        "text-[10px] font-mono font-bold px-2 py-0.5 rounded border",
                        result.v7CopySet.totalWordCount >= 28 && result.v7CopySet.totalWordCount <= 40
                          ? "bg-emerald-950 text-emerald-400 border-emerald-700/60"
                          : "bg-amber-950 text-amber-400 border-amber-700/60"
                      )}>
                        Word Count: {result.v7CopySet.totalWordCount} / 28-40 Locked
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        const v7 = result.v7CopySet;
                        if (!v7) return;
                        const fullStack = [
                          v7.setupWhite,
                          v7.villainQuoteCyan,
                          v7.heroReactionPink,
                          v7.twistYellow,
                          v7.payoffRed
                        ].filter(Boolean).join('\n');
                        handleCopy('v7-all-stack', fullStack);
                      }}
                      className="px-2.5 py-1 bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-700/60 rounded text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      {copiedKey === 'v7-all-stack' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>Copy Full 5-Line Stack</span>
                    </button>
                  </div>
                </div>

                {/* 5 Stack Lines Grid */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5 text-xs">
                  {/* Line 1: Setup White */}
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono uppercase font-black text-slate-300">
                          1. White Setup
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('v7-line1', result.v7CopySet?.setupWhite || '')}
                          className="text-slate-400 hover:text-white"
                        >
                          {copiedKey === 'v7-line1' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <p className="text-white font-bold tracking-tight text-xs mt-1 leading-snug">
                        {result.v7CopySet?.setupWhite || '—'}
                      </p>
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono">
                      9-12 words • Relation + Betrayal + Place
                    </span>
                  </div>

                  {/* Line 2: Villain Quote Cyan */}
                  <div className="bg-slate-950 border border-cyan-900/50 rounded-xl p-3 space-y-1.5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono uppercase font-black text-cyan-400">
                          2. Cyan Villain Quote
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('v7-line2', result.v7CopySet?.villainQuoteCyan || '')}
                          className="text-cyan-400 hover:text-cyan-200"
                        >
                          {copiedKey === 'v7-line2' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <p className="text-cyan-300 font-bold tracking-tight text-xs mt-1 leading-snug">
                        "{result.v7CopySet?.villainQuoteCyan || '—'}"
                      </p>
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono">
                      Dismissive Command • Max 8 words
                    </span>
                  </div>

                  {/* Line 3: Hero Dignity Pink */}
                  <div className="bg-slate-950 border border-pink-900/50 rounded-xl p-3 space-y-1.5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono uppercase font-black text-pink-400">
                          3. Pink Hero Dignity
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('v7-line3', result.v7CopySet?.heroReactionPink || '')}
                          className="text-pink-400 hover:text-pink-200"
                        >
                          {copiedKey === 'v7-line3' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <p className="text-pink-300 italic font-semibold tracking-tight text-xs mt-1 leading-snug">
                        {result.v7CopySet?.heroReactionPink || '—'}
                      </p>
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono">
                      4-7 words • Calm dignity loop
                    </span>
                  </div>

                  {/* Line 4: Twist Yellow */}
                  <div className="bg-slate-950 border border-yellow-900/50 rounded-xl p-3 space-y-1.5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono uppercase font-black text-yellow-400">
                          4. Yellow Box Twist
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('v7-line4', result.v7CopySet?.twistYellow || '')}
                          className="text-yellow-400 hover:text-yellow-200"
                        >
                          {copiedKey === 'v7-line4' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <div className="bg-yellow-400 text-black font-black px-1.5 py-0.5 rounded text-[11px] mt-1 leading-tight inline-block">
                        {result.v7CopySet?.twistYellow || '—'}
                      </div>
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono">
                      Time/Place Anchor + Secret action
                    </span>
                  </div>

                  {/* Line 5: Payoff Red */}
                  <div className="bg-slate-950 border border-red-900/50 rounded-xl p-3 space-y-1.5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono uppercase font-black text-red-400">
                          5. Red Box Payoff
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('v7-line5', result.v7CopySet?.payoffRed || '')}
                          className="text-red-400 hover:text-red-200"
                        >
                          {copiedKey === 'v7-line5' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <div className="bg-red-600 text-white font-black px-1.5 py-0.5 rounded text-[11px] mt-1 leading-tight uppercase tracking-tight inline-block">
                        {result.v7CopySet?.payoffRed || '—'}
                      </div>
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono">
                      5-8 words • Vague shock aftermath
                    </span>
                  </div>
                </div>

                {/* 3 Circles L-Shape Details */}
                {result.v7CopySet?.circle1ScriptScene && (
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
                    <div className="space-y-0.5">
                      <span className="text-slate-400 font-bold uppercase text-[9px] block">
                        ⚪ Circle 1 (Evidence - 72% / 8%):
                      </span>
                      <p className="text-slate-200">{result.v7CopySet.circle1ScriptScene}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-slate-400 font-bold uppercase text-[9px] block">
                        ⚪ Circle 2 (Isolation - 88% / 8%):
                      </span>
                      <p className="text-slate-200">{result.v7CopySet.circle2ScriptScene}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-slate-400 font-bold uppercase text-[9px] block">
                        ⚪ Circle 3 (Consequence - 88% / 30%):
                      </span>
                      <p className="text-slate-200">{result.v7CopySet.circle3ScriptScene}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* JUSTICE STAMP (VELVET EXIT) 3 READY-TO-PASTE VARIATIONS */}
            {(result.justiceStamp || inputs.thumbnailPreset === 'justice-stamp-velvet-exit') && (
              <div className="mt-5 pt-5 border-t border-slate-800 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00D1FF] animate-pulse" />
                    <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                      <span>Justice Stamp (Velvet Exit) • 3 Ready-to-Paste Variations</span>
                      <span className="text-[10px] font-mono text-[#00D1FF] font-bold bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/60">
                        16:9 • PURE BLACK #050505
                      </span>
                    </h4>
                  </div>

                  {/* Variation Selector Tabs */}
                  <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
                    {(result.justiceStamp?.variations || [
                      { id: 1, setup: '', insult: '', payoff: '', totalWords: 0, ideogramPrompt: '' },
                      { id: 2, setup: '', insult: '', payoff: '', totalWords: 0, ideogramPrompt: '' },
                      { id: 3, setup: '', insult: '', payoff: '', totalWords: 0, ideogramPrompt: '' }
                    ]).map((v) => {
                      const id = v.id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setSelectedJusticeVarId(id)}
                          className={cn(
                            "px-3 py-1 rounded text-xs font-bold font-mono transition-all cursor-pointer",
                            selectedJusticeVarId === id
                              ? "bg-red-600 text-white shadow"
                              : "text-slate-400 hover:text-white"
                          )}
                        >
                          Variation {id}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Variation Card */}
                {(() => {
                  const activeVar = result.justiceStamp?.variations.find(v => v.id === selectedJusticeVarId) || result.justiceStamp?.variations[0];
                  if (!activeVar) return null;

                  return (
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 shadow-lg">
                      {/* Breakdown header */}
                      <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-800/80">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-slate-300">
                            Variation {activeVar.id} Breakdown:
                          </span>
                          <span className={cn(
                            "text-[10px] font-mono px-2 py-0.5 rounded border font-bold",
                            activeVar.totalWords <= 15
                              ? "bg-emerald-950/80 text-emerald-400 border-emerald-700/60"
                              : "bg-amber-950/80 text-amber-400 border-amber-700/60"
                          )}>
                            Total Words: {activeVar.totalWords} (Rule: &lt;15 words)
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopy(`justice-ideogram-${activeVar.id}`, activeVar.ideogramPrompt)}
                          className="px-3 py-1 bg-[#E30613] hover:bg-red-600 text-white rounded text-xs font-bold font-mono flex items-center gap-1.5 shadow transition-all cursor-pointer"
                        >
                          {copiedKey === `justice-ideogram-${activeVar.id}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>Copy Ideogram 2.0 Prompt</span>
                        </button>
                      </div>

                      {/* 3 Components Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {/* 1. SETUP */}
                        <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-3 space-y-1.5 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between text-[10px] font-mono uppercase text-slate-400 font-bold">
                              <span>1. White SETUP (4-6w)</span>
                              <button
                                type="button"
                                onClick={() => handleCopy(`justice-setup-${activeVar.id}`, activeVar.setup)}
                                className="text-slate-400 hover:text-white cursor-pointer"
                              >
                                {copiedKey === `justice-setup-${activeVar.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              </button>
                            </div>
                            <p className="text-xs font-bold text-white mt-1.5 font-sans">
                              "{activeVar.setup}"
                            </p>
                          </div>
                          <span className="text-[9px] text-slate-500 font-mono">First person, white Montserrat Bold 42pt</span>
                        </div>

                        {/* 2. INSULT */}
                        <div className="bg-slate-900/80 border border-cyan-950 rounded-lg p-3 space-y-1.5 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between text-[10px] font-mono uppercase text-[#00D1FF] font-bold">
                              <span>2. Cyan INSULT (4-6w ALL CAPS)</span>
                              <button
                                type="button"
                                onClick={() => handleCopy(`justice-insult-${activeVar.id}`, activeVar.insult)}
                                className="text-cyan-400 hover:text-white cursor-pointer"
                              >
                                {copiedKey === `justice-insult-${activeVar.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              </button>
                            </div>
                            <p className="text-xs font-black text-[#00D1FF] mt-1.5 font-sans uppercase">
                              "{activeVar.insult}"
                            </p>
                          </div>
                          <span className="text-[9px] text-slate-500 font-mono">Cruel quote, cyan Anton 110pt + 14px black stroke</span>
                        </div>

                        {/* 3. PAYOFF */}
                        <div className="bg-slate-900/80 border border-red-950 rounded-lg p-3 space-y-1.5 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between text-[10px] font-mono uppercase text-red-400 font-bold">
                              <span>3. Red Stamp PAYOFF (Action + Time)</span>
                              <button
                                type="button"
                                onClick={() => handleCopy(`justice-payoff-${activeVar.id}`, activeVar.payoff)}
                                className="text-red-400 hover:text-white cursor-pointer"
                              >
                                {copiedKey === `justice-payoff-${activeVar.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              </button>
                            </div>
                            <div className="mt-1.5">
                              <span className="inline-block bg-[#E30613] text-[#FFD400] font-black text-xs px-2 py-0.5 rounded font-sans uppercase">
                                {activeVar.payoff}
                              </span>
                            </div>
                          </div>
                          <span className="text-[9px] text-slate-500 font-mono">Yellow on red stamp slanted -5deg</span>
                        </div>
                      </div>

                      {/* Ready Ideogram Prompt Raw Box */}
                      <div className="space-y-1.5 pt-2">
                        <label className="text-[11px] font-mono uppercase font-bold text-slate-400 flex items-center justify-between">
                          <span>Ready-to-Paste Ideogram 2.0 Prompt (Variation {activeVar.id}):</span>
                        </label>
                        <textarea
                          readOnly
                          rows={3}
                          value={activeVar.ideogramPrompt}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-[11px] font-mono text-slate-300 leading-relaxed outline-none focus:border-red-500 select-all"
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* STORY WALL (VELVET EXIT LONG TEXT) 3 READY-TO-PASTE VARIATIONS */}
            {(result.storyWall || inputs.thumbnailPreset === 'story-wall-long-text') && (
              <div className="mt-5 pt-5 border-t border-slate-800 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFEB00] animate-pulse" />
                    <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                      <span>Story Wall (Long Text) • 3 Ready-to-Paste Variations</span>
                      <span className="text-[10px] font-mono text-[#FFEB00] font-bold bg-yellow-950/80 px-2 py-0.5 rounded border border-yellow-800/60">
                        8-10 LINES • 16:9 PURE BLACK
                      </span>
                    </h4>
                  </div>

                  {/* Variation Selector Tabs */}
                  <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
                    {(result.storyWall?.variations || [
                      { id: 1, lines: [], hookSetup: '', villainQuote: '', escalation: '', bottomBar1Yellow: '', bottomBar2Red: '', totalWords: 0, ideogramPrompt: '' },
                      { id: 2, lines: [], hookSetup: '', villainQuote: '', escalation: '', bottomBar1Yellow: '', bottomBar2Red: '', totalWords: 0, ideogramPrompt: '' },
                      { id: 3, lines: [], hookSetup: '', villainQuote: '', escalation: '', bottomBar1Yellow: '', bottomBar2Red: '', totalWords: 0, ideogramPrompt: '' }
                    ]).map((v) => {
                      const id = v.id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setSelectedStoryWallVarId(id)}
                          className={cn(
                            "px-3 py-1 rounded text-xs font-bold font-mono transition-all cursor-pointer",
                            selectedStoryWallVarId === id
                              ? "bg-amber-500 text-black shadow"
                              : "text-slate-400 hover:text-white"
                          )}
                        >
                          Variation {id}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Variation Card */}
                {(() => {
                  const activeVar = result.storyWall?.variations.find(v => v.id === selectedStoryWallVarId) || result.storyWall?.variations[0];
                  if (!activeVar) return null;

                  const isSpanish = (result?.language || inputs.language || '').toLowerCase().includes('span');
                  const fallbackLines: StoryWallLine[] = isSpanish ? [
                    { lineNum: 1, text: "Mi esposo me dejó en la calle", color: "white", role: "hook-setup" },
                    { lineNum: 2, text: "diciendo que no valía nada.", color: "white", role: "hook-setup" },
                    { lineNum: 3, text: "“NO ERES NADIE SIN MÍ,", color: "cyan", role: "cruel-quote" },
                    { lineNum: 4, text: "ESTA CASA ES MÍA.”", color: "cyan", role: "cruel-quote" },
                    { lineNum: 5, text: "PERO NO RECORDÓ QUE EL TÍTULO", color: "yellow", role: "escalation" },
                    { lineNum: 6, text: "ESTABA SOLO A MI NOMBRE.", color: "yellow", role: "escalation" },
                    { lineNum: 7, text: "A LAS 3:00 AM FIRMÉ SU DESALOJO.", color: "yellow-bar", role: "payoff-bar" },
                    { lineNum: 8, text: "AHÍ SE LE BORRÓ LA SONRISA PARA SIEMPRE.", color: "red-bar", role: "payoff-bar" }
                  ] : [
                    { lineNum: 1, text: "My husband kicked me out", color: "white", role: "hook-setup" },
                    { lineNum: 2, text: "saying I had zero value.", color: "white", role: "hook-setup" },
                    { lineNum: 3, text: "“YOU ARE NOTHING WITHOUT ME,", color: "cyan", role: "cruel-quote" },
                    { lineNum: 4, text: "EVERYTHING IS MINE.”", color: "cyan", role: "cruel-quote" },
                    { lineNum: 5, text: "HE FORGOT WHOSE NAME", color: "yellow", role: "escalation" },
                    { lineNum: 6, text: "WAS ON THE ORIGINAL DEED.", color: "yellow", role: "escalation" },
                    { lineNum: 7, text: "AT 3:00 AM I SIGNED THE EVICTION.", color: "yellow-bar", role: "payoff-bar" },
                    { lineNum: 8, text: "THAT'S WHEN HIS SMILE DISAPPEARED FOREVER.", color: "red-bar", role: "payoff-bar" }
                  ];
                  const currentLines = (activeVar.lines && activeVar.lines.length > 0) ? activeVar.lines : fallbackLines;
                  const allUnder35 = currentLines.every(l => l.text.length <= 35);

                  return (
                    <div className="bg-slate-950 border border-amber-900/40 rounded-xl p-4 space-y-4">
                      {/* Top Meta Bar */}
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-300 font-mono">
                            Variation {activeVar.id}
                          </span>
                          <span className={cn(
                            "text-[10px] font-mono px-2 py-0.5 rounded border font-bold",
                            currentLines.length >= 8 && currentLines.length <= 10
                              ? "bg-emerald-950 text-emerald-400 border-emerald-800/60"
                              : "bg-amber-950 text-amber-400 border-amber-800/60"
                          )}>
                            {currentLines.length} Lines Total (8-10 Required)
                          </span>
                          <span className={cn(
                            "text-[10px] font-mono px-2 py-0.5 rounded border font-bold",
                            allUnder35
                              ? "bg-emerald-950 text-emerald-400 border-emerald-800/60"
                              : "bg-red-950 text-red-400 border-red-800/60"
                          )}>
                            {allUnder35 ? "✓ All Lines ≤ 35 Chars" : "⚠ Over 35 Chars"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const fullText = currentLines.map(l => l.text).join('\n');
                              handleCopy(`storywall-text-${activeVar.id}`, fullText);
                            }}
                            className="px-2.5 py-1 bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-700/60 rounded text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            {copiedKey === `storywall-text-${activeVar.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            <span>Copy All Lines</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopy(`storywall-prompt-${activeVar.id}`, activeVar.ideogramPrompt)}
                            className="px-2.5 py-1 bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-700/60 rounded text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            {copiedKey === `storywall-prompt-${activeVar.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            <span>Copy Ideogram 2.0 Prompt</span>
                          </button>
                        </div>
                      </div>

                      {/* 8-10 Lines Visual List */}
                      <div className="space-y-1.5 bg-black/70 border border-slate-800 rounded-xl p-3 font-sans">
                        {currentLines.map((line) => {
                          const charCount = line.text.length;
                          const isWarning = charCount > 35;

                          return (
                            <div 
                              key={line.lineNum} 
                              className={cn(
                                "flex items-center justify-between p-2 rounded border transition-all",
                                line.color === 'yellow-bar'
                                  ? "bg-[#FFEB00]/20 border-yellow-500/50"
                                  : line.color === 'red-bar'
                                  ? "bg-red-950/40 border-red-500/50"
                                  : "bg-slate-900/60 border-slate-800/80 hover:border-slate-700"
                              )}
                            >
                              <div className="flex items-center gap-2.5 flex-1 min-w-0 pr-3">
                                <span className="text-[10px] font-mono font-black text-slate-500 w-5">
                                  L{line.lineNum}
                                </span>

                                <span className={cn(
                                  "text-[9px] font-mono uppercase px-1.5 py-0.5 rounded font-bold shrink-0",
                                  line.color === 'white' && "bg-white/10 text-white border border-white/20",
                                  line.color === 'cyan' && "bg-cyan-950 text-[#00E5FF] border border-cyan-800/60",
                                  line.color === 'yellow' && "bg-yellow-950 text-[#FFEB00] border border-yellow-800/60",
                                  line.color === 'pink' && "bg-pink-950 text-[#FF6EC7] border border-pink-800/60",
                                  line.color === 'yellow-bar' && "bg-[#FFEB00] text-black font-black",
                                  line.color === 'red-bar' && "bg-[#FF0000] text-[#FFFF00] font-black"
                                )}>
                                  {line.color}
                                </span>

                                <div className="truncate flex-1">
                                  <span className={cn(
                                    "font-black tracking-tight text-xs",
                                    line.color === 'white' && "text-white font-sans",
                                    line.color === 'cyan' && "text-[#00E5FF] font-sans uppercase",
                                    line.color === 'yellow' && "text-[#FFEB00] font-sans uppercase",
                                    line.color === 'pink' && "text-[#FF6EC7] font-sans uppercase",
                                    line.color === 'yellow-bar' && "text-[#FFEB00] font-sans uppercase underline",
                                    line.color === 'red-bar' && "text-[#FF0000] font-sans uppercase underline"
                                  )}>
                                    {line.text}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className={cn(
                                  "text-[10px] font-mono",
                                  isWarning ? "text-red-400 font-black" : "text-slate-500"
                                )}>
                                  {charCount}/35 chars
                                </span>

                                <button
                                  type="button"
                                  onClick={() => handleCopy(`storywall-line-${activeVar.id}-${line.lineNum}`, line.text)}
                                  className="text-slate-400 hover:text-white cursor-pointer p-1"
                                >
                                  {copiedKey === `storywall-line-${activeVar.id}-${line.lineNum}` ? (
                                    <Check className="w-3 h-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Ready Ideogram Prompt Raw Box */}
                      <div className="space-y-1.5 pt-2">
                        <label className="text-[11px] font-mono uppercase font-bold text-slate-400 flex items-center justify-between">
                          <span>Ready-to-Paste Ideogram 2.0 Prompt (Variation {activeVar.id}):</span>
                          <span className="text-[10px] text-amber-400 font-mono">
                            {activeVar.ideogramPrompt.length} characters
                          </span>
                        </label>
                        <textarea
                          readOnly
                          rows={4}
                          value={activeVar.ideogramPrompt}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-[11px] font-mono text-slate-300 leading-relaxed outline-none focus:border-amber-500 select-all"
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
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
                {/* Hook Line Card (15-30 Second Retention Lock) */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-red-400 flex items-center gap-1">
                        <Lock className="w-3 h-3 text-red-500" />
                        First 2 Preview Lines • The 15-30s Retention Lock
                      </span>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-red-950/80 text-red-300 border border-red-800/60 font-semibold">
                        Word-for-Word Proof
                      </span>
                    </div>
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
                  <p className="text-[10px] text-slate-400 font-mono">
                    💡 Retention Rule: The first 8-12 words repeat the thumbnail claim to validate the click immediately before opening the next micro-question.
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
