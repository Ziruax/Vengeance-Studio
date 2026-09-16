import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { DynamicPacingConfig } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Estimate audio duration based on text length and speed
// Average speaker speed is ~150 words per minute at 1.0x
export function estimateDuration(text?: string | null, speed: number = 1.0): number {
  if (!text || typeof text !== 'string') return 0;
  // Strip headers, cues, tags, brackets, and speaker prefixes for accurate word count
  const cleanText = text
    .replace(/^#+ .*/gm, '') // Markdown headers
    .replace(/^===+ .*? ===+/gm, '') // Section headers
    .replace(/\[(?:VISUAL CUE|SFX|EMPHASIS|ACT|MID-ROLL|NARRATION|CUE|PAUSE).*?\]/gi, '') // Production tags
    .replace(/\[.*?\]/g, '') // Any bracketed cue
    .replace(/\{.*?\}/g, '') // Any brace cue
    .replace(/\*\*.*?\*\*/g, '') // Bold metadata
    .replace(/^(?:NARRATOR|HOST|VOICEOVER|SPEAKER \d+|[A-Z\s]{2,15}):/gm, ''); // Speaker prefixes
    
  const words = cleanText.trim().split(/\s+/).filter(w => w.length > 0).length;
  if (words === 0) return 0;
  const wordsPerSecond = (150 / 60) * speed;
  return words / wordsPerSecond;
}

// Create a trigger for file download
export function downloadFile(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export interface TimestampedScene {
  timestampStr: string;
  seconds: number;
  text: string;
  mergedFromCount?: number;
  durationSec?: number;
  phase?: 'hook' | 'body';
}

export function formatTimestamp(totalSeconds: number): string {
  const rounded = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export interface ScriptWordOrToken {
  text: string;
  startSec: number;
  endSec: number;
  isSentenceBoundary?: boolean;
}

/**
 * Parses word-by-word timestamp formats, SRT subtitles, Whisper/ElevenLabs JSON,
 * line timestamps, or plain text scripts into normalized time-coded units.
 */
export function parseScriptUnits(script: string, customDuration?: number): ScriptWordOrToken[] {
  const trimmed = script.trim();
  if (!trimmed) return [];

  // 1. Check if input is JSON (Whisper / ElevenLabs / AssemblyAI word timestamps)
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      let wordList: any[] = [];
      if (Array.isArray(parsed)) {
        wordList = parsed;
      } else if (Array.isArray(parsed.words)) {
        wordList = parsed.words;
      } else if (Array.isArray(parsed.segments)) {
        const allWords: any[] = [];
        for (const seg of parsed.segments) {
          if (Array.isArray(seg.words)) {
            allWords.push(...seg.words);
          } else if (seg.text && (seg.start !== undefined || seg.start_time !== undefined)) {
            const start = seg.start ?? seg.start_time ?? 0;
            const end = seg.end ?? seg.end_time ?? (start + 3);
            allWords.push({ word: seg.text, start, end });
          }
        }
        wordList = allWords;
      }

      if (wordList.length > 0 && wordList.some(w => (w.word || w.text) && (w.start !== undefined || w.start_time !== undefined || w.seconds !== undefined))) {
        const units: ScriptWordOrToken[] = [];
        for (let i = 0; i < wordList.length; i++) {
          const w = wordList[i];
          const text = (w.word || w.text || '').trim();
          if (!text) continue;
          const start = parseFloat(w.start ?? w.start_time ?? w.seconds ?? i);
          const end = parseFloat(w.end ?? w.end_time ?? (start + 0.4));
          const isBoundary = /[.!?]$/.test(text) || /[,;:]$/.test(text);
          units.push({ text, startSec: start, endSec: end, isSentenceBoundary: isBoundary });
        }
        if (units.length > 0) return units;
      }
    } catch {
      // Not JSON, continue to other parsers
    }
  }

  // 2. Check for inline word timestamps e.g. [00:01.20] Word or [00:01] Word or [1.5s] Word
  const inlineWordRegex = /\[(?:(?:(\d{1,2}):)?(\d{1,2}):(\d{2}(?:\.\d{1,3})?)|(\d+(?:\.\d+)?)\s*(?:s|sec))\]\s*([^\s\[\]]+)/gi;
  const inlineMatches: ScriptWordOrToken[] = [];
  let match: RegExpExecArray | null;

  while ((match = inlineWordRegex.exec(trimmed)) !== null) {
    let startSec = 0;
    if (match[4] !== undefined) {
      startSec = parseFloat(match[4]);
    } else {
      const hours = match[1] ? parseInt(match[1], 10) : 0;
      const mins = parseInt(match[2], 10);
      const secs = parseFloat(match[3]);
      startSec = hours * 3600 + mins * 60 + secs;
    }
    const text = match[5].trim();
    const isBoundary = /[.!?]$/.test(text) || /[,;:]$/.test(text);
    inlineMatches.push({
      text,
      startSec,
      endSec: startSec + 0.4,
      isSentenceBoundary: isBoundary
    });
  }

  if (inlineMatches.length >= 3) {
    for (let i = 0; i < inlineMatches.length - 1; i++) {
      inlineMatches[i].endSec = Math.max(inlineMatches[i].startSec + 0.2, inlineMatches[i + 1].startSec);
    }
    return inlineMatches;
  }

  // 3. Check for SRT subtitle format
  const srtRegex = /(?:\d+\s*\n)?(\d{2}):(\d{2}):(\d{2})[,\.](\d{1,3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,\.](\d{1,3})\s*\n([\s\S]*?)(?=\n{2,}|\n*\d+\s*\n\d{2}:|$)/g;
  const srtMatches: ScriptWordOrToken[] = [];
  while ((match = srtRegex.exec(trimmed)) !== null) {
    const startH = parseInt(match[1], 10);
    const startM = parseInt(match[2], 10);
    const startS = parseInt(match[3], 10);
    const startMs = parseInt(match[4].padEnd(3, '0').slice(0, 3), 10);
    const startSec = startH * 3600 + startM * 60 + startS + startMs / 1000;

    const endH = parseInt(match[5], 10);
    const endM = parseInt(match[6], 10);
    const endS = parseInt(match[7], 10);
    const endMs = parseInt(match[8].padEnd(3, '0').slice(0, 3), 10);
    const endSec = endH * 3600 + endM * 60 + endS + endMs / 1000;

    const text = match[9].replace(/\r?\n/g, ' ').trim();
    if (text) {
      srtMatches.push({
        text,
        startSec,
        endSec,
        isSentenceBoundary: /[.!?]$/.test(text)
      });
    }
  }

  if (srtMatches.length >= 2) {
    return srtMatches;
  }

  // 4. Check for standard line-by-line timestamps e.g. [00:03] Scene text
  const lineScenes = parseTimestampedScript(trimmed, 0);
  if (lineScenes.length >= 2) {
    const units: ScriptWordOrToken[] = [];
    for (let i = 0; i < lineScenes.length; i++) {
      const cur = lineScenes[i];
      const next = lineScenes[i + 1];
      const startSec = cur.seconds;
      const endSec = next ? next.seconds : (startSec + 5);
      units.push({
        text: cur.text,
        startSec,
        endSec: Math.max(startSec + 1, endSec),
        isSentenceBoundary: true
      });
    }
    return units;
  }

  // 5. Plain text (un-timestamped script): distribute across estimated reading duration
  const words = trimmed.split(/\s+/).filter(w => w.length > 0);
  if (words.length === 0) return [];

  const totalWords = words.length;
  const totalEstDuration = customDuration || Math.max(10, Math.round(totalWords * 0.4)); // ~150 WPM
  const secPerWord = totalEstDuration / totalWords;

  const units: ScriptWordOrToken[] = [];
  for (let i = 0; i < totalWords; i++) {
    const text = words[i];
    const startSec = i * secPerWord;
    const endSec = (i + 1) * secPerWord;
    const isBoundary = /[.!?]$/.test(text) || /[,;:]$/.test(text);
    units.push({
      text,
      startSec,
      endSec,
      isSentenceBoundary: isBoundary
    });
  }

  return units;
}

/**
 * Dynamic Retention Pacing (Cost Optimizer):
 * - Phase 1 (Hook window, 0 -> hookCutoffSec e.g. 45s):
 *   Fast scene cuts between hookMinSec (default 3s) and hookMaxSec (default 5s) for audience retention.
 * - Phase 2 (Story body, hookCutoffSec -> end):
 *   Extended scene cuts between bodyMinSec (default 20s) and bodyMaxSec (default 50s) to slash image costs by up to 75%.
 */
export function segmentScriptWithDynamicPacing(
  script: string,
  config: DynamicPacingConfig,
  customDuration?: number
): TimestampedScene[] {
  const units = parseScriptUnits(script, customDuration);
  if (units.length === 0) return [];

  const hookCutoffSec = Math.max(10, config.hookCutoffSec || 45);
  const hookMinSec = Math.max(1, config.hookMinSec || 3);
  const hookMaxSec = Math.max(hookMinSec + 1, config.hookMaxSec || 5);
  const bodyMinSec = Math.max(5, config.bodyMinSec || 20);
  const bodyMaxSec = Math.max(bodyMinSec + 2, config.bodyMaxSec || 50);

  const scenes: TimestampedScene[] = [];

  let sceneWords: string[] = [];
  let sceneStartSec = units[0].startSec;
  let sceneEndSec = units[0].endSec;
  let currentPhase: 'hook' | 'body' = sceneStartSec < hookCutoffSec ? 'hook' : 'body';

  for (let i = 0; i < units.length; i++) {
    const unit = units[i];
    sceneWords.push(unit.text);
    sceneEndSec = Math.max(sceneEndSec, unit.endSec);

    const currentDuration = sceneEndSec - sceneStartSec;
    const minDuration = currentPhase === 'hook' ? hookMinSec : bodyMinSec;
    const maxDuration = currentPhase === 'hook' ? hookMaxSec : bodyMaxSec;

    const nextUnit = units[i + 1];
    const isLastUnit = i === units.length - 1;

    let shouldCut = false;

    if (isLastUnit) {
      shouldCut = true;
    } else if (currentDuration >= maxDuration) {
      // Hard ceiling reached: cut scene now
      shouldCut = true;
    } else if (currentDuration >= minDuration) {
      // Reached minimum threshold: check if this is an ideal editorial cut point
      const isSentenceEnd = unit.isSentenceBoundary || /[.!?]$/.test(unit.text.trim());
      const isClauseEnd = /[,;:]$/.test(unit.text.trim());
      const isPhaseTransition = currentPhase === 'hook' && nextUnit && nextUnit.startSec >= hookCutoffSec;

      if (isSentenceEnd || isPhaseTransition) {
        shouldCut = true;
      } else if (isClauseEnd && currentDuration >= (minDuration + (maxDuration - minDuration) * 0.5)) {
        shouldCut = true;
      }
    }

    if (shouldCut) {
      const formattedTime = formatTimestamp(sceneStartSec);
      const combinedText = sceneWords.join(' ').trim();
      const durationSec = Math.max(1, Math.round(sceneEndSec - sceneStartSec));

      scenes.push({
        timestampStr: formattedTime,
        seconds: Math.round(sceneStartSec),
        durationSec,
        text: combinedText,
        phase: currentPhase,
        mergedFromCount: sceneWords.length
      });

      // Prepare for next scene
      if (nextUnit) {
        sceneWords = [];
        sceneStartSec = nextUnit.startSec;
        sceneEndSec = nextUnit.endSec;
        currentPhase = sceneStartSec < hookCutoffSec ? 'hook' : 'body';
      }
    }
  }

  return scenes;
}

/**
 * Parses timestamped script lines with support for brackets, parentheses, numbered lines,
 * ranges (e.g. 00:00 - 00:05), and optional beat merging.
 * If minBeatDuration is 0, every valid timestamp produces exactly one distinct beat (1:1 preservation).
 */
export function parseTimestampedScript(script: string, minBeatDuration: number = 0): TimestampedScene[] {
  const lines = script.split('\n');
  const rawScenes: TimestampedScene[] = [];
  
  // Flexible regex supporting:
  // - [00:00], (00:00), 00:00, 0:00
  // - 1. [00:00], 1) [00:00], Beat 1: [00:00], Scene 1 - 00:00
  // - [00:00:00], 00:00:00, 0:00:00 (with optional .000 or ,000 milliseconds)
  // - Ranges: [00:00 - 00:05], 00:00 --> 00:05, 00:00 - 00:05
  // - Seconds format: [45s], 45s, [45 sec]
  const regex = /^(?:(?:(?:\d+[\.\)]|Beat\s*\d+:?|Scene\s*\d+:?)\s*))?[\[\(]?(?:(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:[,\.]\d{1,3})?|(\d{1,4})\s*(?:s|sec))?(?:[\]\)])?(?:\s*(?:[-–—]|-->)\s*[\[\(]?(?:(?:\d{1,2}:)?\d{1,2}:\d{2}(?:[,\.]\d{1,3})?|\d+\s*(?:s|sec))[\]\)]?)?(?:[\s\-:–—]+)?(.*)/i;
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    // Check if line contains a timestamp
    const match = trimmed.match(regex);
    const hasTimestamp = match && (match[2] !== undefined || match[4] !== undefined);

    if (hasTimestamp) {
      let totalSeconds = 0;
      let timestampLabel = '';

      if (match[4] !== undefined) {
        // Matched [Xs] or Xs
        totalSeconds = parseInt(match[4], 10);
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        timestampLabel = `${mins}:${secs.toString().padStart(2, '0')}`;
      } else {
        const hoursStr = match[1];
        const minutesStr = match[2];
        const secondsStr = match[3];
        
        const hours = hoursStr ? parseInt(hoursStr, 10) : 0;
        const minutes = parseInt(minutesStr, 10);
        const seconds = parseInt(secondsStr, 10);
        
        totalSeconds = hours * 3600 + minutes * 60 + seconds;
        timestampLabel = hoursStr 
          ? `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
          : `${minutes}:${seconds.toString().padStart(2, '0')}`;
      }

      const content = match[5]?.trim() || '';
      
      rawScenes.push({
        timestampStr: timestampLabel,
        seconds: totalSeconds,
        text: content,
        mergedFromCount: 1
      });
    } else if (rawScenes.length > 0 && trimmed.length > 0 && !trimmed.startsWith('#') && !trimmed.startsWith('===')) {
      // Continuation line for the current active scene
      const lastScene = rawScenes[rawScenes.length - 1];
      if (!lastScene.text) {
        lastScene.text = trimmed;
      } else {
        const cleanLast = lastScene.text.trim().replace(/[.;,]+$/, '');
        lastScene.text = `${cleanLast}. ${trimmed}`;
      }
    }
  }

  if (rawScenes.length === 0) return [];

  // Sort ascending by timestamp
  rawScenes.sort((a, b) => a.seconds - b.seconds);

  // Pass 1: Handle same-timestamp lines
  const dedupedScenes: TimestampedScene[] = [];
  for (const sc of rawScenes) {
    if (dedupedScenes.length === 0) {
      dedupedScenes.push({ ...sc });
    } else {
      const prev = dedupedScenes[dedupedScenes.length - 1];
      // When minBeatDuration > 0, merge same-timestamp moments into a combined scene.
      // When minBeatDuration <= 0 (Preserve All 1:1), only merge if text is strictly identical or previous was empty.
      const shouldMerge = sc.seconds === prev.seconds && (minBeatDuration > 0 || !prev.text || sc.text === prev.text);
      if (shouldMerge) {
        if (!prev.text) {
          prev.text = sc.text;
        } else if (sc.text && sc.text !== prev.text) {
          const cleanPrev = prev.text.trim().replace(/[.;,]+$/, '');
          prev.text = `${cleanPrev}. ${sc.text.trim()}`;
        }
        prev.mergedFromCount = (prev.mergedFromCount || 1) + 1;
      } else {
        dedupedScenes.push({ ...sc });
      }
    }
  }

  // If minBeatDuration <= 0, preserve every timestamp line 1:1 without merging
  if (minBeatDuration <= 0 || dedupedScenes.length <= 1) {
    return dedupedScenes;
  }

  // Pass 2: Forward merge scenes shorter than minBeatDuration (e.g. 3s)
  const mergedScenes: TimestampedScene[] = [];
  let current = { ...dedupedScenes[0] };

  for (let i = 1; i < dedupedScenes.length; i++) {
    const next = dedupedScenes[i];
    const diff = next.seconds - current.seconds;

    if (diff < minBeatDuration) {
      const cleanCurrent = current.text.trim().replace(/[.;,]+$/, '');
      const cleanNext = next.text.trim();
      current.text = cleanCurrent ? `${cleanCurrent}. ${cleanNext}` : cleanNext;
      current.mergedFromCount = (current.mergedFromCount || 1) + (next.mergedFromCount || 1);
    } else {
      mergedScenes.push(current);
      current = { ...next };
    }
  }

  // Handle final scene
  if (mergedScenes.length > 0) {
    const prev = mergedScenes[mergedScenes.length - 1];
    if (current.seconds - prev.seconds < minBeatDuration) {
      const cleanPrev = prev.text.trim().replace(/[.;,]+$/, '');
      const cleanCurrent = current.text.trim();
      prev.text = cleanPrev ? `${cleanPrev}. ${cleanCurrent}` : cleanCurrent;
      prev.mergedFromCount = (prev.mergedFromCount || 1) + (current.mergedFromCount || 1);
    } else {
      mergedScenes.push(current);
    }
  } else {
    mergedScenes.push(current);
  }

  return mergedScenes;
}

export interface BeatCalculationResult {
  beats: number;
  duration: number;
  explanation: string;
  hookBeats?: number;
  bodyBeats?: number;
  savingsPercent?: number;
}

/**
 * Calculates the exact number of visual beats to create, accounting for mode,
 * target beats, durations, timestamped lines, and optional dynamic retention pacing.
 */
export function calculateBeatsCount(
  text: string,
  mode: 'standard' | 'timestamped' = 'standard',
  sceneTiming: number = 5,
  customDuration?: number,
  targetBeatCount?: number,
  minBeatDuration: number = 0,
  dynamicPacing?: DynamicPacingConfig
): BeatCalculationResult {
  if (!text || !text.trim()) {
    return {
      beats: targetBeatCount || 0,
      duration: customDuration || 0,
      explanation: targetBeatCount ? `${targetBeatCount} Target Beats` : '0 Beats (Enter script to calculate)'
    };
  }

  // 1. Dynamic Retention Pacing (Two-Phase Cost Optimizer)
  if (dynamicPacing?.enabled) {
    const dynamicScenes = segmentScriptWithDynamicPacing(text, dynamicPacing, customDuration);
    const beats = dynamicScenes.length;
    const maxSec = dynamicScenes.length > 0
      ? (dynamicScenes[dynamicScenes.length - 1].seconds + (dynamicScenes[dynamicScenes.length - 1].durationSec || 5))
      : (customDuration || estimateDuration(text, 1.0));
    const hookBeats = dynamicScenes.filter(s => s.phase === 'hook').length;
    const bodyBeats = dynamicScenes.filter(s => s.phase === 'body').length;
    
    // Baseline beats comparison (standard 5s timing)
    const baselineBeats = Math.max(1, Math.ceil(maxSec / Math.max(1, sceneTiming)));
    const savingsPercent = baselineBeats > beats ? Math.round(((baselineBeats - beats) / baselineBeats) * 100) : 0;
    
    const mins = Math.floor(maxSec / 60);
    const secs = Math.round(maxSec % 60);
    const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

    return {
      beats,
      duration: maxSec,
      hookBeats,
      bodyBeats,
      savingsPercent,
      explanation: `${beats} Dynamic Beats (⚡ ${hookBeats} Hook [${dynamicPacing.hookMinSec}-${dynamicPacing.hookMaxSec}s] + 🎬 ${bodyBeats} Story [${dynamicPacing.bodyMinSec}-${dynamicPacing.bodyMaxSec}s] • ~${timeStr}) • ~${savingsPercent}% Cost Saved`
    };
  }

  if (mode === 'timestamped') {
    const scenes = parseTimestampedScript(text, minBeatDuration);
    const beats = scenes.length;
    const maxSec = scenes.length > 0 ? Math.max(...scenes.map(s => s.seconds)) : 0;
    const duration = maxSec > 0 ? maxSec + Math.max(1, sceneTiming) : 0;
    return {
      beats,
      duration,
      explanation: `${beats} Timestamped Beats${minBeatDuration > 0 ? ` (merged < ${minBeatDuration}s)` : ' (1:1 Exact Match)'}`
    };
  }

  const timing = Math.max(1, sceneTiming);
  
  // If target beat count is explicitly specified (e.g. 50 beats)
  if (targetBeatCount && targetBeatCount > 0) {
    const totalDuration = customDuration || (targetBeatCount * timing);
    const mins = Math.floor(totalDuration / 60);
    const secs = Math.round(totalDuration % 60);
    const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
    return {
      beats: targetBeatCount,
      duration: totalDuration,
      explanation: `${targetBeatCount} Target Beats (${timing}s/beat • ${timeStr} runtime)`
    };
  }

  const estDuration = customDuration || estimateDuration(text, 1.0);
  const beats = Math.max(1, Math.ceil(estDuration / timing));
  const mins = Math.floor(estDuration / 60);
  const secs = Math.round(estDuration % 60);
  const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

  return {
    beats,
    duration: estDuration,
    explanation: `${beats} Beats (${timing}s/beat • ~${timeStr} estimated from words)`
  };
}
