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
