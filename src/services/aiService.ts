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
  'noir-90s': '1990s crime documentary noir, 35mm film photograph with authentic film grain, high-contrast desaturated color grading, wet rain-slicked asphalt, heavy mist, moody street lamps, atmospheric silhouettes and obscuring shadows, realistic gritty urban environments (rainy city alleyways, dim interrogation rooms, motel corridors), wide cinematic framing and top-down evidence angles, grounded tactile realism.',
  'stickman': 'High-end 2D hand-drawn stickman animation production keyframe. Clean, bold ink outlines with expressive stylized stick figures (circular heads, clean stick limbs, dynamic postures). VIBRANT COLOR ACCENTS: Standout vibrant colors for key character accessories (e.g. blue vest, red cap, green tie, colorful backpack) and focal props. FULL CONTEXTUAL 2D BACKGROUND ENVIRONMENT: Every scene features a complete, highly stylized 2D hand-drawn animated background directly matching the narrative setting (e.g., illustrated 2D kitchen with counters, cupboards and sink; detailed 2D office cubicle with glowing computer screens; 2D street with storefronts, sidewalk and street lamps; classroom with blackboard and desks) with clear spatial perspective, floor planes, and atmospheric room lighting. Dynamic animation motion lines and expressive visual beats. Clean vector cell-shading aesthetic.',
  'qalb-noor': 'Minimalist sacred geometry illustration, soft digital painting, smooth light gradients, delicate thin gold linework, elegant faceless human silhouette in flowing hooded thobe. Absolute faceless anonymity: no eyes, no mouth, no facial features. Emotion is conveyed purely through silhouette posture and a central radiant heart orb in the chest pulsing with soft golden volumetric light rays and atmospheric light particles. Rich meditative atmospheric background washes (Midnight Blue #0B1D3A, Warm Sand #E8DCC4, Charcoal #1A1A1A) adorned with intricate faint Islamic 8-pointed star geometry at 10% opacity, serene Moorish architectural silhouettes, and warm spiritual ambient glow. Signatures: tiny gold crescent moon in bottom center, faint geometric halo behind the figure, 16:9 aspect ratio, meditative Islamic psychology aesthetic.',
  'cinematic': 'Modern high-budget cinematic film still, shot on Arri Alexa with 35mm anamorphic lens, master film color grading, volumetric lighting, photorealistic surface textures, rich atmospheric depth, deep multi-layered environments with realistic background details, naturalistic shadows and depth of field, 8k resolution production still.',
  'noir': 'Classic 1940s film noir cinema, black-and-white high-contrast chiaroscuro lighting, dramatic deep shadows cast through venetian blinds, rain-slicked city streets, vintage automobiles, smoke-filled detective offices, trench coats, fedoras, period architecture, moody 1940s Hollywood cinema aesthetic.',
  'gritty': 'Raw gritty documentary cinema, 35mm textured film stock, natural desaturated color palette, authentic weathered environments, peeling paint, industrial grunge, dramatic naturalistic lighting, visceral real-world environmental storytelling, handheld camera aesthetic.',
  'cyberpunk': 'Neo-futuristic cyberpunk aesthetic, towering megacity architecture, sprawling neon-lit alleyways, holographic advertisements, wet asphalt reflecting pink, cyan and amber lights, dense atmospheric steam rising from sewer grates, cybernetic details, high-tech dystopian worldbuilding.',
  'anime': 'High-end Japanese animation theatrical feature film still (Makoto Shinkai / Kyoto Animation aesthetic), breathtaking hand-painted environmental backgrounds, lush skies with volumetric cumulus clouds, radiant cinematic lighting and lens flares, crisp character line art with vibrant cel-shading and expressive emotional atmosphere.',
  'realistic': 'Ultra-realistic 8k documentary photograph, shot on Hasselblad medium format camera with 50mm lens, razor-sharp focus on subject, authentic natural lighting, true-to-life environmental textures, rich spatial depth and atmospheric perspective, zero artificial artifacts.',
  'ethereal': 'Dreamy ethereal fine art fantasy, soft luminous lighting, volumetric god rays, floating mystical particles, lush otherworldly flora, soft mist, harmonious pastel and gold color palette, breathtaking atmospheric fantasy scenery.',
  'gothic': 'Dark atmospheric gothic cinema, towering Victorian and neo-gothic stone architecture, vaulted archways, weathered gargoyles, dramatic moonlight through stained glass windows, dense ground fog, flickering candlelight, rich velvet and dark iron textures.',
  'vintage': 'Authentic vintage 1970s 35mm color photograph, Kodak Portra / Kodachrome color science, warm nostalgic amber and orange tones, subtle lens halation and grain, authentic retro interior furnishings, vintage vehicles and period props.',
  'watercolor': 'Masterful watercolor illustration on heavy cold-press textured paper, flowing watercolor pigment bleeds, delicate ink line details, translucent color washes, artistic atmospheric background splashes, painterly storytelling with rich environment detail.',
  'oil-painting': 'Classical Renaissance / Baroque oil painting, rich impasto canvas texture, visible master brushstrokes, dramatic Rembrandt chiaroscuro lighting, deep ochres, crimsons and umber pigments, museum-quality composition and detailed period background setting.',
  'sketch': 'Detailed architectural and figurative pencil sketch with ink wash accents, cross-hatching shading, visible graphite draftsmanship, rich textured parchment paper, expressive draft lines with background environmental perspective lines.',
  'pixar-3d': 'High-end 3D animated cinematic feature render, Octane render quality, stylized character design with lifelike subsurface scattering, rich tactile materials (cloth weave, polished wood, glass), vibrant whimsical lighting and lush detailed 3D sets.',
  'vaporwave': 'Retro 1980s synthwave vaporwave aesthetic, glowing neon grids, palm trees, Greco-Roman marble busts, sunset gradient skies in magenta and turquoise, CRT scanlines, surreal nostalgic dreamscapes.',
  'steampunk': 'Elaborate Victorian steampunk aesthetic, intricate brass clockwork gears, copper pipes venting steam, riveted iron architecture, leather and tweed garments, warm glowing Edison filaments and amber gas lamps, industrial neo-Victorian workshop.',
  'surrealist': 'Metaphysical surrealist painting inspired by Salvador Dali and René Magritte, impossible architectural perspectives, dreamlike spatial juxtapositions, crisp infinite horizons, symbolic motifs, uncanny atmospheric lighting.',
  'minimalist': 'Sophisticated modern architectural minimalism, clean geometry, intentional negative space framing, natural architectural materials (raw concrete, blonde oak, linen), soft indirect natural daylight, carefully curated contextual environment props.'
};

