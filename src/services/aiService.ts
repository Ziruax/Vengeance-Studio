import { GoogleGenAI, Modality, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export const GEMINI_MODEL = "gemini-3.5-flash-lite";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Robust retry handler with exponential backoff.
 * Handles transient network glitches, rate-limits (15 RPM), and proxy connection drops.
 */
async function callWithRetry<T>(
  fn: () => Promise<T>,
  retries = 2,
  baseDelay = 1500
): Promise<T> {
  let lastError: any;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const isLast = attempt === retries;
      console.warn(`[Vengeance Studio AI] Attempt ${attempt + 1}/${retries + 1} failed:`, err?.message || err);
      if (!isLast) {
        await sleep(baseDelay * Math.pow(1.5, attempt));
      }
    }
  }
  throw lastError;
}

const STYLE_DEFINITIONS: Record<string, string> = {
  'noir-90s': 'dark documentary noir, cinematic, 1990s crime scene aesthetic, desaturated colors, high contrast, heavy fog, rain, street lamps, silhouettes and back-views only, ABSOLUTE ANONYMITY, faces are always obscured by shadow or camera angle, shot through rain-slicked glass or foreground obstacles, wide cinematic framing, top-down evidence shots, gritty 35mm film grain.',
  'stickman': 'ultra-simple minimalist 2D style stickman animation keyframes. Hand-drawn clean solid-line 2D stick figures with circular heads, thin stick limbs, and simple hands (optionally styled with specific custom elements like a ponytail, a small ring dot on hands, a blue vest, or a red cap). VIBRANT COLOR ACCENTS: Characters or key objects must stand out using bold, solid, vibrant colors to differentiate actions and actors. BALANCED MEDIUM-CLOSE FRAMING (9:16): Every scene must utilize comfortable 2D medium shots, medium-closeups (e.g., looking at hands/objects in front of chest), or first-person POV shot layout (e.g., viewing one\'s own color-coded stick arms and hands interacting with props) to guarantee characters are perfectly clear, readable, and highly expressive. MINIMALIST BACKGROUND: The canvas must consist of a neat solid spotless light/white backdrop with at most 1 or 2 simple minimalist outline background elements (such as a simple table line, a hand-drawn square doorway, or a single hanging lamp silhouette) to focus attention entirely on the main actions.',
  'qalb-noor': 'Minimalist sacred geometry illustration, soft digital painting, smooth light gradients, thin gold linework only, elegant faceless human silhouette in flowing hooded thobe, rendered in soft gradient. Absolute faceless anonymity: no eyes, no mouth, no facial features. Emotion is shown only by posture and the central radiant light orb in the chest (the Heart). Central heart light pulses gently with soft volumetric light rays and particles of light dust in the air. Deep gradient background washes only (Midnight Blue #0B1D3A for reflection/night, Warm Sand #E8DCC4 for fitrah, Charcoal #1A1A1A for struggle) always with a very faint Islamic 8-pointed star geometric pattern at 10% opacity. Color palette is strictly limited to: Midnight Blue #0B1D3A, Sacred Gold #C9A86B, Sage Green #6A8F7B, Warm Sand #E8DCC4, and Soft White #F7F5F0. Signatures in every frame: 1) tiny gold crescent moon in the bottom center, 2) a faint geometric halo behind the figure, 3) no text clutter. Aspect ratio is 16:9. Visual metaphors: WASWASA = thin dark smoke wisps near head; TAZKIYAH = heart light growing brighter, geometric pattern becoming clearer; SABR = figure sitting still, heart steady gold glow, sand background; ANXIETY = heart flickering amber, dark blue background, smoke increasing. Translate abstract states: "nafs whispers" as silhouette with head slightly bowed, amber heart dimming, thin dark smoke wisps near temples.'
};

