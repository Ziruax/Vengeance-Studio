import { GoogleGenAI, Modality, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

// Test if fetch is blocked or modified
try {
  if (typeof window !== 'undefined') {
    const fetchDescriptor = Object.getOwnPropertyDescriptor(window, 'fetch');
    if (fetchDescriptor && !fetchDescriptor.writable && !fetchDescriptor.set) {
      console.warn("Vengeance Studio: window.fetch is read-only. This is expected in some secure environments.");
    }
  }
} catch (e) {
  // Silent
}

const STYLE_DEFINITIONS: Record<string, string> = {
  'noir-90s': 'dark documentary noir, cinematic, 1990s crime scene aesthetic, desaturated colors, high contrast, heavy fog, rain, street lamps, silhouettes and back-views only, ABSOLUTE ANONYMITY, faces are always obscured by shadow or camera angle, shot through rain-slicked glass or foreground obstacles, wide cinematic framing, top-down evidence shots, gritty 35mm film grain.',
  'stickman': 'ultra-simple minimalist 2D style stickman animation keyframes. Hand-drawn clean solid-line 2D stick figures with circular heads, thin stick limbs, and simple hands (optionally styled with specific custom elements like a ponytail, a small ring dot on hands, a blue vest, or a red cap). VIBRANT COLOR ACCENTS: Characters or key objects must stand out using bold, solid, vibrant colors to differentiate actions and actors. BALANCED MEDIUM-CLOSE FRAMING (9:16): Every scene must utilize comfortable 2D medium shots, medium-closeups (e.g., looking at hands/objects in front of chest), or first-person POV shot layout (e.g., viewing one\'s own color-coded stick arms and hands interacting with props) to guarantee characters are perfectly clear, readable, and highly expressive. MINIMALIST BACKGROUND: The canvas must consist of a neat solid spotless light/white backdrop with at most 1 or 2 simple minimalist outline background elements (such as a simple table line, a hand-drawn square doorway, or a single hanging lamp silhouette) to focus attention entirely on the main actions.'
};

const NEGATIVE_CONSTRAINTS: Record<string, string> = {
  'noir-90s': 'clear faces, direct eye contact, identifiable features, recognizable people, bright colors, clean surroundings, smile, portrait photography',
  'stickman': 'ultra-wide views rendering characters as tiny dots, extreme anatomy close-ups warping 2D vector shapes, 3D shapes, complex shading, photorealistic human features, real eyes, real noses, complex realistic hair, multi-layered realistic clothing textures, complex background scenery or dense environments, trees, realistic perspective and depth'
};

export const VOICES = []; // Keep empty or remove if not used elsewhere, but many components might rely on export

function cleanJson(text: string): string {
  return text.replace(/```json\n?|```/g, '').trim();
}

/**
 * Robustly parses a potentially truncated JSON array of objects.
 * Essential for very long narrations where the model might hit output limits.
 */
function safeParseJsonArray(text: string): any[] {
  const cleaned = cleanJson(text);
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.warn("Vengeance Studio: JSON truncated, attempting partial recovery.", e);
    
    // Find the start of the array
    const startIdx = cleaned.indexOf('[');
    if (startIdx === -1) return [];
    
    const candidate = cleaned.substring(startIdx);
    
    // Search backwards for the last complete object '}'
    for (let i = candidate.length - 1; i >= 0; i--) {
      if (candidate[i] === '}') {
        const attempt = candidate.substring(0, i + 1) + ']';
        try {
          return JSON.parse(attempt);
        } catch (innerError) {
          // Continue searching backwards
        }
      }
    }
  }
  return [];
}