const NEGATIVE_CONSTRAINTS: Record<string, string> = {
  'noir-90s': 'clear faces, direct eye contact, identifiable features, recognizable people, bright cheerful colors, flat lighting, empty void, white background',
  'stickman': 'photorealistic human faces, realistic 3D human anatomy, photographic textures, complex 3D rendering, blurry chaotic artifacts, empty blank void',
  'qalb-noor': 'bold black cartoon outlines, sketchy marker, doodle lines, cartoon outlines, detailed eyes, detailed mouth, human facial features, modern cluttered objects, photorealistic faces',
  'general': 'blurry, low quality, deformed anatomy, bad proportions, watermark, text labels, logo, blank empty background, missing environment, flat lighting'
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
  style: string | undefined,
  previousPrompt?: string
): string {
  const isQalbNoor = style === 'qalb-noor';
  const isStickman = style === 'stickman';
  const continuityClause = previousPrompt ? " Continuing immediately from the preceding beat's exact position, posture, and setting:" : "";

  if (isQalbNoor) {
    return `Minimalist sacred geometry illustration, soft digital painting, smooth light gradients, thin gold linework.${continuityClause} An elegant faceless human silhouette in a flowing hooded thobe in reflective posture: ${text}. In the center of the chest, a radiant heart orb pulses with soft golden volumetric light rays into the surroundings. The background features a deep midnight blue (#0B1D3A) and warm sand (#E8DCC4) gradient wash adorned with faint 10% opacity Islamic 8-pointed star geometric patterns and soft spiritual archway outlines. Tiny gold crescent moon in bottom center, glowing heart light in chest, no doodle lines, no human facial features, 16:9 aspect ratio, meditative Islamic psychology style.`;
  }

  if (isStickman) {
    return `High-end 2D hand-drawn stickman animation keyframe, dynamic medium shot.${continuityClause} Clean solid black outlines with vibrant color-blocked accessories. Subject and action: ${text}. The action takes place in a detailed 2D illustrated animated background environment reflecting the scene setting, with clear floor lines, spatial depth, and contextual props rendered in matching 2D line art with clean color fills. Dynamic animation motion lines, expressive framing, 9:16 portrait format.`;
  }

  const baseStyle = STYLE_DEFINITIONS[style || ''] || style || 'Cinematic film still, 35mm photograph, dramatic lighting, atmospheric depth, 8k resolution';
  return `${baseStyle}. Cinematic shot.${continuityClause} Action: ${text}. Rich, fully developed environment and background with authentic spatial depth, contextual props, architectural details, atmospheric lighting with natural shadows, high contrast, production-ready cinematic composition, no text.`;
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
  
  // Format character descriptions for the prompt without white-background constraints
  const characterContext = characters && characters.length > 0 
    ? characters.map(c => `CHARACTER "${c.name}": ${c.appearance} (Consistently depict these character traits, colors, wardrobe, and features whenever this character appears in a scene).`).join('\n')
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
    const lastResult = results[results.length - 1];
    const previousContext = results.slice(-3).map(r => `[Beat at ${r.timestamp}s]: "${r.prompt}"`).join('\n\n');

    // Pacing between batches to respect 15 RPM limit (1 req / 4s)
    if (!isFirstBatch) {
      await sleep(1200);
    }

    try {
      const batchResults = await callWithRetry(async () => {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Full Narrative Content (Context Only): "${script.substring(0, 100000)}". 
          
          TASK: Create EXACTLY ${currentBatch.length} strictly synchronized, sequentially chained, production-ready image generation prompts for ONLY these specific timestamps: ${currentBatch.join('s, ')}s.
          Every prompt must be a self-contained, complete visual description (100-160 words) ready to be directly input into Midjourney, Flux, Stable Diffusion, or DALL-E to generate a production-ready image.

          CRITICAL SEQUENTIAL SYNCHRONIZATION RULE (HIGHEST PRIORITY):
          - ALL PROMPTS MUST FORM A SEAMLESS, CONTINUOUS VISUAL TIMELINE:
            * The 2nd prompt MUST pick up EXACTLY where the 1st prompt ends and start directly from that state.
            * The 3rd prompt MUST pick up EXACTLY where the 2nd prompt ends, and so on throughout the entire sequence.
          - PHYSICAL ACTION & MOMENTUM CONTINUITY:
            * If beat N depicts a subject beginning an action (e.g. reaching a hand toward a wooden drawer, standing up from a sofa, turning their head in surprise), beat N+1 MUST depict the exact immediate continuation of that physical movement (e.g. pulling the drawer open, now on their feet taking a step forward, locking eyes with the visitor).
            * Characters NEVER reset to generic default poses or switch sides of the room between adjacent beats.
          - 100% WARDROBE, APPEARANCE & PROP CONSISTENCY:
            * Retain identical clothing colors, fabrics, accessories, hairstyle, physical traits, and items held across all beats in the same scene. If a character holds a prop in beat N, they are still holding or actively interacting with that exact prop in beat N+1.
          - ENVIRONMENT & LIGHTING PERSISTENCE:
            * Keep the exact same room, wall textures, furniture placement, window positions, background props, and atmospheric lighting (source, direction, color temperature) across consecutive frames in the scene.
          - MOTIVATED TRANSITIONS:
            * If and only if the story explicitly moves to a completely new setting (e.g. cutting from an interior kitchen to an exterior rain-soaked street), specify: "Scene transition cut to [new environment]...", while preserving character wardrobe, carried items, and continuous narrative logic.
          
          ${characterContext ? `CHARACTER REFERENCE PROFILES (MANDATORY VISUAL CONSISTENCY):
${characterContext}

STRICT EXPLICIT CHARACTER NAME RULE: Refer to characters using their defined names (e.g., "${characters?.[0]?.name || 'CHARACTER'}"). Preserve their visual identity, clothing, and distinctive features accurately in every scene.` : ''}
          ${STYLE_DEFINITIONS[style || ''] ? `ARTISTIC STYLE (PERPETUAL): ${STYLE_DEFINITIONS[style!]}` : style ? `ARTISTIC STYLE: ${style}` : ''}
          
          ${!isFirstBatch && lastResult ? `MANDATORY BATCH-TO-BATCH SYNCHRONIZATION:
The preceding batch ended at [${lastResult.timestamp}s] with this exact visual prompt:
"${lastResult.prompt}"

THE VERY FIRST PROMPT OF THIS CURRENT BATCH (at ${currentBatch[0]}s) MUST PICK UP DIRECTLY FROM THIS EXACT VISUAL MOMENT AND SETTING, continuing the subject's ongoing action and maintaining the exact same room, lighting, wardrobe, and props!` : ''}

          MANDATORY PRODUCTION-READY PROMPT REQUIREMENTS:
          1. MANDATORY RELEVANT BACKGROUND & ENVIRONMENT:
             - Every single prompt MUST include a rich, detailed, contextual background setting directly derived from the narrative script (e.g., kitchen with cabinets and dirty dishes; dark rain-soaked street with flickering streetlamps; modern courtroom with wooden benches; cozy living room with couch and family photos; high-school hallway with lockers).
             - NEVER generate an empty white void, blank backdrop, or missing background. Describe room architecture, wall textures, flooring, furniture, windows, weather, and environmental background objects with spatial depth (foreground, midground, and background layers).
          2. PRIMARY SUBJECT & DYNAMIC ACTION:
             - Clearly describe the subject's exact pose, dynamic action, facial expression/emotion, interaction with objects, and clothing details.
          3. LIGHTING & ATMOSPHERE:
             - Specify the lighting source and mood (e.g., warm golden sunlight through window, moody dim lamp, dramatic rim lighting, cool fluorescent hum, neon reflections on wet surfaces), volumetric dust motes, rain, or mist.
          4. CAMERA & COMPOSITION:
             - Specify shot type (e.g., cinematic wide establishing shot, medium shot, dramatic close-up, first-person POV, over-the-shoulder), camera angle (eye-level, low angle, Dutch tilt), and depth of field.
          5. ARTISTIC MEDIUM & STYLE DETAILS:
             ${isQalbNoor ? `- Qalb Noor: Minimalist sacred geometry illustration, soft digital painting, smooth light gradients, thin gold linework, elegant faceless human silhouette in flowing hooded thobe, glowing heart light in chest with soft volumetric light rays, deep gradient background wash (Midnight Blue #0B1D3A or Warm Sand #E8DCC4) with faint 10% opacity Islamic 8-pointed star geometry, tiny gold crescent moon in bottom center, 16:9 aspect ratio.` : isStickman ? `- Stickman: High-end 2D hand-drawn stickman animation keyframe, dynamic medium shot or first-person POV. Hand-drawn clean solid-line 2D stick figures with circular heads and thin stick limbs. Vibrant solid color-blocked accessories (e.g. blue vest, red cap, green tie) and key props. FULL 2D CONTEXTUAL ANIMATED BACKGROUND: Include a detailed, hand-drawn 2D animated environment matching the scene (e.g. 2D illustrated kitchen with counter, refrigerator and dishes; 2D office cubicle with computer monitor; 2D street with storefronts) with floor perspective lines and room props. Dynamic animation wobble lines or motion accents, clean vector cel aesthetic, 9:16 portrait format.` : `- Cinematic: 35mm film photograph, realistic film grain, master color grading, authentic surfaces, high contrast, atmospheric depth, 8k resolution, no text, no watermark.`}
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
        const prevPrompt = results[results.length - 1]?.prompt;
        results.push({
          timestamp: ts,
          prompt: createFallbackPrompt(`Narrative beat at ${ts}s advancing action from previous moment`, style, prevPrompt)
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
  // Format character descriptions for the prompt without white-background constraints
  const characterContext = characters && characters.length > 0 
    ? characters.map(c => `CHARACTER "${c.name}": ${c.appearance} (Consistently depict these character traits, colors, wardrobe, and features whenever this character appears in a scene).`).join('\n')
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
    const lastResult = results[results.length - 1];
    const previousContext = results.slice(-3).map(r => `[Beat at ${r.timestamp}s]: "${r.prompt}"`).join('\n\n');

    // Format the current batch as a list of scenes to describe
    const scenesToDescribe = currentBatch.map((s, idx) => `Timestamp: ${s.timestampStr} (${s.seconds}s) [Beat #${i + idx + 1}]\nNarrative Action/Dialogue: "${s.text}"`).join('\n\n');

    // Pacing between batches to respect 15 RPM limit and prevent rate limit exhaustion
    if (!isFirstBatch) {
      await sleep(1200);
    }

    try {
      const batchResults = await callWithRetry(async () => {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Full Storyboard Conversion Request.
          
          TASK: Convert each of the following specific timestamped moments/actions into exactly ONE complete, production-ready, strictly synchronized text-to-image prompt (100-160 words). Each timestamp MUST have exactly one corresponding text-to-image prompt that brings that timestamp's narrative action to life.
          Every prompt must be self-contained and immediately ready to be pasted into Midjourney, Flux, Stable Diffusion, or DALL-E to generate a production-ready image.
          
          CRITICAL SEQUENTIAL SYNCHRONIZATION RULE (HIGHEST PRIORITY):
          - ALL PROMPTS MUST FORM A SEAMLESS, SYNCHRONIZED VISUAL TIMELINE:
            * The 2nd prompt MUST pick up EXACTLY where the 1st prompt ends and start directly from that state.
            * The 3rd prompt MUST pick up EXACTLY where the 2nd prompt ends, and so on throughout the entire sequence.
          - PHYSICAL ACTION & MOMENTUM CONTINUITY:
            * Trace the ongoing physical movement and momentum from beat to beat. If Beat 1 describes a subject walking toward a desk, Beat 2 must show them arriving at the desk and placing their hands or objects on it in the same space.
            * Never reset subjects to disconnected static poses or flip sides of the room between consecutive timestamps.
          - 100% UNBROKEN CHARACTER & WARDROBE CONSISTENCY:
            * Characters must maintain identical facial features, body proportions, clothing items, fabrics, colors, and carried props across every scene beat.
          - PERSISTENT SETTING & LIGHTING:
            * The environment (walls, furniture layout, props, window positions, weather, and light direction) must remain completely stable and physically consistent from beat to beat.
          - MOTIVATED CUTS ONLY:
            * When the script introduces an explicit location or time jump, denote: "Scene transition cut to [new location]...", carrying over all persistent character clothing and props.

          TIMESTAMPS TO CONVERT:
          ${scenesToDescribe}
          
          ${characterContext ? `CHARACTER REFERENCE PROFILES (VISUAL CONTINUITY):
${characterContext}

STRICT CHARACTER NAME RULE: Refer to characters using their defined names (e.g., "${characters?.[0]?.name || 'CHARACTER'}"). Preserve their visual identity, clothing, and distinctive features accurately in every scene.` : ''}
          ${STYLE_DEFINITIONS[style || ''] ? `MASTER ARTISTIC STYLE: ${STYLE_DEFINITIONS[style!]}` : style ? `MASTER ARTISTIC STYLE: ${style}` : ''}
          
          ${!isFirstBatch && lastResult ? `MANDATORY BATCH-TO-BATCH SYNCHRONIZATION:
The previous batch ended at [${lastResult.timestamp}s] with this exact prompt:
"${lastResult.prompt}"

THE VERY FIRST PROMPT OF THIS NEW BATCH (at ${currentBatch[0].seconds}s) MUST PICK UP DIRECTLY FROM THIS EXACT MOMENT, ACTION, AND SETTING, continuing smoothly without visual disconnect!` : ''}

          MANDATORY PRODUCTION-READY PROMPT REQUIREMENTS:
          1. MANDATORY RELEVANT BACKGROUND & ENVIRONMENT:
             - Every single prompt MUST include a rich, detailed, contextual background setting directly derived from the narrative script (e.g., kitchen with cabinets and dirty dishes; dark rain-soaked street with flickering streetlamps; modern courtroom with wooden benches; cozy living room with couch and family photos; high-school hallway with lockers).
             - NEVER generate an empty white void, blank backdrop, or missing background. Describe room architecture, wall textures, flooring, furniture, windows, weather, and environmental background objects with spatial depth (foreground, midground, and background layers).
          2. PRIMARY SUBJECT & DYNAMIC ACTION:
             - Clearly describe the subject's exact pose, dynamic action, facial expression/emotion, interaction with objects, and clothing details.
          3. LIGHTING & ATMOSPHERE:
             - Specify the lighting source and mood (e.g., warm golden sunlight through window, moody dim lamp, dramatic rim lighting, cool fluorescent hum, neon reflections on wet surfaces), volumetric dust motes, rain, or mist.
          4. CAMERA & COMPOSITION:
             - Specify shot type (e.g., cinematic wide establishing shot, medium shot, dramatic close-up, first-person POV, over-the-shoulder), camera angle (eye-level, low angle, Dutch tilt), and depth of field.
          5. ARTISTIC MEDIUM & STYLE DETAILS:
             ${isQalbNoor ? `- Qalb Noor: Minimalist sacred geometry illustration, soft digital painting, smooth light gradients, thin gold linework, elegant faceless human silhouette in flowing hooded thobe, glowing heart light in chest with soft volumetric light rays, deep gradient background wash (Midnight Blue #0B1D3A or Warm Sand #E8DCC4) with faint 10% opacity Islamic 8-pointed star geometry, tiny gold crescent moon in bottom center, 16:9 aspect ratio.` : isStickman ? `- Stickman: High-end 2D hand-drawn stickman animation keyframe, dynamic medium shot or first-person POV. Hand-drawn clean solid-line 2D stick figures with circular heads and thin stick limbs. Vibrant solid color-blocked accessories (e.g. blue vest, red cap, green tie) and key props. FULL 2D CONTEXTUAL ANIMATED BACKGROUND: Include a detailed, hand-drawn 2D animated environment matching the scene (e.g. 2D illustrated kitchen with counter, refrigerator and dishes; 2D office cubicle with computer monitor; 2D street with storefronts) with floor perspective lines and room props. Dynamic animation wobble lines or motion accents, clean vector cel aesthetic, 9:16 portrait format.` : `- Cinematic: 35mm film photograph, realistic film grain, master color grading, authentic surfaces, high contrast, atmospheric depth, 8k resolution, no text, no watermark.`}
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
      console.warn(`Timestamp batch starting at index ${i} failed after retries. Generating high-quality fallback prompts.`, error);
      for (const scene of currentBatch) {
        const prevPrompt = results[results.length - 1]?.prompt;
        results.push({
          timestamp: scene.seconds,
          prompt: createFallbackPrompt(scene.text, style, prevPrompt)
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
      - FOCUS PURELY ON CHARACTER TRAITS & WARDROBE: Describe only the character's clothing, physical build, colors, distinctive accessories, hair/silhouette traits, and style.
      - DO NOT specify white voids or empty studio backgrounds in their profile. Characters will be situated inside rich narrative scene environments.
      - EXACT AND CONCISE NAMING: Assign an exact, unique name to each character, and use it consistently.
      - ${isQalbNoor ? `QALB NOOR SPECIFICATION: Each profile is an elegant faceless human silhouette in a flowing hooded thobe, rendered in soft light gradients with thin gold linework. Absolute facelessness (no eyes, no mouth). Emotion is shown only by posture and the central glowing radiant heart orb in the chest.` : isStickman ? `STICKMAN SPECIFICATION: Since this is drawn in a high-end 2D stickman animation style, describe them as expressive 2D stick figures. Give each character a distinct, vibrant, solid-colored outline, solid color-coded head circle, or highly visible solid-colored accessory (e.g., "A hand-drawn black-line stick mom with ponytail, blue vest, thin arms and small hands with a ring dot" or "A hand-drawn black stick figure with a solid bright red head-circle and a bold yellow tie") to differentiate them clearly. Do NOT describe complex photorealistic human faces or real photorealistic clothes.` : `PHYSICALITY & WARDROBE: Specify age, features, and precise clothing fabrics and colors. Describe facial features like "weathered skin," "heavy brow," or "a sharp, calculating gaze."`}

      TASK 2: ${isQalbNoor ? 'SACRED GEOMETRY VISUAL BLUEPRINT' : isStickman ? '2D ANIMATED ENVIRONMENT & VISUAL BLUEPRINT' : 'ATMOSPHERIC CINEMATOGRAPHY BLUEPRINT'}
      Create a technical layout specification tailored to the narrative's soul. Include:
      - ${isQalbNoor ? `SACRED GEOMETRY SPECS: Specify palette (Midnight Blue #0B1D3A, Sacred Gold #C9A86B, Sage Green #6A8F7B, Warm Sand #E8DCC4), volumetric light ray behavior, faint 8-pointed Islamic geometric star patterns at 10% opacity, and placement of the tiny gold crescent in the bottom center.` : isStickman ? `2D ANIMATED ENVIRONMENT SPECS: Specify the visual layout of 2D illustrated background environments (e.g. rooms with floor perspective lines, walls, counters, windows, furniture), vibrant color fills, ink line thickness, and dynamic animation motion lines (shock halos, wobble vibration lines, speed lines).` : `TECHNICAL LIGHTING & CAMERA SPECS: Specify lens type, lighting angles/chiaroscuro, atmospheric effects like mist/smoke, and realistic textures (metal, wood, rust, rain) that inhabit the scene environment.`}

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
