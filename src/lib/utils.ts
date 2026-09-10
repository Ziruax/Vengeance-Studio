import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Estimate audio duration based on text length and speed
// Average speaker speed is ~150 words per minute at 1.0x
export function estimateDuration(text: string, speed: number = 1.0): number {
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
}

/**
 * Calculates the exact number of visual beats to create, accounting for mode,
 * target beats, durations, and timestamped lines.
 */
export function calculateBeatsCount(
  text: string,
  mode: 'standard' | 'timestamped' = 'standard',
  sceneTiming: number = 5,
  customDuration?: number,
  targetBeatCount?: number,
  minBeatDuration: number = 0
): BeatCalculationResult {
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