export async function detectLanguage(text: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Identify the primary language of this text. Return ONLY the name of the language (e.g., 'English', 'Spanish', 'French', 'Japanese', 'Hindi').
      
      TEXT:
      "${text.substring(0, 10000)}"`,
    });

    const lang = response.text.trim();
    return lang || 'English';
  } catch (error) {
    console.warn("Language detection failed, falling back to English", error);
    return 'English';
  }
}

export async function extractSpokenScript(rawText: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a script editor. Your only job is to strip out technical production metadata while preserving EVERY SINGLE WORD of the narrative text.

      STRICT PRESERVATION RULES:
      1. KEEP everything that looks like dialogue, story, or narration.
      2. KEEP all [PAUSE Xs] markers (e.g. [PAUSE 2s]) exactly where they are.
      3. DO NOT summarize. DO NOT truncate. The output must be as long as the input narration from start to finish.
      4. ABSOLUTE PLAIN TEXT: Your output MUST be raw, unformatted plain text. Remove ALL Markdown formatting. NO asterisks (*), NO underscores (_), NO bold tags (**), NO hash headers (#), NO lists (-). The result must be purely spoken words and pause markers.

      STRICT REMOVAL RULES (ONLY remove these):
      1. Remove all headers (text starting with # or ##).
      2. Remove ONLY specific tags and their inline directions: [VISUAL CUE], [SFX], [EMPHASIS], [ACT X], [MID-ROLL], [NARRATION], [CUE]. 
      3. Remove "Estimated Runtime", "Word Count", and "Act" headers.

      INPUT SCRIPT:
      "${rawText.substring(0, 120000)}"`,
      config: {
        maxOutputTokens: 30000, 
        temperature: 0.1,
      }
    });

    const cleaned = response.text.trim().replace(/[*_#]/g, ''); // Extra safety to strip Markdown characters
    
    // Safety check: If the AI output is suspiciously short (common failure mode of 'summarization'), 
    // we use a regex-based cleaning that is safer.
    if (!cleaned || cleaned.length < rawText.length * 0.2) {
      console.warn("AI cleaning seemed to truncate the script. Using regex fallback.");
      return rawText
        .replace(/^#+ .*/gm, "") // Headers
        .replace(/\[(?:VISUAL CUE|SFX|EMPHASIS|ACT|MID-ROLL|NARRATION|CUE|CUE).*?\]/gi, "") // Tags
        .replace(/^\s*[\r\n]/gm, "") // Empty lines
        .substring(0, 80000);
    }
    
    return cleaned;
  } catch (error) {
    console.warn("Script extraction failed", error);
    return rawText.substring(0, 60000);
  }
}

export async function generateImagePrompts(
  script: string, 
  totalDuration: number, 
  characters: { name: string, appearance: string }[] | undefined, 
  style?: string, 
  sceneTiming: number = 5, 
  forcedDuration?: number,
  onProgress?: (progress: number) => void
) {
  const durationToUse = forcedDuration || totalDuration;
  const numImages = Math.max(1, Math.ceil(durationToUse / sceneTiming));
  const allTimestamps = Array.from({ length: numImages }, (_, i) => i * sceneTiming);
  
  // Format character descriptions for the prompt
  const characterContext = characters && characters.length > 0 
    ? characters.map(c => `CHARACTER "${c.name}": ${c.appearance}`).join('\n')
    : '';

  const isStickman = style === 'stickman';

  // BATCHING LOGIC: Process in chunks of 20 prompts per call to maintain extreme detail and avoid output limits
  const BATCH_SIZE = 20;
  const results: { timestamp: number; prompt: string }[] = [];
  
  for (let i = 0; i < allTimestamps.length; i += BATCH_SIZE) {
    const currentBatch = allTimestamps.slice(i, i + BATCH_SIZE);
    const isFirstBatch = i === 0;
    
    // Provide continuity context from the last few frames to the new batch
    const previousContext = results.slice(-3).map(r => `[${r.timestamp}s]: ${r.prompt}`).join('\n');

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Full Narrative Content (Context Only): "${script.substring(0, 50000)}". 
        
        TASK: Create EXACTLY ${currentBatch.length} exhaustive, ${isStickman ? 'minimalist' : 'cinematic'} scene descriptions for ONLY these specific timestamps: ${currentBatch.join('s, ')}s.
        
        ${characterContext ? `CHARACTER DESIGNS (PERPETUAL):\n${characterContext}` : ''}
        ${STYLE_DEFINITIONS[style || ''] ? `ARTISTIC STYLE (PERPETUAL): ${STYLE_DEFINITIONS[style!]}` : style ? `ARTISTIC STYLE: ${style}` : ''}
        
        ${!isFirstBatch ? `CONTINUITY CONTEXT (PREVIOUS BEATS):\n${previousContext}\n\nSTRICTLY ENSURE THE NEW BEATS PROGRESS SEAMLESSLY FROM THESE LATEST VISUALS.` : ''}

        ${isStickman ? `STICKMAN DIRECTIVES (CRITICAL):
        - FIRST-PERSON POV & MEDIUM-CLOSE FRAMING: When appropriate or specified, construct the frame from a first-person point-of-view (POV) perspective (e.g., viewing your own simple black-line or colored stick-arms, hands with a ring dot, or showing a ponytail, a blue vest in the frame). Ensure all shots are framed in beautiful medium-to-close views. Avoid ultra-wide scopes (which render characters as microscopic pixels).
        - FULL CHARACTER VISUAL CUSTOMIZATION (COLOR & BLACK-LINE CONTRAST): Give stick figures highly defined, distinctive, and vibrant attributes. Use bold black outlines or bright solid colors (e.g., a "black-line stick mom with ponytail, blue vest, thin arms and small hands with a ring dot") so they pop immediately.
        - BEAT-BY-BEAT TIMELINE PROGRESSION: For each timestamp prompt, describe the short dynamic sequence of events occurring in the frame:
          * Clip starts [BEAT1 simple action]: A simple initial movement, gesture, or posture.
          * At 1 second [BEAT2 disruption with specific number/text or symbol]: A sudden focal element, disruption, symbol, or a simple glowing color emblem that interrupts the flow.
          * By 3 seconds [BEAT3 reaction + wobble description]: A dramatic physical reaction, accompanied by specific hand-drawn wobble lines, vibrating ripples, or exclamation elements representing shock.
        - DYNAMIC CAMERA MOVEMENT: Add dynamic camera direction verbs in your descriptives (e.g., "camera jerks then pans to reveal...", "camera violently shakes then tilts up towards...").
        - MINIMALIST BACKGROUND: Keep backgrounds clean on a spotless solid white layout, displaying AT MOST 2 simple outline background elements (e.g., a simple desk line, a hanging light bulb outline) to anchor the scene. Minimalist 2D hand-drawn animation style, 9:16 portrait format.` : `CINEMATIC DIRECTIVES (CRITICAL):
        - EXHAUSTIVE DETAIL: Describe every square inch of the frame (100-150 words per beat).
        - ENVIRONMENT STORYTELLING: Detailed wall textures, specific lighting, weather, and background clutter.
        - MULTIPLE PEOPLE: Populate scenes with supporting extras and moving crowds to feel high-budget.
        - MOVIE REALISM: Use camera lens specs, lighting profiles, and technical framing terms.`}
        - NO TEXT: Strictly NO letters or numbers in the visuals.
        
        Output as JSON array of { "timestamp": number, "prompt": string }.`,
        config: {
          responseMimeType: "application/json",
          maxOutputTokens: 20000,
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                timestamp: { type: Type.NUMBER },
                prompt: { type: Type.STRING }
              },
              required: ["timestamp", "prompt"]
            }
          }
        }
      });

      const batchResults = safeParseJsonArray(response.text) as { timestamp: number; prompt: string }[];
      results.push(...batchResults);
      
      if (onProgress) {
        onProgress(Math.min(99, (results.length / allTimestamps.length) * 100));
      }
    } catch (error) {
      console.error(`Batch starting at ${currentBatch[0]}s failed:`, error);
      // Continue to next batch rather than failing everything
    }
  }

  return results;
}

export async function generateCharacterAndStyle(script: string, baseStyle: string) {
  const isStickman = baseStyle === 'stickman';
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are the Lead Concept Artist and ${isStickman ? '2D Animator' : 'Cinematographer'}.
    Analyze this script to identify its characters, actions, and beats: "${script.substring(0, 15000)}". 
    Using the base style "${STYLE_DEFINITIONS[baseStyle] || baseStyle}", establish a "Production Bible" (Master Identity).

    TASK 1: CHARACTER REFERENCE PROFILES
    Identify EVERY character mentioned in the narrative. For each character, create a separate profile.
    STRICT PROHIBITION (CRITICAL): You are FORBIDDEN from using names or likenesses of real celebrities.
    - NO BACKGROUND: Each character description MUST focus ONLY on the character itself—no environment, scenery, or background.
    - ${isStickman ? `STICKMAN SPECIFICATION: Since this is drawn in a simple 2D stickman animation style, describe them purely as simple stick figures. Give each character a distinct, vibrant, solid-colored outline, solid color-coded head circle, or highly visible solid-colored accessory (e.g., "A simple hand-drawn black stick figure with a solid bright red head-circle and a bold yellow tie", "A simple blue-ink stick figure wearing a bright solid green cap") to differentiate them clearly. Do NOT describe complex faces, hair, human skin, or real clothes.` : `PHYSICALITY & WARDROBE: Specify age, features, and precise clothing. Describe facial features like "weathered skin," "heavy brow," or "a sharp, calculating gaze."`}

    TASK 2: ${isStickman ? 'MINIMALIST 2D ANIMATION BLUEPRINT' : 'ATMOSPHERIC CINEMATOGRAPHY BLUEPRINT'}
    Create a technical layout specification tailored to the narrative's soul. Include:
    - ${isStickman ? `MINIMALIST 2D ANIMATION SPECS: Specify the visual layout of simple black-line stick figures moving across a solid white canvas, the thickness of the ink strokes, and the placement of clean flat lines to convey dramatic movements or emotion lines (like squiggly angry lines or shock halos).` : `TECHNICAL LIGHTING & CAMERA SPECS: Specify lens type, lighting angles/chiaroscuro, atmospheric effects like mist/smoke, and realistic textures (metal, wood, rust) that inhabit the frame.`}

    Output as JSON object.`,
    config: {
      responseMimeType: "application/json",
      maxOutputTokens: 5000,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          characters: { 
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                appearance: { type: Type.STRING }
              },
              required: ["name", "appearance"]
            }
          },
          style: { type: Type.STRING }
        },
        required: ["characters", "style"]
      }
    }
  });

  return JSON.parse(cleanJson(response.text)) as { characters: { name: string, appearance: string }[], style: string };
}