const NEGATIVE_CONSTRAINTS: Record<string, string> = {
  'noir-90s': 'clear faces, direct eye contact, identifiable features, recognizable people, bright colors, clean surroundings, smile, portrait photography',
  'stickman': 'ultra-wide views rendering characters as tiny dots, extreme anatomy close-ups warping 2D vector shapes, 3D shapes, complex shading, photorealistic human features, real eyes, real noses, complex realistic hair, multi-layered realistic clothing textures, complex background scenery or dense environments, trees, realistic perspective and depth',
  'qalb-noor': 'bold black outlines, sketchy marker, doodle lines, cartoon outlines, flat cartoon fills, detailed eyes, detailed mouth, facial features, human skin details, text clutter, modern cluttered backgrounds, real-world objects, photorealistic details'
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

function createFallbackPrompt(
  text: string,
  style: string | undefined
): string {
  const isQalbNoor = style === 'qalb-noor';
  const isStickman = style === 'stickman';

  if (isQalbNoor) {
    return `Minimalist sacred geometry illustration, soft digital painting, smooth light gradients, thin gold linework, elegant faceless human silhouette in flowing hooded thobe, ${text}, central radiant heart light glowing softly with warm volumetric rays in the chest, deep midnight blue and warm sand gradient background wash with faint Islamic 8-pointed star geometric pattern, glowing heart light in chest, tiny gold crescent bottom center, no doodle lines, no cartoon outlines, no sketchy marker, 16:9 aspect ratio, meditative Islamic psychology style.`;
  }

  if (isStickman) {
    return `Hand-drawn clean 2D stickman animation keyframe. Medium shot on spotless solid white background. Clean solid black outlines with vibrant color accent elements. Showing: ${text}. Clip starts with clean posture, dynamic disruption accent, clean minimalist outline background elements, no 3D shading, no photorealistic faces, 9:16 portrait format.`;
  }

  const baseStyle = STYLE_DEFINITIONS[style || ''] || style || 'Cinematic documentary noir, dramatic lighting, atmospheric textures, high contrast';
  return `${baseStyle}. Scene visualization: ${text}. Detailed environment storytelling, cinematic lighting, 8k resolution feel, no text.`;
}

export async function detectLanguage(text: string): Promise<string> {
  try {
    const response = await callWithRetry(async () => {
      return await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Identify the primary language of this text. Return ONLY the name of the language (e.g., 'English', 'Spanish', 'French', 'Japanese', 'Hindi').
        
        TEXT:
        "${text.substring(0, 10000)}"`,
      });
    }, 1, 1000);

    const lang = response.text.trim();
    return lang || 'English';
  } catch (error) {
    console.warn("Language detection failed, falling back to English", error);
    return 'English';
  }
}

export async function extractSpokenScript(rawText: string) {
  try {
    const response = await callWithRetry(async () => {
      return await ai.models.generateContent({
        model: GEMINI_MODEL,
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
          temperature: 0.1,
        }
      });
    }, 2, 1000);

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
    console.warn("Script extraction failed, using regex fallback", error);
    return rawText
      .replace(/^#+ .*/gm, "")
      .replace(/\[(?:VISUAL CUE|SFX|EMPHASIS|ACT|MID-ROLL|NARRATION|CUE|CUE).*?\]/gi, "")
      .replace(/^\s*[\r\n]/gm, "")
      .substring(0, 80000);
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
  // Enforce zero background in each character context item for model attention
  const characterContext = characters && characters.length > 0 
    ? characters.map(c => `CHARACTER "${c.name}": [Appearance: ${c.appearance}] [Background constraint: ABSOLUTELY PURE SOLID EMPTY LIGHT GRAY/WHITE BACKGROUND, NO ENVIRONMENT, NO DETAILS]`).join('\n')
    : '';

  const isStickman = style === 'stickman';
  const isQalbNoor = style === 'qalb-noor';

  // BATCHING LOGIC: Process in chunks of 50 prompts per call (sweet spot between 40-100) for maximum speed and optimal rate limits
  const BATCH_SIZE = 50;
  const results: { timestamp: number; prompt: string }[] = [];
  
  for (let i = 0; i < allTimestamps.length; i += BATCH_SIZE) {
    const currentBatch = allTimestamps.slice(i, i + BATCH_SIZE);
    const isFirstBatch = i === 0;
    
    // Provide continuity context from the last few frames to the new batch
    const previousContext = results.slice(-2).map(r => `[${r.timestamp}s]: ${r.prompt}`).join('\n');

    // Pacing between batches to respect 15 RPM limit (1 req / 4s)
    if (!isFirstBatch) {
      await sleep(1200);
    }

    try {
      const batchResults = await callWithRetry(async () => {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Full Narrative Content (Context Only): "${script.substring(0, 100000)}". 
          
          TASK: Create EXACTLY ${currentBatch.length} exhaustive, ${isQalbNoor ? 'sacred geometry' : isStickman ? 'minimalist' : 'cinematic'} scene descriptions for ONLY these specific timestamps: ${currentBatch.join('s, ')}s.
          
          ${characterContext ? `CHARACTER DESIGNS (PERPETUAL - MANDATORY VISUAL CONSISTENCY):
${characterContext}

STRICT EXPLICIT CHARACTER NAME RULE: You MUST use the exact name of the character (e.g., if a character is named "ST_MOM", refer to them EXACTLY as "ST_MOM" in your visual prompts). Never alter or abbreviate character names. Let their actions and style match their profiles precisely.` : ''}
          ${STYLE_DEFINITIONS[style || ''] ? `ARTISTIC STYLE (PERPETUAL): ${STYLE_DEFINITIONS[style!]}` : style ? `ARTISTIC STYLE: ${style}` : ''}
          
          ${!isFirstBatch ? `CONTINUITY CONTEXT (PREVIOUS BEATS):\n${previousContext}\n\nSTRICTLY ENSURE THE NEW BEATS PROGRESS SEAMLESSLY FROM THESE LATEST VISUALS.` : ''}

          ${isQalbNoor ? `QALB NOOR DIRECTIVES (CRITICAL):
          - STYLE ANCHOR: Start every prompt with "Minimalist sacred geometry illustration, soft digital painting, smooth light gradients, thin gold linework,".
          - STYLE LOCK END: End every prompt with "deep gradient background with faint Islamic geometric pattern, glowing heart light in chest, tiny gold crescent bottom center, no doodle lines, no cartoon outlines, no sketchy marker, 16:9 aspect ratio, meditative Islamic psychology style."
          - ALWAYS DESCRIBE: Silhouette pose, flowing hooded thobe, heart color and brightness (Warm Gold for reflection/faith, Sage Green for peace/sakina, Deep Amber for struggle/anger, Dusty Blue for sadness), light rays, faint geometric halo, and tiny gold crescent in the bottom center.
          - ABSOLUTE FACELESS ANONYMITY: Strictly NO eyes, NO mouth, NO human facial features. Emotion is conveyed through silhouette posture and heart light.
          - BACKGROUNDS: Deep gradient background washes only (Midnight Blue #0B1D3A, Warm Sand #E8DCC4, or Charcoal #1A1A1A) with faint 10% opacity Islamic 8-pointed star geometry.` : isStickman ? `STICKMAN DIRECTIVES (CRITICAL):
          - FIRST-PERSON POV & MEDIUM-CLOSE FRAMING: When appropriate or specified, construct the frame from a first-person point-of-view (POV) perspective (e.g., viewing your own simple black-line or colored stick-arms, hands with a ring dot, or showing a ponytail, a blue vest in the frame). Ensure all shots are framed in beautiful medium-to-close views. Avoid ultra-wide scopes (which render characters as microscopic pixels).
          - FULL CHARACTER VISUAL CUSTOMIZATION (COLOR & BLACK-LINE CONTRAST): Give stick figures highly defined, distinctive, and vibrant attributes. Use bold black outlines or bright solid colors (e.g., a "black-line stick mom with ponytail, blue vest, thin arms and small hands with a ring dot") so they pop immediately.
          - BEAT-BY-BEAT TIMELINE PROGRESSION: For each timestamp prompt, describe the short dynamic sequence of events occurring in the frame:
            * Clip starts [BEAT1 simple action]: A simple initial movement, gesture, or posture.
            * At 1 second [BEAT2 disruption with specific number/text or symbol]: A sudden focal element, disruption, symbol, or a simple glowing color emblem that interrupts the flow.
            * By 3 seconds [BEAT3 reaction + wobble description]: A dramatic physical reaction, accompanied by specific hand-drawn wobble lines, vibrating ripples, or exclamation elements representing shock.
          - DYNAMIC CAMERA MOVEMENT: Add dynamic camera direction verbs in your descriptives (e.g., "camera jerks then pans to reveal...", "camera violently shakes then tilts up towards...").
          - MINIMALIST BACKGROUND: Keep backgrounds clean on a spotless solid white layout, displaying AT MOST 2 simple outline background elements (e.g., a simple table line, a hanging light bulb outline) to anchor the scene. Minimalist 2D hand-drawn animation style, 9:16 portrait format.` : `CINEMATIC DIRECTIVES (CRITICAL):
          - EXHAUSTIVE DETAIL: Describe every square inch of the frame (100-150 words per beat).
          - ENVIRONMENT STORYTELLING: Detailed wall textures, specific lighting, weather, and background clutter.
          - MULTIPLE PEOPLE: Populate scenes with supporting extras and moving crowds to feel high-budget.
          - MOVIE REALISM: Use camera lens specs, lighting profiles, and technical framing terms.`}
          - NO TEXT: Strictly NO letters or numbers in the visuals.
          
          Output as JSON array of { "timestamp": number, "prompt": string }.`,
          config: {
            responseMimeType: "application/json",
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

        const batch = safeParseJsonArray(response.text) as { timestamp: number; prompt: string }[];
        if (!batch || batch.length === 0) {
          throw new Error("Empty batch response from model");
        }
        return batch;
      }, 2, 1000);

      results.push(...batchResults);
    } catch (error) {
      console.warn(`Batch starting at ${currentBatch[0]}s failed after retries. Using fallback prompts.`, error);
      for (const ts of currentBatch) {
        results.push({
          timestamp: ts,
          prompt: createFallbackPrompt(`Narrative moment at ${ts}s`, style)
        });
      }
    }

    if (onProgress) {
      onProgress(Math.min(99, (results.length / allTimestamps.length) * 100));
    }
  }

  return results;
}

export async function generateTimestampedImagePrompts(
  scenes: { timestampStr: string; seconds: number; text: string }[],
  characters: { name: string, appearance: string }[] | undefined,
  style?: string,
  onProgress?: (progress: number) => void
) {
  // Format character descriptions for the prompt
  const characterContext = characters && characters.length > 0 
    ? characters.map(c => `CHARACTER "${c.name}": [Appearance: ${c.appearance}] [Background constraint: ABSOLUTELY PURE SOLID EMPTY LIGHT GRAY/WHITE BACKGROUND, NO ENVIRONMENT, NO DETAILS]`).join('\n')
    : '';

  const isStickman = style === 'stickman';
  const isQalbNoor = style === 'qalb-noor';

  // Process in chunks of 50 prompts per call (sweet spot between 40-100) for fast throughput with gemini-3.5-flash-lite
  const BATCH_SIZE = 50;
  const results: { timestamp: number; prompt: string }[] = [];
  
  for (let i = 0; i < scenes.length; i += BATCH_SIZE) {
    const currentBatch = scenes.slice(i, i + BATCH_SIZE);
    const isFirstBatch = i === 0;
    
    // Provide continuity context from the last few frames to the new batch
    const previousContext = results.slice(-2).map(r => `[${r.timestamp}s]: ${r.prompt}`).join('\n');

    // Format the current batch as a list of scenes to describe
    const scenesToDescribe = currentBatch.map(s => `Timestamp: ${s.timestampStr} (${s.seconds}s)\nNarrative Action/Dialogue: "${s.text}"`).join('\n\n');

    // Pacing between batches to respect 15 RPM limit and prevent rate limit exhaustion
    if (!isFirstBatch) {
      await sleep(1200);
    }

    try {
      const batchResults = await callWithRetry(async () => {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Full Storyboard Conversion Request.
          
          TASK: Convert each of the following specific timestamped moments/actions into exactly ONE detailed, continuous, specific ${isQalbNoor ? 'sacred geometry' : isStickman ? 'minimalist' : 'cinematic'} text-to-image prompt. Each timestamp MUST have exactly one corresponding text-to-image prompt that brings that timestamp's narrative action to life.
          
          TIMESTAMPS TO CONVERT:
          ${scenesToDescribe}
          
          ${characterContext ? `CHARACTER DESIGNS (PERPETUAL - MANDATORY VISUAL CONSISTENCY):
${characterContext}

STRICT EXPLICIT CHARACTER NAME RULE: You MUST use the exact name of the character (e.g., if a character is named "ST_MOM", refer to them EXACTLY as "ST_MOM" in your visual prompts). Never alter or abbreviate character names. Let their actions and style match their profiles precisely.` : ''}
          ${STYLE_DEFINITIONS[style || ''] ? `ARTISTIC STYLE (PERPETUAL): ${STYLE_DEFINITIONS[style!]}` : style ? `ARTISTIC STYLE: ${style}` : ''}
          
          ${!isFirstBatch ? `CONTINUITY CONTEXT (PREVIOUS BEATS):\n${previousContext}\n\nSTRICTLY ENSURE THE NEW BEATS PROGRESS SEAMLESSLY FROM THESE LATEST VISUALS.` : ''}

          ${isQalbNoor ? `QALB NOOR DIRECTIVES (CRITICAL):
          - STYLE ANCHOR: Start every prompt with "Minimalist sacred geometry illustration, soft digital painting, smooth light gradients, thin gold linework,".
          - STYLE LOCK END: End every prompt with "deep gradient background with faint Islamic geometric pattern, glowing heart light in chest, tiny gold crescent bottom center, no doodle lines, no cartoon outlines, no sketchy marker, 16:9 aspect ratio, meditative Islamic psychology style."
          - ALWAYS DESCRIBE: Silhouette pose, flowing hooded thobe, heart color and brightness (Warm Gold for reflection/faith, Sage Green for peace/sakina, Deep Amber for struggle/anger, Dusty Blue for sadness), light rays, faint geometric halo, and tiny gold crescent in the bottom center.
          - ABSOLUTE FACELESS ANONYMITY: Strictly NO eyes, NO mouth, NO human facial features. Emotion is conveyed through silhouette posture and the central glowing heart orb.
          - ABSTRACT STATES: Translate spiritual states visually (waswasa = thin dark smoke wisps near head; tazkiyah = heart light growing brighter with geometric clarity; sabr = seated silhouette with steady gold heart glow).` : isStickman ? `STICKMAN DIRECTIVES (CRITICAL):
          - FIRST-PERSON POV & MEDIUM-CLOSE FRAMING: When appropriate or specified in the action, construct the frame from a first-person point-of-view (POV) perspective (e.g., viewing your own simple black-line or colored stick-arms, hands with a ring dot, or showing a ponytail, a blue vest in the frame). Ensure all shots are framed in beautiful medium-to-close views. Avoid ultra-wide scopes (which render characters as microscopic pixels).
          - FULL CHARACTER VISUAL CUSTOMIZATION (COLOR & BLACK-LINE CONTRAST): Give stick figures highly defined, distinctive, and vibrant attributes. Use bold black outlines or bright solid colors (e.g., a "black-line stick mom with ponytail, blue vest, thin arms and small hands with a ring dot") so they pop immediately.
          - BEAT-BY-BEAT TIMELINE PROGRESSION: For each timestamp prompt, describe the short dynamic sequence of events occurring in the frame:
            * Clip starts [BEAT1 simple action]: A simple initial movement, gesture, or posture.
            * At 1 second [BEAT2 disruption with specific number/text or symbol]: A sudden focal element, disruption, symbol, or a simple glowing color emblem that interrupts the flow.
            * By 3 seconds [BEAT3 reaction + wobble description]: A dramatic physical reaction, accompanied by specific hand-drawn wobble lines, vibrating ripples, or exclamation elements representing shock.
          - DYNAMIC CAMERA MOVEMENT: Add dynamic camera direction verbs in your descriptives (e.g., "camera jerks then pans to reveal...", "camera violently shakes then tilts up towards...").
          - MINIMALIST BACKGROUND: Keep backgrounds clean on a spotless solid white layout, displaying AT MOST 2 simple outline background elements (e.g., a simple table line, a hanging light bulb outline) to anchor the scene. Minimalist 2D hand-drawn animation style, 9:16 portrait format.` : `CINEMATIC DIRECTIVES (CRITICAL):
          - EXHAUSTIVE DETAIL: Describe every square inch of the frame (100-150 words per beat).
          - ENVIRONMENT STORYTELLING: Detailed wall textures, specific lighting, weather, and background clutter.
          - MULTIPLE PEOPLE: Populate scenes with supporting extras and moving crowds to feel high-budget.
          - MOVIE REALISM: Use camera lens specs, lighting profiles, and technical framing terms.`}
          - NO TEXT: Strictly NO letters or numbers in the visuals unless explicitly requested as dynamic cartoon graphic elements.
          
          Output as JSON array of { "timestamp": number, "prompt": string }.`,
          config: {
            responseMimeType: "application/json",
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

        const batch = safeParseJsonArray(response.text) as { timestamp: number; prompt: string }[];
        if (!batch || batch.length === 0) {
          throw new Error("Empty batch response from model");
        }
        return batch;
      }, 2, 1000);

      results.push(...batchResults);
    } catch (error) {
      console.warn(`Timestamp batch starting at index ${i} failed after retries. Generating high-quality fallback prompts.`, error);
      for (const scene of currentBatch) {
        results.push({
          timestamp: scene.seconds,
          prompt: createFallbackPrompt(scene.text, style)
        });
      }
    }
    
    if (onProgress) {
      onProgress(Math.min(99, (results.length / scenes.length) * 100));
    }
  }

  return results;
}

export async function generateCharacterAndStyle(script: string, baseStyle: string) {
  const isStickman = baseStyle === 'stickman';
  const isQalbNoor = baseStyle === 'qalb-noor';

  const response = await callWithRetry(async () => {
    return await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `You are the Lead Concept Artist and ${isQalbNoor ? 'Sacred Geometry Spiritual Designer' : isStickman ? '2D Animator' : 'Cinematographer'}.
      Analyze this script to identify its characters, actions, and beats: "${script.substring(0, 100000)}". 
      Using the base style "${STYLE_DEFINITIONS[baseStyle] || baseStyle}", establish a "Production Bible" (Master Identity).

      TASK 1: CHARACTER REFERENCE PROFILES
      Identify EVERY character mentioned in the narrative. For each character, create a separate profile.
      STRICT PROHIBITION (CRITICAL): You are FORBIDDEN from using names or likenesses of real celebrities.
      - ABSOLUTELY NO BACKGROUND OR ENVIRONMENT: Each character description MUST focus ONLY on the character itself, rendered on a completely spotless, 100% white or light-gray backdrop. There must be no floor line, no scenery, no horizon, no furniture, and no shadow. This is critical for generating clean reference-image visual assets to preserve character consistency!
      - EXACT AND CONCISE NAMING: Assign an exact, unique name to each character, and use it consistently.
      - ${isQalbNoor ? `QALB NOOR SPECIFICATION: Each profile is an elegant faceless human silhouette in a flowing hooded thobe, rendered in soft light gradients with thin gold linework. Absolute facelessness (no eyes, no mouth). Emotion is shown only by posture and the central glowing radiant heart orb in the chest.` : isStickman ? `STICKMAN SPECIFICATION: Since this is drawn in a simple 2D stickman animation style, describe them purely as simple 2D stick figures. Give each character a distinct, vibrant, solid-colored outline, solid color-coded head circle, or highly visible solid-colored accessory (e.g., "A simple hand-drawn black-line stick mom with ponytail, blue vest, thin arms and small hands with a ring dot" or "A simple hand-drawn black stick figure with a solid bright red head-circle and a bold yellow tie") to differentiate them clearly. Do NOT describe complex faces, hair, human skin, or real clothes.` : `PHYSICALITY & WARDROBE: Specify age, features, and precise clothing. Describe facial features like "weathered skin," "heavy brow," or "a sharp, calculating gaze."`}

      TASK 2: ${isQalbNoor ? 'SACRED GEOMETRY VISUAL BLUEPRINT' : isStickman ? 'MINIMALIST 2D ANIMATION BLUEPRINT' : 'ATMOSPHERIC CINEMATOGRAPHY BLUEPRINT'}
      Create a technical layout specification tailored to the narrative's soul. Include:
      - ${isQalbNoor ? `SACRED GEOMETRY SPECS: Specify palette (Midnight Blue #0B1D3A, Sacred Gold #C9A86B, Sage Green #6A8F7B, Warm Sand #E8DCC4), volumetric light ray behavior, faint 8-pointed Islamic geometric star patterns at 10% opacity, and placement of the tiny gold crescent in the bottom center.` : isStickman ? `MINIMALIST 2D ANIMATION SPECS: Specify the visual layout of simple black-line stick figures moving across a solid white canvas, the thickness of the ink strokes, and the placement of clean flat lines to convey dramatic movements or emotion lines (like squiggly angry lines or shock halos).` : `TECHNICAL LIGHTING & CAMERA SPECS: Specify lens type, lighting angles/chiaroscuro, atmospheric effects like mist/smoke, and realistic textures (metal, wood, rust) that inhabit the frame.`}

      Output as JSON object.`,
      config: {
        responseMimeType: "application/json",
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
  }, 2, 1000);

  return JSON.parse(cleanJson(response.text)) as { characters: { name: string, appearance: string }[], style: string };
}
