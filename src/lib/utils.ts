import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Estimate audio duration based on text length and speed
// Average speaker speed is ~150 words per minute at 1.0x
export function estimateDuration(text: string, speed: number = 1.0): number {
  // Strip common cues: [cues], {cues}, and bold headers **bold**
  const cleanText = text
    .replace(/\[.*?\]/g, '')
    .replace(/\{.*?\}/g, '')
    .replace(/\*\*.*?\*\*/g, '');
    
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
}

export function parseTimestampedScript(script: string): TimestampedScene[] {
  const lines = script.split('\n');
  const scenes: TimestampedScene[] = [];
  
  // Regex to match timestamps like [00:00], [0:00], 00:00, 0:00, [00:00:00], etc.
  // Group 1: optional hours, Group 2: minutes, Group 3: seconds, Group 4: text content on that line.
  const regex = /(?:\[)?(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:\])?(?:[\s\-:–—]+)?(.*)/i;
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    const match = trimmed.match(regex);
    if (match) {
      const hoursStr = match[1];
      const minutesStr = match[2];
      const secondsStr = match[3];
      const content = match[4]?.trim() || '';
      
      const hours = hoursStr ? parseInt(hoursStr, 10) : 0;
      const minutes = parseInt(minutesStr, 10);
      const seconds = parseInt(secondsStr, 10);
      
      const totalSeconds = hours * 3600 + minutes * 60 + seconds;
      const timestampLabel = hoursStr 
        ? `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        : `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
      scenes.push({
        timestampStr: timestampLabel,
        seconds: totalSeconds,
        text: content || trimmed
      });
    }
  }
  
  return scenes;
}
