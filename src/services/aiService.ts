import { GoogleGenAI, Modality, Type } from "@google/genai";
import { PackagingInputs, PackagingResult, CharacterReference, V7ThumbnailCopySet, JusticeStampResult, JusticeStampVariation, StoryWallResult, StoryWallVariation, StoryWallLine } from "../types";
import { CHANNEL_PRESETS, DEFAULT_PACKAGING_INPUTS } from "./packagingPresets";
import { parseScriptUnits } from "../lib/utils";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export const GEMINI_MODEL = "gemini-2.5-flash";
export const BACKUP_MODELS = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-3.8-flash"];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Robust generateContent caller with automatic model fallback for 503 / 429 capacity spikes.
 */
export async function generateContentWithFallback(
  params: Parameters<typeof ai.models.generateContent>[0]
) {
  const modelsToTry = [
    params.model || GEMINI_MODEL,
    ...BACKUP_MODELS
  ];
  const uniqueModels = Array.from(new Set(modelsToTry));
  let lastError: any;

  for (let i = 0; i < uniqueModels.length; i++) {
    const candidate = uniqueModels[i];
    try {
      return await ai.models.generateContent({
        ...params,
        model: candidate
      });
    } catch (err: any) {
      lastError = err;
      const errMsg = err?.message || String(err);
      const isCapacityError = 
        errMsg.includes("503") || 
        errMsg.includes("high demand") || 
        errMsg.includes("UNAVAILABLE") || 
        errMsg.includes("429") || 
        errMsg.includes("RESOURCE_EXHAUSTED");

      console.warn(`[Vengeance Studio AI] Model ${candidate} failed (capacity=${isCapacityError}):`, errMsg);
      if (!isCapacityError && i === uniqueModels.length - 1) {
        throw err;
      }
    }
  }
  throw lastError;
}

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

export const STYLE_DEFINITIONS: Record<string, string> = {
  'mexican-western-1930s': 'Cinematic photorealism, Mexican telenovela western 1930s, ultra realistic, 8k, 85mm lens, shallow depth of field, natural skin texture with freckles, sweat, dust on clothes, no cartoon, no illustration, no filter. LIGHTING: Golden hour, warm sunset light from side, soft shadows, dusty air visible, volumetric light. COLOR PALETTE: Earthy only - dusty beige, ochre brown, adobe brown, faded terracotta, dry sand, pale blue sky. No bright colors. Slightly desaturated, sepia warm grade. ENVIRONMENT: Old Mexican rancho, adobe houses with cracked walls, wooden fence, dirt road, cactus, dry desert mountains in background. CAMERA: Eye level, medium close up, focus on eyes, protagonist in sharp focus, background slightly blurred. CHARACTER BASE - USE SAME FOR ALL VIDEOS: Same young Mexican mestiza woman, 24 years old, long dark braid, light brown skin with freckles, sad but defiant eyes, simple dusty beige peasant dress with small blue embroidery, no makeup, no jewelry. NEGATIVE: No modern clothes, no smartphones, no city, no smiling in humiliation scene, no text, no words, no logo, no blurry, no plastic skin. AR: 16:9, 1280x720, high detail',
  'faceless-silhouette': 'in small mexican middle class house interior, faceless, no face visible, back view or hands only, photorealistic, cinematic lighting, natural light, shallow depth of field, 16:9, moody, Canon EOS R5, highly detailed',
  'finance-sketchnote': 'Finance sketchnote storyboard scene, perfectly straight-on front-facing flat perpendicular camera view directly facing the notebook page, eye-level flat perspective, zero camera tilt. SAME recurring gender-neutral stick figure mascot: simple stick figure with backwards baseball cap and hoodie, proper straight-on front-facing pose looking directly forward at the camera with both dot eyes looking straight ahead, stick legs, black 0.5mm fineliner pen wobbly hand-drawn lines. Off-white lined notebook paper with light blue lines, spiral binding on side, paper grain texture. 100% identical uniform flat neutral bright studio lighting across the entire page, completely even diffuse illumination, zero directional shadows. SCENE ACTION: [YOUR ACTION e.g. holding empty wallet with moths flying out / sitting at desk writing budget with calculator / hugging big piggy bank], mint green highlighter #A8E5A0 ONLY accent color for all highlights and emphasis, handwritten bold text "[YOUR TEXT e.g. BROKE BEFORE MONTH END?!]" with green highlighter behind, small doodle icons coins, wallet, calendar around, consistent neutral character identical in every scene, cute educational, 4k',
  'telenovela-drama': 'emotional drama illustration, telenovela style, semi-realistic digital painting, soft cinematic lighting, warm interior lamp + blue evening window light, expressive faces, modern home interior, detailed brush texture, watercolor and oil blend, dramatic mood, 16:9 --no photorealistic, no 3d render, no real photo',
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

export const NEGATIVE_CONSTRAINTS: Record<string, string> = {
  'mexican-western-1930s': 'No modern clothes, no smartphones, no city, no smiling in humiliation scene, no text, no words, no logo, no blurry, no plastic skin, no cartoon, no illustration, no filter',
  'faceless-silhouette': 'no face, no frontal face, no clear eyes, no sexy, no lingerie, no explicit content, no US mansion, no modern luxury, no watermark, no text, no distorted hands, no extra fingers',
  'finance-sketchnote': 'no angled shot, no tilted camera, no perspective tilt, no dynamic Dutch angle, no side profile, no turned head, no turned away, no girl, no female features, no bun, no photorealistic, no changing lighting, no directional sunlight, no moody lighting, no dramatic shadows, no uneven light, no dark corners, no other colors except black and mint green #A8E5A0',
  'telenovela-drama': 'photorealistic, 3d render, real photo, flat lighting, plastic skin, deformed faces, blurry, watermark, bad anatomy',
  'noir-90s': 'clear faces, direct eye contact, identifiable features, recognizable people, bright cheerful colors, flat lighting, empty void, white background',
  'stickman': 'photorealistic human faces, realistic 3D human anatomy, photographic textures, complex 3D rendering, blurry chaotic artifacts, empty blank void',
  'qalb-noor': 'bold black cartoon outlines, sketchy marker, doodle lines, cartoon outlines, detailed eyes, detailed mouth, human facial features, modern cluttered objects, photorealistic faces',
  'general': 'blurry, low quality, deformed anatomy, bad proportions, watermark, text labels, logo, blank empty background, missing environment, flat lighting'
};

export const STYLE_METADATA: Record<string, {
  name: string;
  formula: string;
  negative: string;
  settings?: string;
  slots?: { name: string; pct: string; desc: string }[];
  thumbnailFormula?: string;
}> = {
  'finance-sketchnote': {
    name: 'Finance Sketchnote',
    formula: 'Finance sketchnote storyboard scene, perfectly straight-on front-facing flat perpendicular camera view directly facing the notebook page, eye-level flat perspective, zero camera tilt. SAME recurring gender-neutral stick figure mascot: simple stick figure with backwards baseball cap and hoodie, proper straight-on front-facing pose looking directly forward at the camera with both dot eyes looking straight ahead, stick legs, black 0.5mm fineliner pen wobbly hand-drawn lines, off-white lined notebook paper with light blue lines, spiral binding on side, paper grain texture. 100% identical uniform flat neutral bright studio lighting across the entire page, completely even diffuse illumination, zero directional shadows. SCENE ACTION: [YOUR ACTION e.g. holding empty wallet with moths flying out / sitting at desk writing budget with calculator / hugging big piggy bank], mint green highlighter #A8E5A0 ONLY accent color for all highlights and emphasis, handwritten bold text "[YOUR TEXT e.g. BROKE BEFORE MONTH END?!]" with green highlighter behind, small doodle icons coins, wallet, calendar around, consistent neutral character identical in every scene, cute educational, 4k',
    negative: 'no angled shot, no tilted camera, no perspective tilt, no dynamic Dutch angle, no side profile, no turned head, no turned away, no girl, no female features, no bun, no photorealistic, no changing lighting, no directional sunlight, no moody lighting, no dramatic shadows, no uneven light, no dark corners, no other colors except black and mint green #A8E5A0',
    settings: 'Straight-on flat front camera, 100% uniform studio lighting, proper front-facing mascot, 16:9 or 9:16, 4k, Fineliner pen on lined notebook paper, Mint green #A8E5A0 accent only',
    thumbnailFormula: 'Finance sketchnote storyboard scene, SAME recurring gender-neutral stick figure mascot: simple stick figure with backwards baseball cap and hoodie, dot eyes, stick legs, black 0.5mm fineliner pen wobbly hand-drawn lines, off-white lined notebook paper with light blue lines, spiral binding on side, paper grain texture, SCENE ACTION: [DRAMATIC FINANCIAL ACTION], mint green highlighter #A8E5A0 ONLY accent color for all highlights and emphasis, handwritten bold text "[THUMBNAIL HEADLINE]" with green highlighter behind, small doodle icons coins, wallet, calendar around, cute educational, 4k --ar 16:9'
  },
  'mexican-western-1930s': {
    name: 'Mexican Telenovela Western 1930s',
    formula: 'Cinematic photorealism, Mexican telenovela western 1930s, ultra realistic, 8k, 85mm lens, shallow depth of field, natural skin texture with freckles, sweat, dust on clothes, no cartoon, no illustration, no filter. LIGHTING: Golden hour, warm sunset light from side, soft shadows, dusty air visible, volumetric light. COLOR PALETTE: Earthy only - dusty beige, ochre brown, adobe brown, faded terracotta, dry sand, pale blue sky. No bright colors. Slightly desaturated, sepia warm grade. ENVIRONMENT: Old Mexican rancho, adobe houses with cracked walls, wooden fence, dirt road, cactus, dry desert mountains in background. CAMERA: Eye level, medium close up, focus on eyes, protagonist in sharp focus, background slightly blurred. CHARACTER BASE - USE SAME FOR ALL VIDEOS: Same young Mexican mestiza woman, 24 years old, long dark braid, light brown skin with freckles, sad but defiant eyes, simple dusty beige peasant dress with small blue embroidery, no makeup, no jewelry. NEGATIVE: No modern clothes, no smartphones, no city, no smiling in humiliation scene, no text, no words, no logo, no blurry, no plastic skin. AR: 16:9, 1280x720, high detail',
    negative: 'No modern clothes, no smartphones, no city, no smiling in humiliation scene, no text, no words, no logo, no blurry, no plastic skin, no cartoon, no illustration, no filter',
    settings: '8k, 85mm lens, shallow depth of field, golden hour sunset, 16:9',
    thumbnailFormula: '[MASTER STYLE] + SCENE: [PROTAGONIST ACTION + EMOTION], holding [PROP], facing [ANTAGONISTS NUMBER + CLOTHES + ACTION], [LOCATION DETAIL], [TIME OF DAY] golden hour cinematic lighting, dramatic emotional confrontation, tears, pointing fingers, laughing rich people behind, protagonist in foreground larger and sharp focus, ultra detailed skin, 8k --ar 16:9 --style raw --no text, no words, no cartoon'
  },
  'faceless-silhouette': {
    name: 'Faceless Silhouette',
    formula: '[SCENE] in small mexican middle class house interior, faceless, no face visible, back view or hands only, photorealistic, cinematic lighting, natural light, shallow depth of field, 16:9, moody, Canon EOS R5, highly detailed',
    negative: 'no face, no frontal face, no clear eyes, no sexy, no lingerie, no explicit content, no US mansion, no modern luxury, no watermark, no text, no distorted hands, no extra fingers',
    settings: 'Aspect 16:9, PhotoReal ON, Alchemy ON, Guidance 7-8',
    slots: [
      { name: 'Slot A - Semi-Silhouette', pct: '50%', desc: 'woman sitting on edge of bed holding glowing phone, morning light from window, back view' },
      { name: 'Slot B - Full Silhouette', pct: '20%', desc: 'silhouette black shape of woman standing in front of large window at night, city lights bokeh outside, sad posture (hook & peak moments)' },
      { name: 'Slot C - Object / Hands', pct: '30%', desc: 'close up of hands holding smartphone on wooden table, hotel receipt next to it, Talavera pottery in background (proof & discovery)' }
    ]
  }
};

export const VOICES = []; // Keep empty or remove if not used elsewhere, but many components might rely on export

export function cleanJson(text?: string | null): string {
  if (!text || typeof text !== 'string') return '';
  return text.replace(/```json\n?|```/g, '').trim();
}

/**
 * Safely extracts textual content from a Google Gen AI response object across all sdk versions.
 */
export function getResponseText(response: any): string {
  if (!response) return '';
  if (typeof response.text === 'string' && response.text.trim()) {
    return response.text.trim();
  }
  if (response.candidates && Array.isArray(response.candidates) && response.candidates.length > 0) {
    for (const candidate of response.candidates) {
      if (candidate.content && Array.isArray(candidate.content.parts)) {
        const textParts = candidate.content.parts
          .map((p: any) => (p && typeof p.text === 'string' && !p.thought) ? p.text : '')
          .filter(Boolean)
          .join('');
        if (textParts.trim()) return textParts.trim();

        const allText = candidate.content.parts
          .map((p: any) => (p && typeof p.text === 'string') ? p.text : '')
          .filter(Boolean)
          .join('');
        if (allText.trim()) return allText.trim();
      }
    }
  }
  return '';
}

/**
 * Robustly parses a potentially truncated JSON array of objects.
 * Essential for very long narrations where the model might hit output limits.
 */
function safeParseJsonArray(text?: string | null): any[] {
  if (!text || typeof text !== 'string') return [];
  const cleaned = cleanJson(text);
  if (!cleaned) return [];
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

export function extractDressColorFromText(text: string): string {
  if (!text) return '';
  const colorMatches = text.match(/\b(navy blue|crimson red|emerald green|royal blue|sky blue|forest green|charcoal black|jet black|pure white|crisp white|olive green|mustard yellow|burgundy|scarlet|lavender|beige|khaki|cream|gold|silver|grey|gray|black|white|red|blue|green|yellow|brown|purple|pink|orange)\b/gi);
  if (colorMatches && colorMatches.length > 0) {
    const uniqueColors = Array.from(new Set(colorMatches.map(c => c.toLowerCase())));
    return uniqueColors.slice(0, 2).map(c => c.charAt(0).toUpperCase() + c.slice(1)).join(' & ');
  }
  return '';
}

function createFallbackPrompt(
  text: string,
  style: string | undefined,
  previousPrompt?: string,
  characterName?: string,
  environmentDesc?: string,
  beatIndex: number = 0,
  targetLanguage?: string,
  dressColor?: string,
  outfit?: string
): string {
  const isSpanish = targetLanguage?.toLowerCase().includes('span') || targetLanguage?.toLowerCase().includes('españ');
  const isMexicanWestern = style === 'mexican-western-1930s';
  const isFacelessSilhouette = style === 'faceless-silhouette';
  const isFinanceSketchnote = style === 'finance-sketchnote';
  const isQalbNoor = style === 'qalb-noor';
  const isStickman = style === 'stickman';
  const isTelenovela = style === 'telenovela-drama';

  const continuityClause = previousPrompt 
    ? (isSpanish 
        ? " Continuando inmediatamente desde la posición, postura y entorno exactos del cuadro anterior:" 
        : " Continuing immediately from the preceding beat's exact position, posture, and setting:")
    : "";
  
  const dressClause = (dressColor || outfit)
    ? (isSpanish
        ? ` vistiendo atuendo bloqueado: ${outfit || ''} ${dressColor ? `en tono de color ${dressColor}` : ''}`
        : ` wearing locked wardrobe: ${outfit || ''} ${dressColor ? `in ${dressColor} color` : ''}`)
    : '';

  const charClause = characterName 
    ? (isSpanish 
        ? ` Personaje ${characterName.toUpperCase()} en escena${dressClause}.` 
        : ` Character ${characterName.toUpperCase()} in frame${dressClause}.`)
    : '';
  const envClause = environmentDesc 
    ? (isSpanish 
        ? ` [ESCENARIO: ${environmentDesc}]` 
        : ` [SETTING: ${environmentDesc}]`)
    : '';

  const cameraPerspectivesEn = [
    'Cinematic dynamic medium shot, eye-level angle',
    'Intimate close-up perspective capturing raw emotional response and physical action',
    'Atmospheric wide establishing framing showing the subject within expansive background depth',
    'First-person dynamic POV angle capturing direct hands-on action and immediate focal element',
    'Dramatic low-angle tracking shot with dynamic perspective and depth'
  ];
  const cameraPerspectivesEs = [
    'Plano medio cinematográfico dinámico, ángulo a la altura de los ojos',
    'Primer plano íntimo que captura la respuesta emocional genuina y la acción física',
    'Plano general atmosférico que sitúa al sujeto en un entorno con profundidad',
    'Ángulo POV dinámico en primera persona que captura la acción manual y el objeto focal',
    'Plano contrapicado dramático con perspectiva dinámica y profundidad visual'
  ];
  const cameraPerspectives = isSpanish ? cameraPerspectivesEs : cameraPerspectivesEn;
  const shotFraming = cameraPerspectives[beatIndex % cameraPerspectives.length];

  if (isMexicanWestern) {
    const cleanSnippet = (text || '').replace(/[#*"\n\r]+/g, ' ').trim().slice(0, 120);
    const sceneAction = `${shotFraming}.${continuityClause}${envClause} ${charClause ? charClause + ' ' : ''}Action: ${cleanSnippet}`;
    return `Cinematic photorealism, Mexican telenovela western 1930s, ultra realistic, 8k, 85mm lens, shallow depth of field, natural skin texture with freckles, sweat, dust on clothes, no cartoon, no illustration, no filter. LIGHTING: Golden hour, warm sunset light from side, soft shadows, dusty air visible, volumetric light. COLOR PALETTE: Earthy only - dusty beige, ochre brown, adobe brown, faded terracotta, dry sand, pale blue sky. No bright colors. Slightly desaturated, sepia warm grade. ENVIRONMENT: Old Mexican rancho, adobe houses with cracked walls, wooden fence, dirt road, cactus, dry desert mountains in background. CAMERA: Eye level, medium close up, focus on eyes, protagonist in sharp focus, background slightly blurred. CHARACTER BASE - USE SAME FOR ALL VIDEOS: Same young Mexican mestiza woman, 24 years old, long dark braid, light brown skin with freckles, sad but defiant eyes, simple dusty beige peasant dress with small blue embroidery, no makeup, no jewelry. SCENE: ${sceneAction.trim()}. NEGATIVE: No modern clothes, no smartphones, no city, no smiling in humiliation scene, no text, no words, no logo, no blurry, no plastic skin. AR: 16:9, 1280x720, high detail`;
  }

  if (isFacelessSilhouette) {
    // 3 REUSABLE SLOTS:
    // Slot B - FULL SILHOUETTE (20% for hook & peak moments): beatIndex % 5 === 0
    // Slot C - OBJECT / HANDS (30% for proof & revelations): beatIndex % 5 === 2 || beatIndex % 5 === 4
    // Slot A - SEMI-SILHOUETTE (50% of video): beatIndex % 5 === 1 || beatIndex % 5 === 3
    const slotMod = beatIndex % 5;
    const charLabel = characterName ? characterName.toUpperCase() : (isSpanish ? 'mujer' : 'woman');
    const cleanSnippet = (text || '').replace(/[#*"\n\r]+/g, ' ').trim().slice(0, 100);
    
    let scene = '';
    if (slotMod === 0) {
      // Slot B: Full Silhouette (20% for hook & emotional climax)
      scene = cleanSnippet 
        ? (isSpanish 
            ? `silueta negra de ${charLabel} de pie frente a una gran ventana en la noche, luces de la ciudad desenfocadas afuera, postura triste, momento: ${cleanSnippet}` 
            : `silhouette black shape of ${charLabel} standing in front of large window at night, city lights bokeh outside, sad posture, moment: ${cleanSnippet}`)
        : (isSpanish
            ? `silueta negra de ${charLabel} de pie frente a una gran ventana en la noche, luces de la ciudad desenfocadas afuera, postura triste`
            : `silhouette black shape of ${charLabel} standing in front of large window at night, city lights bokeh outside, sad posture`);
    } else if (slotMod === 2 || slotMod === 4) {
      // Slot C: Object / Hands (30% for proof & evidence)
      scene = cleanSnippet
        ? (isSpanish
            ? `primer plano de manos sosteniendo smartphone sobre mesa de madera, prueba decisiva (${cleanSnippet}) al lado, cerámica de Talavera al fondo`
            : `close up of hands holding smartphone on wooden table, hotel receipt or evidence (${cleanSnippet}) next to it, Talavera pottery in background`)
        : (isSpanish
            ? `primer plano de manos sosteniendo smartphone sobre mesa de madera, recibo de hotel al lado, cerámica de Talavera al fondo`
            : `close up of hands holding smartphone on wooden table, hotel receipt next to it, Talavera pottery in background`);
    } else {
      // Slot A: Semi-Silhouette (50% of video)
      scene = cleanSnippet
        ? (isSpanish
            ? `${charLabel} sentada al borde de la cama sosteniendo teléfono brillante, luz de la mañana por la ventana, vista trasera, momento: ${cleanSnippet}`
            : `${charLabel} sitting on edge of bed holding glowing phone, morning light from window, back view, moment: ${cleanSnippet}`)
        : (isSpanish
            ? `${charLabel} sentada al borde de la cama sosteniendo teléfono brillante, luz de la mañana por la ventana, vista trasera`
            : `${charLabel} sitting on edge of bed holding glowing phone, morning light from window, back view`);
    }

    return `${scene} in small mexican middle class house interior, faceless, no face visible, back view or hands only, photorealistic, cinematic lighting, natural light, shallow depth of field, 16:9, moody, Canon EOS R5, highly detailed`;
  }

  if (isTelenovela) {
    const scenePrefix = `${shotFraming}.${continuityClause}${envClause} ${charClause ? charClause + ' ' : ''}Narrative moment: ${text}`;
    return `${scenePrefix.trim()}, emotional drama illustration, telenovela style, semi-realistic digital painting, soft cinematic lighting, warm interior lamp + blue evening window light, expressive faces, modern home interior, detailed brush texture, watercolor and oil blend, dramatic mood, 16:9 --no photorealistic, no 3d render, no real photo`;
  }

  if (isQalbNoor) {
    if (isSpanish) {
      return `Ilustración de geometría sagrada minimalista, pintura digital suave, degradados de luz cálida, líneas doradas finas, ${shotFraming}.${continuityClause}${envClause} Silueta humana elegante y sin rostro con túnica con capucha en postura reflexiva: ${text}.${charClause} En el centro del pecho, un orbe de corazón radiante pulsa con suaves rayos de luz volumétrica dorada. Fondo en azul medianoche (#0B1D3A) y arena cálida (#E8DCC4) con tenues patrones geométricos islámicos de estrellas de 8 puntas al 10% de opacidad. Pequeña luna creciente dorada en el centro inferior, sin rasgos faciales, relación de aspecto 16:9, estilo meditativo espiritual.`;
    }
    return `Minimalist sacred geometry illustration, soft digital painting, smooth light gradients, thin gold linework, ${shotFraming}.${continuityClause}${envClause} An elegant faceless human silhouette in a flowing hooded thobe in reflective posture: ${text}.${charClause} In the center of the chest, a radiant heart orb pulses with soft golden volumetric light rays into the surroundings. The background features a deep midnight blue (#0B1D3A) and warm sand (#E8DCC4) gradient wash adorned with faint 10% opacity Islamic 8-pointed star geometric patterns and soft spiritual archway outlines. Tiny gold crescent moon in bottom center, glowing heart light in chest, no doodle lines, no human facial features, 16:9 aspect ratio, meditative Islamic psychology style.`;
  }

  if (isFinanceSketchnote) {
    const cleanSnippet = (text || '').replace(/[#*"\n\r]+/g, ' ').trim();
    const words = cleanSnippet.split(/\s+/).filter(Boolean);
    const shortText = words.slice(0, 5).join(' ').toUpperCase();
    const boldText = shortText ? `${shortText}?!` : 'FINANCIAL GOALS?!';
    const actionSnippet = cleanSnippet || 'sitting at desk writing budget with calculator';
    return `Finance sketchnote storyboard scene, perfectly straight-on front-facing flat perpendicular camera view directly facing the notebook page, eye-level flat perspective, zero camera tilt. SAME recurring gender-neutral stick figure mascot: simple stick figure with backwards baseball cap and hoodie, proper straight-on front-facing pose looking directly forward at the camera with both dot eyes looking straight ahead, stick legs, black 0.5mm fineliner pen wobbly hand-drawn lines, off-white lined notebook paper with light blue lines, spiral binding on side, paper grain texture. 100% identical uniform flat neutral bright studio lighting across the entire page, completely even diffuse illumination, zero directional shadows. SCENE ACTION: ${actionSnippet}, mint green highlighter #A8E5A0 ONLY accent color for all highlights and emphasis, handwritten bold text "[${boldText}]" with green highlighter behind, small doodle icons coins, wallet, calendar around, consistent neutral character identical in every scene, cute educational, 4k`;
  }

  if (isStickman) {
    if (isSpanish) {
      return `Fotograma de animación de figuras de palo 2D dibujado a mano de alta calidad, ${shotFraming}.${continuityClause}${envClause} Trazos negros limpios con accesorios de colores llamativos. Acción narrativa según la línea del guion: ${text}.${charClause} La acción transcurre en un entorno de fondo animado ilustrado en 2D detallado que refleja la escena, con perspectiva y accesorios. Líneas de movimiento dinámicas, formato vertical 9:16.`;
    }
    return `High-end 2D hand-drawn stickman animation keyframe, ${shotFraming}.${continuityClause}${envClause} Clean solid black outlines with vibrant color-blocked accessories. Narrative action according to script line: ${text}.${charClause} The action takes place in a detailed 2D illustrated animated background environment reflecting the scene setting, with clear floor lines, spatial depth, and contextual props rendered in matching 2D line art with clean color fills. Dynamic animation motion lines, expressive framing, 9:16 portrait format.`;
  }

  const baseStyleEn = STYLE_DEFINITIONS[style || ''] || style || 'Cinematic film still, 35mm photograph, dramatic lighting, atmospheric depth, 8k resolution';
  const baseStyleEs = 'Fotografía cinematográfica en película de 35mm, iluminación dramática, profundidad atmosférica, resolución 8k';
  const baseStyle = isSpanish ? baseStyleEs : baseStyleEn;
  
  if (isSpanish) {
    return `${baseStyle}, ${shotFraming}.${continuityClause}${envClause} Acción narrativa según la línea del guion: ${text}.${charClause} Entorno y fondo ricamente desarrollados con profundidad espacial auténtica, accesorios contextuales, detalles arquitectónicos, iluminación atmosférica con sombras naturales, alto contraste, composición cinematográfica profesional, sin texto ni marcas de agua.`;
  }
  return `${baseStyle}, ${shotFraming}.${continuityClause}${envClause} Narrative action according to script line: ${text}.${charClause} Rich, fully developed environment and background with authentic spatial depth, contextual props, architectural details, atmospheric lighting with natural shadows, high contrast, production-ready cinematic composition, no text.`;
}

/**
 * Validates that no prompt in the batch is a duplicate of any previous prompt,
 * and reinforces unique camera composition and script line details if duplicates are detected.
 */
export type GeneratedBatchItem = { index?: number; timestamp: number; prompt: string };

function deduplicateAndEnforceFidelity(
  batch: GeneratedBatchItem[],
  existingResults: GeneratedBatchItem[],
  beatDetails: { timestamp: number; scriptLine: string; beatNumber: number }[]
): GeneratedBatchItem[] {
  const seenPrompts = new Set<string>();
  for (const item of existingResults) {
    seenPrompts.add(item.prompt.trim().toLowerCase());
  }

  const cameraVariations = [
    'Fresh medium shot from dynamic 45-degree angle',
    'Intimate close-up focusing intensely on hands, focal props, and facial expression',
    'Wide angle composition emphasizing environmental setting and architectural depth',
    'Over-the-shoulder POV perspective capturing direct interaction with props',
    'Dramatic low-angle framing with bold perspective lines'
  ];

  return batch.map((item, idx) => {
    const detail = beatDetails[idx] || { timestamp: item.timestamp, scriptLine: '', beatNumber: existingResults.length + idx + 1 };
    let currentPrompt = item.prompt.trim();
    const normalized = currentPrompt.toLowerCase();

    // Check if this prompt is an exact duplicate or empty
    if (seenPrompts.has(normalized) || currentPrompt.length < 30) {
      const variation = cameraVariations[(detail.beatNumber - 1) % cameraVariations.length];
      const scriptLineRef = detail.scriptLine ? ` Distinct visual action illustrating script line: "${detail.scriptLine}".` : '';
      currentPrompt = `${currentPrompt} [Beat #${detail.beatNumber} Variation - ${variation}]:${scriptLineRef}`;
    }

    seenPrompts.add(currentPrompt.toLowerCase());
    return {
      index: item.index,
      timestamp: item.timestamp,
      prompt: currentPrompt
    };
  });
}

export async function detectLanguage(text: string): Promise<string> {
  try {
    const response = await callWithRetry(async () => {
      return await generateContentWithFallback({
        model: GEMINI_MODEL,
        contents: `Identify the primary language of this text. Return ONLY the name of the language (e.g., 'English', 'Spanish', 'French', 'Japanese', 'Hindi').
        
        TEXT:
        "${text.substring(0, 10000)}"`,
      });
    }, 1, 1000);

    const raw = getResponseText(response);
    const lang = raw.trim();
    return lang || 'English';
  } catch (error) {
    console.warn("Language detection failed, falling back to English", error);
    return 'English';
  }
}

export async function extractSpokenScript(rawText: string) {
  try {
    const response = await callWithRetry(async () => {
      return await generateContentWithFallback({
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
        "${rawText}"`,
        config: {
          temperature: 0.1,
        }
      });
    }, 2, 1000);

    const raw = getResponseText(response);
    const cleaned = raw.trim().replace(/[*_#]/g, ''); // Extra safety to strip Markdown characters
    
    // Safety check: If the AI output is suspiciously short (common failure mode of 'summarization'), 
    // we use a regex-based cleaning that is safer.
    if (!cleaned || cleaned.length < rawText.length * 0.2) {
      console.warn("AI cleaning seemed to truncate the script. Using regex fallback.");
      return rawText
        .replace(/^#+ .*/gm, "") // Headers
        .replace(/\[(?:VISUAL CUE|SFX|EMPHASIS|ACT|MID-ROLL|NARRATION|CUE|CUE).*?\]/gi, "") // Tags
        .replace(/^\s*[\r\n]/gm, ""); // Empty lines
    }
    
    return cleaned;
  } catch (error) {
    console.warn("Script extraction failed, using regex fallback", error);
    return rawText
      .replace(/^#+ .*/gm, "")
      .replace(/\[(?:VISUAL CUE|SFX|EMPHASIS|ACT|MID-ROLL|NARRATION|CUE|CUE).*?\]/gi, "")
      .replace(/^\s*[\r\n]/gm, "");
  }
}

export async function generateImagePrompts(
  script: string, 
  totalDuration: number, 
  characters: CharacterReference[] | undefined, 
  style?: string, 
  sceneTiming: number = 5, 
  forcedDuration?: number,
  onProgress?: (progress: number) => void,
  environments?: { name: string, visualDetails: string }[],
  onBatchGenerated?: (batch: GeneratedBatchItem[]) => void,
  existingPrompts?: GeneratedBatchItem[],
  signal?: AbortSignal,
  batchSize: number = 50,
  targetBeatCount?: number,
  language?: string
) {
  const timingToUse = Math.max(1, sceneTiming);
  let numImages: number;
  let allTimestamps: number[];

  if (targetBeatCount && targetBeatCount > 0) {
    numImages = targetBeatCount;
    allTimestamps = Array.from({ length: numImages }, (_, i) => i * timingToUse);
  } else {
    const durationToUse = forcedDuration || totalDuration;
    numImages = Math.max(1, Math.ceil(durationToUse / timingToUse));
    allTimestamps = Array.from({ length: numImages }, (_, i) => i * timingToUse);
  }

  // Resolve target language for storyboard beats
  let resolvedLang = (language && language !== 'Auto Detect') ? language.trim() : '';
  if (!resolvedLang && script && script.trim()) {
    try {
      resolvedLang = await detectLanguage(script);
    } catch {
      resolvedLang = 'English';
    }
  }
  if (!resolvedLang) resolvedLang = 'English';

  // Divide script into sequential sentence segments so each beat maps to an exact script line
  const scriptSentences = script
    .split(/(?<=[.!?])\s+|\n+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);

  const getScriptSegmentForBeat = (beatIdx: number, totalBeats: number): string => {
    if (scriptSentences.length === 0) return script.substring(0, 300);
    const startIdx = Math.floor((beatIdx / totalBeats) * scriptSentences.length);
    const endIdx = Math.max(startIdx + 1, Math.floor(((beatIdx + 1) / totalBeats) * scriptSentences.length));
    return scriptSentences.slice(startIdx, endIdx).join(' ') || scriptSentences[0];
  };
  
  // Format character descriptions with uppercase canonical naming anchors, locked dress colors, and wardrobe blueprints
  const characterContext = characters && characters.length > 0 
    ? characters.map(c => {
        const dressDetails = [
          c.dressColor ? `LOCKED DRESS/CLOTHING COLOR: "${c.dressColor}"` : '',
          c.outfit ? `LOCKED OUTFIT/GARMENTS: "${c.outfit}"` : ''
        ].filter(Boolean).join(' | ');

        return `• CANONICAL CHARACTER "${c.name.toUpperCase()}":
  - Physical & Silhouette Profile: ${c.appearance}
  ${dressDetails ? `- WARDROBE & DRESS COLOR CONTINUITY LOCK: ${dressDetails}` : ''}`;
      }).join('\n\n')
    : 'No individual characters detected; render narrative subjects with grounded realism.';

  const characterNamesList = characters && characters.length > 0
    ? characters.map(c => `"${c.name.toUpperCase()}"`).join(', ')
    : 'None';

  // Format master environments to lock backgrounds across consecutive beats
  const environmentContext = environments && environments.length > 0
    ? environments.map(e => `• MASTER ENVIRONMENT "${e.name.toUpperCase()}": ${e.visualDetails}`).join('\n')
    : 'Derive a consistent, richly detailed narrative setting appropriate to the story.';

  const environmentNamesList = environments && environments.length > 0
    ? environments.map(e => `"${e.name.toUpperCase()}"`).join(', ')
    : 'None';

  const isMexicanWestern = style === 'mexican-western-1930s';
  const isFacelessSilhouette = style === 'faceless-silhouette';
  const isFinanceSketchnote = style === 'finance-sketchnote';
  const isStickman = style === 'stickman';
  const isQalbNoor = style === 'qalb-noor';
  const isTelenovela = style === 'telenovela-drama';

  // Configurable batch size up to 50 prompts per call
  const BATCH_SIZE = Math.max(5, Math.min(50, batchSize || 50));
  const results: GeneratedBatchItem[] = existingPrompts ? [...existingPrompts] : [];
  const startIndex = results.length;
  const timestampsToGenerate = allTimestamps.slice(startIndex);
  
  for (let i = 0; i < timestampsToGenerate.length; i += BATCH_SIZE) {
    if (signal?.aborted) throw new Error("Aborted");
    const currentBatch = timestampsToGenerate.slice(i, i + BATCH_SIZE);
    const isFirstBatch = i === 0 && startIndex === 0;
    
    // Provide continuity context from the last frame to the new batch
    const lastResult = results[results.length - 1];

    // Compute exact script line metadata for this batch
    const beatDetails = currentBatch.map((ts, idx) => {
      const globalBeatIdx = startIndex + i + idx;
      const scriptLine = getScriptSegmentForBeat(globalBeatIdx, allTimestamps.length);
      return {
        timestamp: ts,
        scriptLine,
        beatNumber: globalBeatIdx + 1
      };
    });

    const batchScriptDetails = beatDetails.map(b => 
      `[Beat #${b.beatNumber} | Timestamp ${b.timestamp}s]\nSpecific Script Line to Illustrate: "${b.scriptLine}"`
    ).join('\n\n');

    // Pacing between batches to respect rate limits
    if (!isFirstBatch) {
      await sleep(1000);
      if (signal?.aborted) throw new Error("Aborted");
    }

    try {
      const batchResults = await callWithRetry(async () => {
        if (signal?.aborted) throw new Error("Aborted");
        const response = await generateContentWithFallback({
          model: GEMINI_MODEL,
          contents: `Full Narrative Content (Context Only): "${script.length > 500000 ? script.substring(0, 500000) : script}". 
          
          TASK: Create EXACTLY ${currentBatch.length} strictly synchronized, sequentially chained, production-ready image generation prompts for ONLY these specific timestamps: ${currentBatch.join('s, ')}s.
          Every prompt must be a self-contained, complete visual description (55-80 words) ready to be directly input into Midjourney, Flux, Stable Diffusion, or DALL-E to generate a production-ready image.

          SPECIFIC SCRIPT LINES TO ILLUSTRATE FOR EACH BEAT IN THIS BATCH:
          ${batchScriptDetails}

          CRITICAL RULE 0 — STRICT TARGET PROMPT LANGUAGE MANDATE (MANDATORY NON-NEGOTIABLE):
          - TARGET LANGUAGE: "${resolvedLang.toUpperCase()}"
          - ALL generated text-to-image prompts in this batch MUST BE WRITTEN 100% IN ${resolvedLang.toUpperCase()}.
          - Even if the input script or dialogue is in another language, you MUST TRANSLATE and express every visual prompt description, action, camera angle, lighting, and environment detail entirely in ${resolvedLang.toUpperCase()}.
          - Maintain uppercase canonical character names from the roster (e.g. [ ${characterNamesList} ]).
          - Do NOT write prompts in English if ${resolvedLang.toUpperCase()} is requested (unless English is selected).

          CRITICAL RULE 1 — STRICT CANONICAL CHARACTER NAMING (NO GENERIC TERMS, NO NAME SWAPPING):
          - OFFICIAL CHARACTER ROSTER: [ ${characterNamesList} ]
          ${characterContext}
          - MANDATORY NAME CALLING: Whenever ANY character appears in a scene, you MUST call them explicitly by their EXACT CANONICAL NAME from the roster in ALL CAPS (e.g., ${characters?.[0]?.name ? `"${characters[0].name.toUpperCase()}"` : '"SARAH"'}).
          - FORBIDDEN GENERIC LABELS: You are STRICTLY FORBIDDEN from referring to a roster character as "a man", "the woman", "a person", "the boy", "a stranger", "the protagonist", or "someone".
          - ZERO NAME HALLUCINATION: NEVER invent random or new character names not in the roster.
          - FIRST-PERSON MAPPING: If the script uses "I", "me", "my", you MUST identify and depict the designated protagonist character from the roster.
          - ACCURATE PRESENCE & RELEVANCE: ONLY depict characters who are genuinely present in that moment. Do NOT swap character roles or attribute one character's action to another.

          CRITICAL RULE 2 — MANDATORY DRESS COLOR & WARDROBE LOCK (ZERO CLOTHING OR COLOR DRIFT — TOP CONTINUITY MANDATE):
          - WHY THIS RULE EXISTS: In text-to-image AI models (Midjourney, Flux, SDXL, Imagen), if a prompt mentions a character without explicitly specifying their exact dress color and clothing garments, the model will randomly randomize clothing colors on every beat (e.g. green dress in beat 1, red sweater in beat 2, yellow shirt in beat 3), completely destroying visual continuity!
          - MANDATORY PROMPT SYNTAX FOR CHARACTERS: WHENEVER A CHARACTER APPEARS IN ANY BEAT PROMPT, YOU MUST EXPLICITLY INCLUDE THEIR EXACT LOCKED DRESS COLOR AND CLOTHING PIECES:
            * Syntax: "[CHARACTER_NAME] wearing [EXACT LOCKED DRESS COLOR & OUTFIT]"
            * Example: "${characters?.[0]?.name ? characters[0].name.toUpperCase() : 'SARAH'} wearing her signature ${characters?.[0]?.dressColor || 'navy-blue'} ${characters?.[0]?.outfit || 'tailored coat'}..."
          - ZERO COLOR DRIFT MANDATE: A character's dress color, clothing type, and outfit style MUST REMAIN 100% IDENTICAL across all beats in the scene. NEVER change, alter, or randomize a character's dress color between beats!
          - PROHIBITED: NEVER describe a character in generic or uncolored clothing terms like "wearing clothes", "in casual clothes", or omitting the garment color. ALWAYS name the specific dress color (e.g. "navy-blue dress", "crimson-red knit sweater", "charcoal-grey suit").

          CRITICAL RULE 3 — STRICT BACKGROUND & ENVIRONMENT SYNCHRONIZATION (ZERO BACKGROUND DRIFT):
          - OFFICIAL ENVIRONMENTS ROSTER: [ ${environmentNamesList} ]
          ${environmentContext}
          - BACKGROUND SYNCHRONIZATION PRINCIPLE: In AI image generation, keeping the background identical across multiple frames requires repeating the exact same environmental descriptor tokens.
          - IDENTICAL SETTING REPETITION: For every beat taking place in a specific location (e.g. SARAH'S KITCHEN), you MUST REPEAT THE IDENTICAL ROOM ARCHITECTURE, WALL MATERIALS/COLORS, FURNITURE PLACEMENT, WINDOW POSITIONS, AND LIGHTING DIRECTION from the Master Environment profile.
          - DO NOT randomly alter room colors, move doors/windows, or change kitchen cabinetry between adjacent frames in the same scene.
          - MOTIVATED TRANSITIONS: When and only when the narrative explicitly cuts to a different setting (e.g. moving from the kitchen to a rainy street), begin the prompt with: "[SCENE CUT TO: <ENVIRONMENT_NAME>]" and adopt that environment's master specification.

          CRITICAL RULE 4 — SEQUENTIAL ACTION & POSTURE CONTINUITY (HIGHEST PRIORITY):
          - ALL PROMPTS MUST FORM A SEAMLESS, CONTINUOUS VISUAL TIMELINE:
            * The 2nd prompt MUST pick up EXACTLY where the 1st prompt ends in physical posture, hand position, and action momentum.
            * The 3rd prompt MUST pick up EXACTLY where the 2nd prompt ends, and so on throughout the entire sequence.
          - PHYSICAL ACTION & MOMENTUM CONTINUITY:
            * If beat N depicts a subject beginning an action (e.g. reaching a hand toward a wooden drawer, standing up from a sofa, turning their head in surprise), beat N+1 MUST depict the exact immediate continuation of that physical movement (e.g. pulling the drawer open, now on their feet taking a step forward, locking eyes with the visitor).
            * Characters NEVER reset to generic default poses or switch sides of the room between adjacent beats.
          - PROPS & CARRIED OBJECTS:
            * Items held or interacted with in beat N must remain held or interacted with in beat N+1 unless explicitly put down.

          CRITICAL RULE 5 — STRICT FIDELITY TO SCRIPT LINE (ACCORDING TO SCRIPT LINE):
          - EACH PROMPT MUST DIRECTLY ILLUSTRATE ITS SPECIFIC SCRIPT LINE:
            Look at "Specific Script Line to Illustrate" for each beat. Your prompt MUST visually depict that exact narrative event and line.
            Do NOT generate disconnected or generic filler scenes. Every action, subject, prop, and emotional beat must correspond directly to that script line.

          CRITICAL RULE 6 — ZERO DUPLICATE PROMPTS (ABSOLUTE PROHIBITION):
          - NO TWO PROMPTS MAY BE IDENTICAL OR NEAR-IDENTICAL. Every single prompt MUST be completely unique and describe a new advancing moment.
          - NEVER repeat the same description, subject phrasing, or visual composition across beats.
          - If multiple beats occur in the same location, vary camera shot angle (e.g. wide establishing shot -> medium action -> intimate close-up POV), physical momentum, and subject gaze/expression to visually advance the narrative.

          ${STYLE_DEFINITIONS[style || ''] ? `MASTER ARTISTIC STYLE (PERPETUAL): ${STYLE_DEFINITIONS[style!]}` : style ? `MASTER ARTISTIC STYLE: ${style}` : ''}
          
          ${!isFirstBatch && lastResult ? `MANDATORY BATCH-TO-BATCH SYNCHRONIZATION:
The preceding batch ended at [${lastResult.timestamp}s] with this exact visual prompt:
"${lastResult.prompt}"

THE VERY FIRST PROMPT OF THIS CURRENT BATCH (at ${currentBatch[0]}s) MUST PICK UP DIRECTLY FROM THIS EXACT VISUAL MOMENT AND SETTING, continuing the subject's ongoing action and maintaining the exact same room, lighting, wardrobe, and props!` : ''}

          MANDATORY PRODUCTION-READY PROMPT FORMAT:
          Each prompt must be a self-contained, highly descriptive text-to-image prompt (55-80 words) that naturally integrates:
          1. Setting Anchor: The exact master environment name and its fixed architectural/lighting details.
          2. Character Presence & Wardrobe: Exact canonical names in ALL CAPS with signature clothing colors and items.
          3. Continuing Action & Emotion: Exact posture and physical progression from the previous beat, specifically illustrating the script line.
          4. Camera Framing & Lighting: Shot angle (wide, medium, close-up), lens, and lighting mood.
          ${isMexicanWestern ? `5. MEXICAN TELENOVELA WESTERN 1930s (MANDATORY EXACT MASTER STYLE & SCENE FORMULA):
             Every single prompt MUST strictly follow this exact user formula:
             Cinematic photorealism, Mexican telenovela western 1930s, ultra realistic, 8k, 85mm lens, shallow depth of field, natural skin texture with freckles, sweat, dust on clothes, no cartoon, no illustration, no filter. LIGHTING: Golden hour, warm sunset light from side, soft shadows, dusty air visible, volumetric light. COLOR PALETTE: Earthy only - dusty beige, ochre brown, adobe brown, faded terracotta, dry sand, pale blue sky. No bright colors. Slightly desaturated, sepia warm grade. ENVIRONMENT: Old Mexican rancho, adobe houses with cracked walls, wooden fence, dirt road, cactus, dry desert mountains in background. CAMERA: Eye level, medium close up, focus on eyes, protagonist in sharp focus, background slightly blurred. CHARACTER BASE - USE SAME FOR ALL VIDEOS: Same young Mexican mestiza woman, 24 years old, long dark braid, light brown skin with freckles, sad but defiant eyes, simple dusty beige peasant dress with small blue embroidery, no makeup, no jewelry. SCENE: [Specific action and dramatic confrontation matching the script moment, showing character names and emotions]. NEGATIVE: No modern clothes, no smartphones, no city, no smiling in humiliation scene, no text, no words, no logo, no blurry, no plastic skin. AR: 16:9, 1280x720, high detail` : isFacelessSilhouette ? `5. FACELESS SILHOUETTE (MANDATORY EXACT FORMULA & 3 REUSABLE SLOTS):
             Every single prompt MUST strictly follow this exact user formula:
             [SCENE] in small mexican middle class house interior, faceless, no face visible, back view or hands only, photorealistic, cinematic lighting, natural light, shallow depth of field, 16:9, moody, Canon EOS R5, highly detailed

             DISTRIBUTE THE 3 REUSABLE SLOTS PRECISELY ACROSS THIS BATCH:
             - SLOT A - SEMI-SILHOUETTE (50% of video):
               [SCENE] = woman sitting on edge of bed holding glowing phone, morning light from window, back view (or subject viewed from behind / three-quarters, back view, faceless, morning light)
             - SLOT B - FULL SILHOUETTE (20% for hook & peak moments):
               [SCENE] = silhouette black shape of woman standing in front of large window at night, city lights bokeh outside, sad posture (or silhouette black shape in doorway / against backlighting)
             - SLOT C - OBJECT / HANDS (30% for proof & revelations):
               [SCENE] = close up of hands holding smartphone on wooden table, hotel receipt next to it, Talavera pottery in background (or close up of ring / documents / keys on wooden table)

             NEGATIVE CONSTRAINTS (MANDATORY):
             no face, no frontal face, no clear eyes, no sexy, no lingerie, no explicit content, no US mansion, no modern luxury, no watermark, no text, no distorted hands, no extra fingers

             SETTINGS: Aspect 16:9, PhotoReal ON, Alchemy ON, Guidance 7-8` : isFinanceSketchnote ? `5. FINANCE SKETCHNOTE (MANDATORY EXACT MASTER STYLE & SCENE FORMULA):
             Every single prompt MUST strictly follow this exact user formula:
             Finance sketchnote storyboard scene, perfectly straight-on front-facing flat perpendicular camera view directly facing the notebook page, eye-level flat perspective, zero camera tilt. SAME recurring gender-neutral stick figure mascot: simple stick figure with backwards baseball cap and hoodie, proper straight-on front-facing pose looking directly forward at the camera with both dot eyes looking straight ahead, stick legs, black 0.5mm fineliner pen wobbly hand-drawn lines, off-white lined notebook paper with light blue lines, spiral binding on side, paper grain texture. 100% identical uniform flat neutral bright studio lighting across the entire page, completely even diffuse illumination, zero directional shadows. SCENE ACTION: [SPECIFIC ACTION illustrating script line e.g. holding empty wallet with moths flying out / sitting at desk writing budget with calculator / hugging big piggy bank / checking credit bill], mint green highlighter #A8E5A0 ONLY accent color for all highlights and emphasis, handwritten bold text "[SHORT PUNCHY PHRASE OR TITLE RELATING TO THIS BEAT IN ALL CAPS]" with green highlighter behind, small doodle icons coins, wallet, calendar around, consistent neutral character identical in every scene, cute educational, 4k
             NEGATIVE CONSTRAINTS (MANDATORY): no angled shot, no tilted camera, no perspective tilt, no dynamic Dutch angle, no side profile, no turned head, no turned away, no girl, no female features, no bun, no photorealistic, no changing lighting, no directional sunlight, no moody lighting, no dramatic shadows, no uneven light, no dark corners, no other colors except black and mint green #A8E5A0` : isTelenovela ? `5. TELENOVELA DRAMA MANDATORY PROMPT FORMULA:
             Every single prompt MUST strictly follow this exact user formula:
             [SCENE IN ENGLISH: who is in frame with canonical name and locked wardrobe + where exact master environment + raw emotion and dramatic action illustrating script line], emotional drama illustration, telenovela style, semi-realistic digital painting, soft cinematic lighting, warm interior lamp + blue evening window light, expressive faces, modern home interior, detailed brush texture, watercolor and oil blend, dramatic mood, 16:9 --no photorealistic, no 3d render, no real photo` : isQalbNoor ? `5. Qalb Noor Specifics: Minimalist sacred geometry, faceless silhouette in hooded thobe, glowing heart light in chest, midnight blue / warm sand wash with 10% opacity 8-pointed stars, tiny gold crescent in bottom center.` : isStickman ? `5. Stickman Specifics: High-end 2D hand-drawn stickman animation, bold ink outlines, vibrant color-blocked accessories, detailed 2D illustrated background environment with perspective floor lines and room props, dynamic wobble lines, 9:16 portrait format.` : `5. Cinematic Specifics: 35mm film photograph, realistic film grain, master color grading, authentic surfaces, high contrast, atmospheric depth, 8k resolution, no text, no watermark.`}
          ${isFinanceSketchnote ? '- HANDWRITTEN TEXT: Include handwritten bold text in quotes with mint green highlighter behind matching the beat action.' : '- NO TEXT: Strictly NO letters or numbers in the visuals.'}
          
          Output as JSON array of { "timestamp": number, "prompt": string }.`,
          config: {
            maxOutputTokens: 16384,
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
        
        // Guarantee every single timestamp in currentBatch is populated (fill any gaps)
        const completeBatch: GeneratedBatchItem[] = [];
        for (let bIdx = 0; bIdx < currentBatch.length; bIdx++) {
          const ts = currentBatch[bIdx];
          const globalBeatIdx = startIndex + i + bIdx;
          const found = batch.find(p => p.timestamp === ts) || batch[bIdx];
          if (found && found.prompt && found.prompt.trim().length > 15) {
            completeBatch.push({
              index: globalBeatIdx,
              timestamp: ts,
              prompt: found.prompt.trim()
            });
          } else {
            const scriptLine = getScriptSegmentForBeat(globalBeatIdx, allTimestamps.length);
            const prevPrompt = completeBatch.length > 0 
              ? completeBatch[completeBatch.length - 1].prompt 
              : (results[results.length - 1]?.prompt || '');
            const fallbackCharObj = characters?.[0];
            completeBatch.push({
              index: globalBeatIdx,
              timestamp: ts,
              prompt: createFallbackPrompt(scriptLine, style, prevPrompt, fallbackCharObj?.name, environments?.[0]?.name, globalBeatIdx, resolvedLang, fallbackCharObj?.dressColor, fallbackCharObj?.outfit)
            });
          }
        }

        return deduplicateAndEnforceFidelity(completeBatch, results, beatDetails);
      }, 2, 1000);

      results.push(...batchResults);
      if (onBatchGenerated) {
        onBatchGenerated(batchResults);
      }
    } catch (error: any) {
      if (signal?.aborted || error?.message === "Aborted") {
        throw error;
      }
      console.warn(`Batch starting at ${currentBatch[0]}s failed after retries. Using fallback prompts.`, error);
      const fallbackCharObj = characters?.[0];
      const fallbackChar = fallbackCharObj?.name;
      const fallbackEnv = environments?.[0]?.name;
      const fallbackBatch: GeneratedBatchItem[] = [];
      for (let bIdx = 0; bIdx < currentBatch.length; bIdx++) {
        const ts = currentBatch[bIdx];
        const globalIdx = startIndex + i + bIdx;
        const scriptLine = getScriptSegmentForBeat(globalIdx, allTimestamps.length);
        const prevPrompt = (fallbackBatch.length > 0 ? fallbackBatch[fallbackBatch.length - 1]?.prompt : results[results.length - 1]?.prompt);
        fallbackBatch.push({
          index: globalIdx,
          timestamp: ts,
          prompt: createFallbackPrompt(scriptLine, style, prevPrompt, fallbackChar, fallbackEnv, globalIdx, resolvedLang, fallbackCharObj?.dressColor, fallbackCharObj?.outfit)
        });
      }
      const dedupedFallback = deduplicateAndEnforceFidelity(fallbackBatch, results, beatDetails);
      results.push(...dedupedFallback);
      if (onBatchGenerated) {
        onBatchGenerated(dedupedFallback);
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
  characters: CharacterReference[] | undefined,
  style?: string,
  onProgress?: (progress: number) => void,
  environments?: { name: string, visualDetails: string }[],
  onBatchGenerated?: (batch: GeneratedBatchItem[]) => void,
  existingPrompts?: GeneratedBatchItem[],
  signal?: AbortSignal,
  batchSize: number = 50,
  language?: string
) {
  // Use caller-provided scenes directly without unrequested secondary re-merging
  const sanitizedScenes = scenes;

  // Resolve target language for storyboard beats
  let resolvedLang = (language && language !== 'Auto Detect') ? language.trim() : '';
  if (!resolvedLang && sanitizedScenes && sanitizedScenes.length > 0) {
    try {
      const sampleText = sanitizedScenes.slice(0, 10).map(s => s.text).join(' ');
      resolvedLang = await detectLanguage(sampleText);
    } catch {
      resolvedLang = 'English';
    }
  }
  if (!resolvedLang) resolvedLang = 'English';

  // Format character descriptions with uppercase canonical naming anchors, locked dress colors, and wardrobe blueprints
  const characterContext = characters && characters.length > 0 
    ? characters.map(c => {
        const dressDetails = [
          c.dressColor ? `LOCKED DRESS/CLOTHING COLOR: "${c.dressColor}"` : '',
          c.outfit ? `LOCKED OUTFIT/GARMENTS: "${c.outfit}"` : ''
        ].filter(Boolean).join(' | ');

        return `• CANONICAL CHARACTER "${c.name.toUpperCase()}":
  - Physical & Silhouette Profile: ${c.appearance}
  ${dressDetails ? `- WARDROBE & DRESS COLOR CONTINUITY LOCK: ${dressDetails}` : ''}`;
      }).join('\n\n')
    : 'No individual characters detected; render narrative subjects with grounded realism.';

  const characterNamesList = characters && characters.length > 0
    ? characters.map(c => `"${c.name.toUpperCase()}"`).join(', ')
    : 'None';

  // Format master environments to lock backgrounds across consecutive beats
  const environmentContext = environments && environments.length > 0
    ? environments.map(e => `• MASTER ENVIRONMENT "${e.name.toUpperCase()}": ${e.visualDetails}`).join('\n')
    : 'Derive a consistent, richly detailed narrative setting appropriate to the story.';

  const environmentNamesList = environments && environments.length > 0
    ? environments.map(e => `"${e.name.toUpperCase()}"`).join(', ')
    : 'None';

  const isMexicanWestern = style === 'mexican-western-1930s';
  const isFacelessSilhouette = style === 'faceless-silhouette';
  const isFinanceSketchnote = style === 'finance-sketchnote';
  const isStickman = style === 'stickman';
  const isQalbNoor = style === 'qalb-noor';
  const isTelenovela = style === 'telenovela-drama';

  // Configurable batch size up to 50 prompts per call
  const BATCH_SIZE = Math.max(5, Math.min(50, batchSize || 50));
  const results: GeneratedBatchItem[] = existingPrompts ? [...existingPrompts] : [];
  const startIndex = results.length;
  const scenesToGenerate = sanitizedScenes.slice(startIndex);
  
  for (let i = 0; i < scenesToGenerate.length; i += BATCH_SIZE) {
    if (signal?.aborted) throw new Error("Aborted");
    const currentBatch = scenesToGenerate.slice(i, i + BATCH_SIZE);
    const isFirstBatch = i === 0 && startIndex === 0;
    
    // Provide continuity context from the last few frames to the new batch
    const lastResult = results[results.length - 1];

    // Compute beat details for deduplication and fidelity enforcement
    const beatDetails = currentBatch.map((s, idx) => ({
      timestamp: s.seconds,
      scriptLine: s.text,
      beatNumber: startIndex + i + idx + 1
    }));

    // Format the current batch as a list of scenes to describe with explicit script lines
    const scenesToDescribe = currentBatch.map((s, idx) => 
      `[Beat #${startIndex + i + idx + 1} | Timestamp ${s.timestampStr} (${s.seconds}s)]\nExact Script Line to Illustrate: "${s.text}"`
    ).join('\n\n');

    // Pacing between batches to respect 15 RPM limit and prevent rate limit exhaustion
    if (!isFirstBatch) {
      await sleep(1000);
      if (signal?.aborted) throw new Error("Aborted");
    }

    try {
      const batchResults = await callWithRetry(async () => {
        if (signal?.aborted) throw new Error("Aborted");
        const response = await generateContentWithFallback({
          model: GEMINI_MODEL,
          contents: `Full Storyboard Conversion Request.
          
          TASK: Convert each of the following specific timestamped moments/actions into exactly ONE complete, production-ready, strictly synchronized text-to-image prompt (55-80 words). Each timestamp MUST have exactly one corresponding text-to-image prompt that brings that timestamp's narrative action to life.
          Every prompt must be self-contained and immediately ready to be pasted into Midjourney, Flux, Stable Diffusion, or DALL-E to generate a production-ready image.
          
          TIMESTAMPS AND SCRIPT LINES TO CONVERT:
          ${scenesToDescribe}

          CRITICAL RULE 0 — STRICT TARGET PROMPT LANGUAGE MANDATE (MANDATORY NON-NEGOTIABLE):
          - TARGET LANGUAGE: "${resolvedLang.toUpperCase()}"
          - ALL generated text-to-image prompts in this batch MUST BE WRITTEN 100% IN ${resolvedLang.toUpperCase()}.
          - Even if the input script or dialogue is in another language, you MUST TRANSLATE and express every visual prompt description, action, camera angle, lighting, and environment detail entirely in ${resolvedLang.toUpperCase()}.
          - Maintain uppercase canonical character names from the roster (e.g. [ ${characterNamesList} ]).
          - Do NOT write prompts in English if ${resolvedLang.toUpperCase()} is requested (unless English is selected).

          CRITICAL RULE 1 — STRICT CANONICAL CHARACTER NAMING (NO GENERIC TERMS, NO NAME SWAPPING):
          - OFFICIAL CHARACTER ROSTER: [ ${characterNamesList} ]
          ${characterContext}
          - MANDATORY NAME CALLING: Whenever ANY character appears in a scene, you MUST call them explicitly by their EXACT CANONICAL NAME from the roster in ALL CAPS (e.g., ${characters?.[0]?.name ? `"${characters[0].name.toUpperCase()}"` : '"SARAH"'}).
          - FORBIDDEN GENERIC LABELS: You are STRICTLY FORBIDDEN from referring to a roster character as "a man", "the woman", "a person", "the boy", "a stranger", "the protagonist", or "someone".
          - ZERO NAME HALLUCINATION: NEVER invent random or new character names not in the roster.
          - FIRST-PERSON MAPPING: If the script uses "I", "me", "my", you MUST identify and depict the designated protagonist character from the roster.
          - ACCURATE PRESENCE & RELEVANCE: ONLY depict characters who are genuinely present in that moment. Do NOT swap character roles or attribute one character's action to another.

          CRITICAL RULE 2 — MANDATORY DRESS COLOR & WARDROBE LOCK (ZERO CLOTHING OR COLOR DRIFT — TOP CONTINUITY MANDATE):
          - WHY THIS RULE EXISTS: In text-to-image AI models (Midjourney, Flux, SDXL, Imagen), if a prompt mentions a character without explicitly specifying their exact dress color and clothing garments, the model will randomly randomize clothing colors on every beat (e.g. green dress in beat 1, red sweater in beat 2, yellow shirt in beat 3), completely destroying visual continuity!
          - MANDATORY PROMPT SYNTAX FOR CHARACTERS: WHENEVER A CHARACTER APPEARS IN ANY BEAT PROMPT, YOU MUST EXPLICITLY INCLUDE THEIR EXACT LOCKED DRESS COLOR AND CLOTHING PIECES:
            * Syntax: "[CHARACTER_NAME] wearing [EXACT LOCKED DRESS COLOR & OUTFIT]"
            * Example: "${characters?.[0]?.name ? characters[0].name.toUpperCase() : 'SARAH'} wearing her signature ${characters?.[0]?.dressColor || 'navy-blue'} ${characters?.[0]?.outfit || 'tailored coat'}..."
          - ZERO COLOR DRIFT MANDATE: A character's dress color, clothing type, and outfit style MUST REMAIN 100% IDENTICAL across all beats in the scene. NEVER change, alter, or randomize a character's dress color between beats!
          - PROHIBITED: NEVER describe a character in generic or uncolored clothing terms like "wearing clothes", "in casual clothes", or omitting the garment color. ALWAYS name the specific dress color (e.g. "navy-blue dress", "crimson-red knit sweater", "charcoal-grey suit").

          CRITICAL RULE 3 — STRICT BACKGROUND & ENVIRONMENT SYNCHRONIZATION (ZERO BACKGROUND DRIFT):
          - OFFICIAL ENVIRONMENTS ROSTER: [ ${environmentNamesList} ]
          ${environmentContext}
          - BACKGROUND SYNCHRONIZATION PRINCIPLE: In AI image generation, keeping the background identical across multiple frames requires repeating the exact same environmental descriptor tokens.
          - IDENTICAL SETTING REPETITION: For every beat taking place in a specific location (e.g. SARAH'S KITCHEN), you MUST REPEAT THE IDENTICAL ROOM ARCHITECTURE, WALL MATERIALS/COLORS, FURNITURE PLACEMENT, WINDOW POSITIONS, AND LIGHTING DIRECTION from the Master Environment profile.
          - DO NOT randomly alter room colors, move doors/windows, or change kitchen cabinetry between adjacent frames in the same scene.
          - MOTIVATED TRANSITIONS: When and only when the narrative explicitly cuts to a different setting (e.g. moving from the kitchen to a rainy street), begin the prompt with: "[SCENE CUT TO: <ENVIRONMENT_NAME>]" and adopt that environment's master specification.

          CRITICAL RULE 4 — SEQUENTIAL ACTION & POSTURE CONTINUITY (HIGHEST PRIORITY):
          - ALL PROMPTS MUST FORM A SEAMLESS, SYNCHRONIZED VISUAL TIMELINE:
            * The 2nd prompt MUST pick up EXACTLY where the 1st prompt ends in physical posture, hand position, and action momentum.
            * The 3rd prompt MUST pick up EXACTLY where the 2nd prompt ends, and so on throughout the entire sequence.
          - PHYSICAL ACTION & MOMENTUM CONTINUITY:
            * Trace the ongoing physical movement and momentum from beat to beat. If Beat 1 describes a subject walking toward a desk, Beat 2 must show them arriving at the desk and placing their hands or objects on it in the same space.
            * Never reset subjects to disconnected static poses or flip sides of the room between consecutive timestamps.
          - PROPS & CARRIED OBJECTS:
            * Items held or interacted with in beat N must remain held or interacted with in beat N+1 unless explicitly put down.

          CRITICAL RULE 5 — STRICT FIDELITY TO SCRIPT LINE (ACCORDING TO SCRIPT LINE):
          - EACH PROMPT MUST DIRECTLY AND FAITHFULLY REALIZE ITS EXACT SCRIPT LINE:
            Look at "Exact Script Line to Illustrate" for each timestamp. Your prompt MUST visually depict that exact action, narrative progression, and emotion.
            Do NOT hallucinate irrelevant filler scenes that contradict or ignore what the script line says.
          - KEY OBJECTS & ACTIONS: If the script line mentions a specific item (e.g. "discount tag", "car keys", "coffee mug", "laptop") or action ("gasps in shock", "runs toward door", "picks up phone"), that exact element must be prominently described and rendered.

          CRITICAL RULE 6 — ZERO DUPLICATE PROMPTS (ABSOLUTE PROHIBITION):
          - NO TWO PROMPTS MAY BE IDENTICAL OR NEAR-IDENTICAL. Every single beat prompt MUST be completely unique and distinctly describe a new advancing moment.
          - NEVER repeat or duplicate sentence phrasing, subject poses, or descriptions across different beats.
          - If adjacent script lines describe a continuous moment, CHANGE THE CAMERA FRAMING AND PERSPECTIVE (e.g. Beat N: wide establishing shot; Beat N+1: intimate close-up on hands or expression), showing physical progression.
          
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
             - Clearly describe the subject's exact pose, dynamic action illustrating the script line, facial expression/emotion, interaction with objects, and clothing details.
          3. LIGHTING & ATMOSPHERE:
             - Specify the lighting source and mood (e.g., warm golden sunlight through window, moody dim lamp, dramatic rim lighting, cool fluorescent hum, neon reflections on wet surfaces), volumetric dust motes, rain, or mist.
          4. CAMERA & COMPOSITION:
             - Specify shot type (e.g., cinematic wide establishing shot, medium shot, dramatic close-up, first-person POV, over-the-shoulder), camera angle (eye-level, low angle, Dutch tilt), and depth of field.
          5. ARTISTIC MEDIUM & STYLE DETAILS:
               ${isMexicanWestern ? `- Mexican Telenovela Western 1930s (MANDATORY EXACT MASTER STYLE & SCENE FORMULA):
                 Every single prompt MUST strictly follow this exact user formula:
                 Cinematic photorealism, Mexican telenovela western 1930s, ultra realistic, 8k, 85mm lens, shallow depth of field, natural skin texture with freckles, sweat, dust on clothes, no cartoon, no illustration, no filter. LIGHTING: Golden hour, warm sunset light from side, soft shadows, dusty air visible, volumetric light. COLOR PALETTE: Earthy only - dusty beige, ochre brown, adobe brown, faded terracotta, dry sand, pale blue sky. No bright colors. Slightly desaturated, sepia warm grade. ENVIRONMENT: Old Mexican rancho, adobe houses with cracked walls, wooden fence, dirt road, cactus, dry desert mountains in background. CAMERA: Eye level, medium close up, focus on eyes, protagonist in sharp focus, background slightly blurred. CHARACTER BASE - USE SAME FOR ALL VIDEOS: Same young Mexican mestiza woman, 24 years old, long dark braid, light brown skin with freckles, sad but defiant eyes, simple dusty beige peasant dress with small blue embroidery, no makeup, no jewelry. SCENE: [Specific action and dramatic confrontation matching the script moment, showing character names and emotions]. NEGATIVE: No modern clothes, no smartphones, no city, no smiling in humiliation scene, no text, no words, no logo, no blurry, no plastic skin. AR: 16:9, 1280x720, high detail` : isFacelessSilhouette ? `- Faceless Silhouette (MANDATORY EXACT FORMULA & 3 REUSABLE SLOTS):
                 Every single prompt MUST strictly follow this exact user formula:
                 [SCENE] in small mexican middle class house interior, faceless, no face visible, back view or hands only, photorealistic, cinematic lighting, natural light, shallow depth of field, 16:9, moody, Canon EOS R5, highly detailed

                 DISTRIBUTE THE 3 REUSABLE SLOTS PRECISELY ACROSS THIS BATCH:
                 - SLOT A - SEMI-SILHOUETTE (50% of video):
                   [SCENE] = woman sitting on edge of bed holding glowing phone, morning light from window, back view (or subject viewed from behind / three-quarters, back view, faceless, morning light)
                 - SLOT B - FULL SILHOUETTE (20% for hook & peak moments):
                   [SCENE] = silhouette black shape of woman standing in front of large window at night, city lights bokeh outside, sad posture (or silhouette black shape in doorway / against backlighting)
                 - SLOT C - OBJECT / HANDS (30% for proof & revelations):
                   [SCENE] = close up of hands holding smartphone on wooden table, hotel receipt next to it, Talavera pottery in background (or close up of ring / documents / keys on wooden table)

                 NEGATIVE CONSTRAINTS (MANDATORY):
                 no face, no frontal face, no clear eyes, no sexy, no lingerie, no explicit content, no US mansion, no modern luxury, no watermark, no text, no distorted hands, no extra fingers
                 SETTINGS: Aspect 16:9, PhotoReal ON, Alchemy ON, Guidance 7-8` : isFinanceSketchnote ? `5. FINANCE SKETCHNOTE (MANDATORY EXACT MASTER STYLE & SCENE FORMULA):
              Every single prompt MUST strictly follow this exact user formula:
              Finance sketchnote storyboard scene, perfectly straight-on front-facing flat perpendicular camera view directly facing the notebook page, eye-level flat perspective, zero camera tilt. SAME recurring gender-neutral stick figure mascot: simple stick figure with backwards baseball cap and hoodie, proper straight-on front-facing pose looking directly forward at the camera with both dot eyes looking straight ahead, stick legs, black 0.5mm fineliner pen wobbly hand-drawn lines, off-white lined notebook paper with light blue lines, spiral binding on side, paper grain texture. 100% identical uniform flat neutral bright studio lighting across the entire page, completely even diffuse illumination, zero directional shadows. SCENE ACTION: [SPECIFIC ACTION illustrating script line e.g. holding empty wallet with moths flying out / sitting at desk writing budget with calculator / hugging big piggy bank / checking credit bill], mint green highlighter #A8E5A0 ONLY accent color for all highlights and emphasis, handwritten bold text "[SHORT PUNCHY PHRASE OR TITLE RELATING TO THIS BEAT IN ALL CAPS]" with green highlighter behind, small doodle icons coins, wallet, calendar around, consistent neutral character identical in every scene, cute educational, 4k
              NEGATIVE CONSTRAINTS (MANDATORY): no angled shot, no tilted camera, no perspective tilt, no dynamic Dutch angle, no side profile, no turned head, no turned away, no girl, no female features, no bun, no photorealistic, no changing lighting, no directional sunlight, no moody lighting, no dramatic shadows, no uneven light, no dark corners, no other colors except black and mint green #A8E5A0` : isTelenovela ? `- Telenovela Drama Illustration (MANDATORY FORMULA): Every single prompt MUST strictly follow this exact user formula: [SCENE IN ENGLISH: who is in frame with canonical name and locked wardrobe + where exact master environment + raw emotion and dramatic action illustrating script line], emotional drama illustration, telenovela style, semi-realistic digital painting, soft cinematic lighting, warm interior lamp + blue evening window light, expressive faces, modern home interior, detailed brush texture, watercolor and oil blend, dramatic mood, 16:9 --no photorealistic, no 3d render, no real photo` : isQalbNoor ? `- Qalb Noor: Minimalist sacred geometry illustration, soft digital painting, smooth light gradients, thin gold linework, elegant faceless human silhouette in flowing hooded thobe, glowing heart light in chest with soft volumetric light rays, deep gradient background wash (Midnight Blue #0B1D3A or Warm Sand #E8DCC4) with faint 10% opacity Islamic 8-pointed star geometry, tiny gold crescent moon in bottom center, 16:9 aspect ratio.` : isStickman ? `- Stickman: High-end 2D hand-drawn stickman animation keyframe, dynamic medium shot or first-person POV. Hand-drawn clean solid-line 2D stick figures with circular heads and thin stick limbs. Vibrant solid color-blocked accessories (e.g. blue vest, red cap, green tie) and key props. FULL 2D CONTEXTUAL ANIMATED BACKGROUND: Include a detailed, hand-drawn 2D animated environment matching the scene (e.g. 2D illustrated kitchen with counter, refrigerator and dishes; 2D office cubicle with computer monitor; 2D street with storefronts) with floor perspective lines and room props. Dynamic animation wobble lines or motion accents, clean vector cel aesthetic, 9:16 portrait format.` : `- Cinematic: 35mm film photograph, realistic film grain, master color grading, authentic surfaces, high contrast, atmospheric depth, 8k resolution, no text, no watermark.`}
          ${isFinanceSketchnote ? '- HANDWRITTEN TEXT: Include handwritten bold text in quotes with mint green highlighter behind matching the beat action.' : '- NO TEXT: Strictly NO letters or numbers in the visuals.'}
          
          Output as JSON array of { "timestamp": number, "prompt": string }.`,
          config: {
            maxOutputTokens: 16384,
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
        
        // Guarantee every single scene in currentBatch is populated (fill any gaps)
        const completeBatch: GeneratedBatchItem[] = [];
        for (let sIdx = 0; sIdx < currentBatch.length; sIdx++) {
          const scene = currentBatch[sIdx];
          const globalIdx = startIndex + i + sIdx;
          const found = batch.find(p => p.timestamp === scene.seconds) || batch[sIdx];
          if (found && found.prompt && found.prompt.trim().length > 15) {
            completeBatch.push({
              index: globalIdx,
              timestamp: scene.seconds,
              prompt: found.prompt.trim()
            });
          } else {
            const prevPrompt = completeBatch.length > 0
              ? completeBatch[completeBatch.length - 1].prompt
              : (results[results.length - 1]?.prompt || '');
            const fallbackCharObj = characters?.[0];
            completeBatch.push({
              index: globalIdx,
              timestamp: scene.seconds,
              prompt: createFallbackPrompt(scene.text, style, prevPrompt, fallbackCharObj?.name, environments?.[0]?.name, globalIdx, resolvedLang, fallbackCharObj?.dressColor, fallbackCharObj?.outfit)
            });
          }
        }

        return deduplicateAndEnforceFidelity(completeBatch, results, beatDetails);
      }, 2, 1000);

      results.push(...batchResults);
      if (onBatchGenerated) {
        onBatchGenerated(batchResults);
      }
    } catch (error: any) {
      if (signal?.aborted || error?.message === "Aborted") {
        throw error;
      }
      console.warn(`Timestamp batch starting at index ${i} failed after retries. Generating high-quality fallback prompts.`, error);
      const fallbackCharObj = characters?.[0];
      const fallbackChar = fallbackCharObj?.name;
      const fallbackEnv = environments?.[0]?.name;
      const fallbackBatch: GeneratedBatchItem[] = [];
      for (let sIdx = 0; sIdx < currentBatch.length; sIdx++) {
        const scene = currentBatch[sIdx];
        const globalIdx = startIndex + i + sIdx;
        const prevPrompt = (fallbackBatch.length > 0 ? fallbackBatch[fallbackBatch.length - 1]?.prompt : results[results.length - 1]?.prompt);
        fallbackBatch.push({
          index: globalIdx,
          timestamp: scene.seconds,
          prompt: createFallbackPrompt(scene.text, style, prevPrompt, fallbackChar, fallbackEnv, globalIdx, resolvedLang, fallbackCharObj?.dressColor, fallbackCharObj?.outfit)
        });
      }
      const dedupedFallback = deduplicateAndEnforceFidelity(fallbackBatch, results, beatDetails);
      results.push(...dedupedFallback);
      if (onBatchGenerated) {
        onBatchGenerated(dedupedFallback);
      }
    }
    
    if (onProgress) {
      onProgress(Math.min(99, (results.length / sanitizedScenes.length) * 100));
    }
  }

  return results;
}

export async function generateCharacterAndStyle(
  script: string, 
  baseStyle: string,
  language?: string
): Promise<{
  characters: CharacterReference[];
  environments: { name: string; visualDetails: string }[];
  style: string;
}> {
  const isMexicanWestern = baseStyle === 'mexican-western-1930s';
  const isFacelessSilhouette = baseStyle === 'faceless-silhouette';
  const isStickman = baseStyle === 'stickman';
  const isQalbNoor = baseStyle === 'qalb-noor';
  const isTelenovela = baseStyle === 'telenovela-drama';
  const isFinanceSketchnote = baseStyle === 'finance-sketchnote';

  let resolvedLang = (language && language !== 'Auto Detect') ? language.trim() : '';
  if (!resolvedLang && script && script.trim()) {
    try {
      resolvedLang = await detectLanguage(script);
    } catch {
      resolvedLang = 'English';
    }
  }
  if (!resolvedLang) resolvedLang = 'English';

  // If the script contains word-by-word timestamps or JSON, extract the spoken words so Gemini receives the complete story
  let narrativeText = script;
  if (script.trim().startsWith('[') || script.trim().startsWith('{')) {
    try {
      const units = parseScriptUnits(script);
      if (units.length > 0) {
        narrativeText = units.map(u => u.text).join(' ');
      }
    } catch {
      // Keep script as is
    }
  }
  const scriptSample = narrativeText.length > 500000 ? narrativeText.substring(0, 500000) : narrativeText;

  const response = await callWithRetry(async () => {
    return await generateContentWithFallback({
      model: GEMINI_MODEL,
      contents: `You are the Lead Concept Artist, Visual Director, and Production Bible Architect.
      Analyze this narrative script thoroughly: "${scriptSample}". 
      Using the base style "${STYLE_DEFINITIONS[baseStyle] || baseStyle}", establish a strict "Production Bible" (Master Visual Specification).

      TARGET LANGUAGE MANDATE: "${resolvedLang.toUpperCase()}"
      Write all appearance descriptions, clothing items, environmental blueprints, and style guidelines in ${resolvedLang.toUpperCase()}. Keep character and environment names as clean UPPERCASE IDENTIFIERS (e.g. "SARAH", "MATEO", "LIVING_ROOM").

      TASK 1: CANONICAL CHARACTER REFERENCE ROSTER & MANDATORY DRESS COLOR SPECIFICATION
      Identify EVERY character who appears, acts, or speaks in the narrative.
      - CANONICAL NAMING (MANDATORY):
        * Assign a unique, permanent, authoritative name in ALL-CAPS to each character (e.g. "SARAH", "DETECTIVE_MILLER", "MAMA_BEAR").
        * For first-person narratives ("I woke up...", "I walked outside...", "my mother told me..."), name the narrator explicitly (e.g. "PROTAGONIST_LEO" or their story name) and provide their character profile.
        * If a character is unnamed in the text (e.g. "an old beggar", "a young boy"), give them a distinct, fixed uppercase name (e.g. "OLD_BEGGAR", "BOY_TIM") so prompts can call them consistently.
        * For Stickman style: Name them clearly by role or accessory (e.g. "STICK_MOM", "STICK_BOY", "STICK_BOSS").
        * For Finance Sketchnote style: Name the recurring mascot "STICK_FIGURE_MASCOT" (gender-neutral stick figure with backwards baseball cap and hoodie, dot eyes, stick legs).
        * For Qalb Noor style: Use spiritual archetypes (e.g. "THE_SEEKER", "THE_GUIDE").
      - MANDATORY LOCKED DRESS COLOR & OUTFIT SPECIFICATION (CRITICAL CONTINUITY MANDATE):
        * For EVERY character, you MUST define an authoritative, locked outfit with SPECIFIC, UNAMBIGUOUS DRESS & CLOTHING COLORS (e.g., dressColor: "Navy Blue & Crisp White" or "Crimson Red & Charcoal Black").
        * Specify outfit: Exact garments and clothing pieces (e.g. "Tailored navy-blue blazer over crisp white shirt, dark tailored trousers, and polished black shoes").
        * This exact dress color and clothing combination is MANDATORY so AI image generators (Midjourney, Flux, SDXL) will never randomly swap clothing colors between beats!
        * ${isMexicanWestern ? `MEXICAN TELENOVELA WESTERN 1930s: Protagonist is ALWAYS the same young Mexican mestiza woman, 24 years old, long dark braid, light brown skin with freckles, sad but defiant eyes, simple dusty beige peasant dress with small blue embroidery, no makeup, no jewelry. Antagonists/supporting cast: Authentic 1930s Mexican rancho characters (hacienda patrons in tailored suits/charro attire, ranch hands in dusty work clothes, older matriarchs in rebozos).` : isFacelessSilhouette ? `FACELESS SILHOUETTE: Faceless subjects. Describe hair color/style viewed strictly from behind, body posture/silhouette, and locked wardrobe/dress color from back view or hands. STRICTLY NO frontal faces, no facial features, no eyes. All characters are viewed from behind, as full black silhouettes, or through their hands.` : isTelenovela ? `TELENOVELA DRAMA: Expressive faces with dramatic emotional features (tears, furrowed brows, shock, confrontational scowls), semi-realistic digital painting with watercolor and oil blend texture. Specify contemporary stylish clothing with vivid locked dress colors and detailed fabric textures.` : isFinanceSketchnote ? `FINANCE SKETCHNOTE: Recurring gender-neutral stick figure mascot: simple stick figure with backwards baseball cap and hoodie, dot eyes, stick legs, drawn with black 0.5mm fineliner pen wobbly hand-drawn lines. MUST ALWAYS be drawn in proper straight-on front-facing pose looking directly forward at the camera with both dot eyes facing straight ahead. Centered front view, no side profile, no turned head. Consistent neutral character identical in every scene. Locked wardrobe: hoodie, backwards baseball cap, mint green highlighter #A8E5A0 accents only.` : isQalbNoor ? `QALB NOOR: Faceless silhouette in flowing hooded thobe, no facial features, radiant glowing heart orb in chest with golden volumetric rays.` : isStickman ? `STICKMAN: High-end 2D hand-drawn stick figure with clean circular head and thin stick limbs. Describe distinct solid color-blocked accessory or head color (e.g. "Black hand-drawn stick figure wearing a vibrant bright blue vest, red baseball cap, and white sneakers") to make them instantly recognizable.` : `PHYSICALITY: Realistic facial characteristics, haircut, and specific clothing fabrics.`}
      - STRICT PROHIBITION: FORBIDDEN from using names or likenesses of real celebrities.

      TASK 2: MASTER SCENE ENVIRONMENTS (BACKGROUND SYNCHRONIZATION BLUEPRINT)
      Identify EVERY distinct location or setting where action occurs in the narrative (e.g., "SALA_ESTAR", "COCINA", "RECAMARA", "COMEDOR").
      ${isMexicanWestern ? `CRITICAL MANDATE: Environments MUST be authentic 1930s Mexican rancho settings (old adobe houses with cracked walls, wooden fence, dirt road, cactus, dry desert mountains in background, sun-baked courtyards, rustic haciendas, candlelit adobe rooms). Golden hour, warm sunset light from side, soft shadows, dusty air visible, volumetric light. Earthy palette only: dusty beige, ochre brown, adobe brown, faded terracotta, dry sand, pale blue sky.` : isFacelessSilhouette ? `CRITICAL MANDATE: Environments MUST be authentic small Mexican middle-class house interiors (sala, cocina, recámara, comedor with warm natural light, wooden table, Talavera pottery, plaster walls, authentic Mexican domestic touches). STRICTLY FORBIDDEN from generating US luxury mansions or modern luxury interiors!` : isFinanceSketchnote ? `CRITICAL MANDATE: Environments MUST be off-white lined notebook paper with light blue lines, spiral binding on side, paper grain texture, shot with straight-on perpendicular front-facing camera angle directly facing the page (flat perspective, zero tilt). Lighting MUST be 100% identical flat uniform neutral bright studio lighting with zero changing shadows across all scenes, surrounded by small doodle icons (coins, wallet, calendar, piggy bank, calculator, bills, arrows).` : ''}
      For each location, create an exhaustive, authoritative visual blueprint with fixed architecture, materials, and permanent props:
      - Name: Clean uppercase identifier (e.g., "SARAH_KITCHEN", "RAINY_AVENUE").
      - Visual Details: Exhaustive description of room layout, walls (materials, colors, wallpapers), flooring, ceiling, permanent furniture pieces (tables, counters, chairs), window positions, permanent props, and lighting source/angle (e.g. "Warm suburban kitchen with pale sage-green shaker cabinets, white subway tile backsplash, dark walnut butcher-block counter, stainless steel sink under left-side double-hung window with warm morning sunlight casting window-frame shadows onto black-and-white checkered linoleum floor").
      CRITICAL PURPOSE: In AI image generation (Midjourney, Flux, Stable Diffusion), generating the same background requires identical prompt tokens. These exact visual details will be reused across consecutive prompts so the environment remains 100% synchronized with zero room drift!

      TASK 3: MASTER ARTISTIC & CINEMATOGRAPHY BLUEPRINT
      Create a technical layout and styling specification tailored to the narrative's soul:
      - ${isMexicanWestern ? `MEXICAN TELENOVELA WESTERN 1930s SPECIFICATIONS:
        * Master Style: Cinematic photorealism, Mexican telenovela western 1930s, ultra realistic, 8k, 85mm lens, shallow depth of field, natural skin texture with freckles, sweat, dust on clothes, no cartoon, no illustration, no filter.
        * Lighting: Golden hour, warm sunset light from side, soft shadows, dusty air visible, volumetric light.
        * Color Palette: Earthy only - dusty beige, ochre brown, adobe brown, faded terracotta, dry sand, pale blue sky. No bright colors. Slightly desaturated, sepia warm grade.
        * Environment: Old Mexican rancho, adobe houses with cracked walls, wooden fence, dirt road, cactus, dry desert mountains in background.
        * Camera: Eye level, medium close up, focus on eyes, protagonist in sharp focus, background slightly blurred.
        * Character Base (Same for all videos): Same young Mexican mestiza woman, 24 years old, long dark braid, light brown skin with freckles, sad but defiant eyes, simple dusty beige peasant dress with small blue embroidery, no makeup, no jewelry.
        * Negative Constraints: No modern clothes, no smartphones, no city, no smiling in humiliation scene, no text, no words, no logo, no blurry, no plastic skin.` : isFacelessSilhouette ? `FACELESS SILHOUETTE SPECIFICATIONS:
        * Mandatory Master Prompt Formula: [SCENE] in small mexican middle class house interior, faceless, no face visible, back view or hands only, photorealistic, cinematic lighting, natural light, shallow depth of field, 16:9, moody, Canon EOS R5, highly detailed.
        * Negative Constraints: no face, no frontal face, no clear eyes, no sexy, no lingerie, no explicit content, no US mansion, no modern luxury, no watermark, no text, no distorted hands, no extra fingers.
        * Settings: Aspect 16:9, PhotoReal ON, Alchemy ON, Guidance 7-8.
        * 3 Reusable Slots: Slot A - Semi-Silhouette (50% of video), Slot B - Full Silhouette (20% for hooks & peak moments), Slot C - Object / Hands (30% for proof & revelations).` : isTelenovela ? `TELENOVELA DRAMA SPECIFICATIONS: Semi-realistic digital painting with watercolor and oil blend texture, soft cinematic lighting (warm interior lamp contrasting with blue evening window light), highly expressive faces, modern home interior, detailed brush texture, dramatic mood, 16:9 aspect ratio, --no photorealistic, no 3d render, no real photo.` : isFinanceSketchnote ? `FINANCE SKETCHNOTE SPECIFICATIONS:
        * Camera Angle: Perfectly straight-on front-facing flat perpendicular camera view directly facing the notebook page, eye-level flat perspective, zero camera tilt, no angled shot.
        * Mascot Pose: Proper straight-on front-facing pose, face and body facing directly forward towards the camera, both dot eyes looking straight ahead, centered front view, no side profile, no turned head.
        * Lighting: 100% identical flat uniform neutral bright studio lighting across the entire page, completely even diffuse illumination, zero directional shadows, no lighting changes between scenes.
        * Master Style: Finance sketchnote storyboard scene, SAME recurring gender-neutral stick figure mascot with backwards baseball cap and hoodie, black 0.5mm fineliner pen wobbly hand-drawn lines, off-white lined notebook paper with light blue lines, spiral binding on side, paper grain texture, SCENE ACTION: [SPECIFIC ACTION], mint green highlighter #A8E5A0 ONLY accent color for all highlights and emphasis, handwritten bold text "[PUNCHY PHRASE]" with green highlighter behind, small doodle icons coins, wallet, calendar around, consistent neutral character identical in every scene, cute educational, 4k.
        * Negative Constraints: no angled shot, no tilted camera, no perspective tilt, no dynamic Dutch angle, no side profile, no turned head, no turned away, no girl, no female features, no bun, no photorealistic, no changing lighting, no directional sunlight, no moody lighting, no dramatic shadows, no uneven light, no dark corners, no other colors except black and mint green #A8E5A0.
        * Settings: Straight-on flat front camera, 100% uniform studio lighting, proper front-facing mascot, 16:9 or 9:16 aspect ratio, black 0.5mm fineliner pen on off-white lined notebook paper, mint green highlighter #A8E5A0 accent only.` : isQalbNoor ? `SACRED GEOMETRY SPECS: Palette (Midnight Blue #0B1D3A, Sacred Gold #C9A86B, Sage Green #6A8F7B, Warm Sand #E8DCC4), volumetric light ray behavior, faint 8-pointed Islamic geometric star patterns at 10% opacity, and placement of the tiny gold crescent in the bottom center.` : isStickman ? `2D ANIMATED ENVIRONMENT SPECS: Layout of 2D illustrated background environments with perspective floor lines, walls, furniture, vibrant color fills, clean ink outlines, and dynamic animation motion lines.` : `TECHNICAL LIGHTING & CAMERA SPECS: Lens type (35mm anamorphic), lighting angles, chiaroscuro/atmospheric effects, and authentic surfaces.`}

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
                  appearance: { type: Type.STRING },
                  dressColor: { 
                    type: Type.STRING, 
                    description: "Specific locked clothing colors, e.g. 'Navy Blue & Crisp White' or 'Crimson Red & Charcoal Black'" 
                  },
                  outfit: { 
                    type: Type.STRING, 
                    description: "Specific locked wardrobe items, e.g. 'Bespoke navy blue blazer, crisp white button-down shirt, dark trousers, black leather shoes'" 
                  }
                },
                required: ["name", "appearance", "dressColor", "outfit"]
              }
            },
            environments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  visualDetails: { type: Type.STRING }
                },
                required: ["name", "visualDetails"]
              }
            },
            style: { type: Type.STRING }
          },
          required: ["characters", "environments", "style"]
        }
      }
    });
  }, 2, 1000);

  const rawText = getResponseText(response);
  let parsed: any = {};
  if (rawText) {
    try {
      parsed = JSON.parse(cleanJson(rawText));
    } catch {
      const match = rawText.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          parsed = JSON.parse(match[0]);
        } catch {
          parsed = {};
        }
      }
    }
  }

  const rawCharacters: any[] = Array.isArray(parsed?.characters) ? parsed.characters : [];
  const characters: CharacterReference[] = rawCharacters.map((c: any) => {
    const extractedColor = extractDressColorFromText((c.appearance || '') + ' ' + (c.outfit || ''));
    return {
      name: c.name || '',
      appearance: c.appearance || '',
      dressColor: c.dressColor || extractedColor || 'Consistent Palette',
      outfit: c.outfit || c.appearance || ''
    };
  });

  return {
    characters,
    environments: Array.isArray(parsed?.environments) ? parsed.environments : [],
    style: parsed?.style || ''
  };
}

/**
 * Automatically extracts the input variables needed for thumbnail and YouTube metadata from the narrative script in the script's primary language.
 */
export async function extractPackagingInputsFromScript(
  script: string,
  existingInputs?: Partial<PackagingInputs>,
  characters?: CharacterReference[],
  targetLanguage?: string
): Promise<PackagingInputs> {
  const cleanText = script.substring(0, 50000).trim();
  if (!cleanText) {
    return {
      ...DEFAULT_PACKAGING_INPUTS,
      ...existingInputs
    };
  }

  // Determine target language if not provided or set to Auto Detect
  let resolvedLang = targetLanguage;
  if (!resolvedLang || resolvedLang === 'Auto Detect') {
    if (existingInputs?.language && existingInputs.language !== 'Auto Detect') {
      resolvedLang = existingInputs.language;
    } else {
      try {
        resolvedLang = await detectLanguage(cleanText);
      } catch {
        resolvedLang = 'Spanish';
      }
    }
  }

  const existingCharNames = characters?.map(c => 
    `"${c.name}": ${c.appearance}${c.dressColor ? ` | Locked Dress Color: ${c.dressColor}` : ''}${c.outfit ? ` | Locked Outfit: ${c.outfit}` : ''}`
  ).join('\n') || '';

  const prompt = `Carefully analyze this narrative story or screenplay excerpt:
"""
${cleanText}
"""

TARGET LANGUAGE: "${resolvedLang}".
CRITICAL LANGUAGE MANDATE:
All extracted descriptive and narrative fields (internalTitle, protagonistJob, proofObject, humiliationQuote, ceoVisualDesc, accompliceVisualDesc, protagonistVisualDesc, summary3Lines) MUST BE EXTRACTED AND WRITTEN IN ${resolvedLang} (the exact language of the narrative script)!

CANONICAL CHARACTER CONSISTENCY (MANDATORY):
Identify the canonical uppercase names of the key characters to maintain 100% consistency across the storyboard and thumbnail:
• protagonistName: The canonical uppercase name of the mistreated underdog protagonist (e.g., MATEO, SARAH, ELENA).
• antagonistName: The canonical uppercase name of the arrogant antagonist or partner (e.g., DIEGO, MR_HARRINGTON, VALENTINA).
• accompliceName: The canonical uppercase name of the accomplice relative, in-law, or co-conspirator if present (e.g., DOÑA_CARMEN, PATRICIA).
${existingCharNames ? `Existing project characters for reference:\n${existingCharNames}` : ''}

Key fields to extract in ${resolvedLang}:
1. internalTitle: Intriguing internal formula title.
2. genre: Determine if the core power struggle is "CORPORATE", "SURVIVAL", "INFIDELITY", or "INHERITANCE".
3. protagonistName: Exact canonical name of the protagonist.
4. antagonistName: Exact canonical name of the primary antagonist.
5. accompliceName: Exact canonical name of the accomplice (if applicable).
6. protagonistJob: The humble trade or role of the protagonist in ${resolvedLang}.
7. cityYear: Implicit or plausible city and setting year.
8. proofObject: The physical or digital smoking-gun evidence in ${resolvedLang}.
9. humiliationQuote: The exact or adapted most cutting, memorable insult in ${resolvedLang}.
10. ceoVisualDesc: Realistic visual description of the antagonist in ${resolvedLang}, including their locked wardrobe and specific dress colors (e.g., bespoke navy blue tailored suit).
11. accompliceVisualDesc: Realistic visual description of the accomplice in ${resolvedLang} (if applicable).
12. protagonistVisualDesc: Realistic visual description of the underdog protagonist in ${resolvedLang}, including their signature wardrobe and specific clothing colors (e.g., worn olive-green jacket over faded denim).
13. summary3Lines: Exact 3-line summary in ${resolvedLang}:
   Line 1: The initial public humiliation or injustice.
   Line 2: The uncovering of the devastating secret via the proof object.
   Line 3: The impending retribution and turning tables (WITHOUT spoiling the final outcome).

Respond strictly in valid JSON format.`;

  const response = await callWithRetry(async () => {
    return await generateContentWithFallback({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            internalTitle: { type: Type.STRING },
            genre: { type: Type.STRING, enum: ["CORPORATE", "SURVIVAL", "INFIDELITY", "INHERITANCE"] },
            protagonistName: { type: Type.STRING, description: "Canonical uppercase name of protagonist" },
            antagonistName: { type: Type.STRING, description: "Canonical uppercase name of antagonist" },
            accompliceName: { type: Type.STRING, description: "Canonical uppercase name of accomplice if present" },
            protagonistJob: { type: Type.STRING },
            cityYear: { type: Type.STRING },
            proofObject: { type: Type.STRING },
            humiliationQuote: { type: Type.STRING },
            ceoVisualDesc: { type: Type.STRING },
            accompliceVisualDesc: { type: Type.STRING, description: "Visual description of accomplice family member, in-law, or relative if present" },
            protagonistVisualDesc: { type: Type.STRING },
            summary3Lines: { type: Type.STRING }
          },
          required: [
            "internalTitle", 
            "genre", 
            "protagonistName",
            "antagonistName",
            "protagonistJob", 
            "cityYear", 
            "proofObject", 
            "humiliationQuote", 
            "ceoVisualDesc", 
            "protagonistVisualDesc", 
            "summary3Lines"
          ]
        }
      }
    });
  }, 2, 1000);

  try {
    const rawText = getResponseText(response);
    let parsed: any = {};
    if (rawText) {
      try {
        parsed = JSON.parse(cleanJson(rawText));
      } catch {
        const match = rawText.match(/\{[\s\S]*\}/);
        if (match) {
          try {
            parsed = JSON.parse(match[0]);
          } catch {
            parsed = {};
          }
        }
      }
    }
    const validGenres = ["CORPORATE", "SURVIVAL", "INFIDELITY", "INHERITANCE"];
    const resolvedGenre = validGenres.includes(parsed?.genre) ? parsed.genre : 'CORPORATE';

    return {
      preset: existingInputs?.preset || 'lo-que-nadie-vio',
      thumbnailPreset: existingInputs?.thumbnailPreset || DEFAULT_PACKAGING_INPUTS.thumbnailPreset,
      titleDescPreset: existingInputs?.titleDescPreset || DEFAULT_PACKAGING_INPUTS.titleDescPreset,
      language: resolvedLang,
      internalTitle: parsed?.internalTitle || existingInputs?.internalTitle || '',
      genre: resolvedGenre,
      protagonistName: parsed?.protagonistName || existingInputs?.protagonistName || (characters && characters[0]?.name) || '',
      antagonistName: parsed?.antagonistName || existingInputs?.antagonistName || (characters && characters[1]?.name) || '',
      accompliceName: parsed?.accompliceName || existingInputs?.accompliceName || '',
      protagonistJob: parsed?.protagonistJob || existingInputs?.protagonistJob || '',
      cityYear: parsed?.cityYear || existingInputs?.cityYear || 'Metro City 2026',
      proofObject: parsed?.proofObject || existingInputs?.proofObject || '',
      humiliationQuote: parsed?.humiliationQuote || existingInputs?.humiliationQuote || '',
      ceoVisualDesc: parsed?.ceoVisualDesc || existingInputs?.ceoVisualDesc || '',
      accompliceVisualDesc: parsed?.accompliceVisualDesc || existingInputs?.accompliceVisualDesc || '',
      protagonistVisualDesc: parsed?.protagonistVisualDesc || existingInputs?.protagonistVisualDesc || '',
      summary3Lines: parsed?.summary3Lines || existingInputs?.summary3Lines || ''
    };
  } catch (err) {
    console.error("Failed to parse extracted packaging inputs:", err);
    return {
      ...DEFAULT_PACKAGING_INPUTS,
      language: resolvedLang,
      ...existingInputs
    };
  }
}

/**
 * Generates the master Thumbnail Image Prompt (1280x720) and YouTube Titles + Description matching the script's language and character names.
 */
export async function generateThumbnailAndPackaging(
  inputs: PackagingInputs,
  script?: string,
  characters?: CharacterReference[],
  stylePrompt?: string,
  resolvedLanguage?: string
): Promise<PackagingResult> {
  const presetConfig = CHANNEL_PRESETS[inputs.preset] || CHANNEL_PRESETS['lo-que-nadie-vio'];

  // Resolve target language
  let targetLang = (resolvedLanguage && resolvedLanguage !== 'Auto Detect')
    ? resolvedLanguage
    : (inputs.language && inputs.language !== 'Auto Detect' ? inputs.language : '');

  if (!targetLang && script && script.trim()) {
    try {
      targetLang = await detectLanguage(script);
    } catch {
      targetLang = 'Spanish';
    }
  }
  if (!targetLang) targetLang = 'Spanish';

  const isSpanish = targetLang.toLowerCase().includes('span') || targetLang.toLowerCase().includes('españ');

  const protagonistName = inputs.protagonistName?.trim() || (characters && characters[0]?.name) || 'PROTAGONIST';
  const antagonistName = inputs.antagonistName?.trim() || (characters && characters[1]?.name) || 'ANTAGONIST';

  const masterPrompt = presetConfig.buildPrompt(inputs, script, characters, targetLang);

  const response = await callWithRetry(async () => {
    return await generateContentWithFallback({
      model: GEMINI_MODEL,
      contents: masterPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            thumbnailPrompt: { 
              type: Type.STRING,
              description: `Single continuous descriptive cinematic image prompt paragraph (1280x720px, 16:9) ready to paste into Midjourney/Flux. MUST be written in ${targetLang} and MUST explicitly cite canonical character names (${protagonistName}, ${antagonistName}) for visual consistency.`
            },
            overlayTextSuggestion: { 
              type: Type.STRING,
              description: `2 to 3 impact words in all-caps in ${targetLang} (e.g. in Spanish: 'BASURA INÚTIL', 'SOLO AMIGA', 'ESTÁS DESPEDIDO'; in English: 'WORTHLESS TRASH', 'YOU ARE FIRED').`
            },
            titles: {
              type: Type.OBJECT,
              properties: {
                variantA: { 
                  type: Type.STRING,
                  description: `Direct variant in ${targetLang} between 60-100 characters, no all-caps, high CTR.`
                },
                variantB: { 
                  type: Type.STRING,
                  description: `Intrigue / Question variant in ${targetLang} between 60-100 characters, no all-caps.`
                },
                variantC: { 
                  type: Type.STRING,
                  description: `Proof-object focused variant in ${targetLang} between 60-100 characters, no all-caps.`
                }
              },
              required: ["variantA", "variantB", "variantC"]
            },
            description: {
              type: Type.OBJECT,
              properties: {
                hookLine: { 
                  type: Type.STRING,
                  description: `Magnetic first sentence in ${targetLang} visible in YouTube preview before 'Show more'.`
                },
                contextParagraph: { 
                  type: Type.STRING,
                  description: `2-3 sentences in ${targetLang} providing context without any spoilers of the outcome.`
                },
                callToAction: { 
                  type: Type.STRING,
                  description: `${targetLang} subscribe + notification bell + opinion comment prompt.`
                },
                pinnedCommentQuestion: { 
                  type: Type.STRING,
                  description: `Controversial moral question in ${targetLang} designed to drive high comment velocity.`
                },
                hashtags: { 
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: `5 relevant hashtags in ${targetLang}.`
                },
                timestampMarkers: { 
                  type: Type.STRING,
                  description: `Timestamp template with [00:00] placeholders in ${targetLang}.`
                }
              },
              required: [
                "hookLine", 
                "contextParagraph", 
                "callToAction", 
                "pinnedCommentQuestion", 
                "hashtags", 
                "timestampMarkers"
              ]
            },
            v7CopySet: {
              type: Type.OBJECT,
              description: "Master V7.0 5-line locked copy set (28-40 words total) and scene role breakdowns",
              properties: {
                storyGenreDetected: { type: Type.STRING },
                coreLocationDetected: { type: Type.STRING },
                coreRelationDetected: { type: Type.STRING },
                villainQuoteCandidatesScored: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      quote: { type: Type.STRING },
                      realism_1_10: { type: Type.NUMBER },
                      anger_1_10: { type: Type.NUMBER },
                      total: { type: Type.NUMBER }
                    }
                  }
                },
                villainQuoteSelected: { type: Type.STRING },
                setupWhite: { type: Type.STRING, description: "9-12 words relation + betrayal + location. e.g. 'My Husband And Son Left Me In Our Japan Hotel'" },
                villainQuoteCyan: { type: Type.STRING, description: "2 sentences, 2nd dismissive command max 8 words. e.g. 'It's my vision now. Deal with it.'" },
                heroReactionPink: { type: Type.STRING, description: "4-7 words calm power opposite of expected. e.g. 'I Didn't Cry. I Smiled.'" },
                twistYellow: { type: Type.STRING, description: "Anchor + low-effort high-impact action hiding method. e.g. 'The Next Morning I Made One Phone Call'" },
                payoffRed: { type: Type.STRING, description: "All caps vague shock aftermath 5-8 words. e.g. 'WHAT I DID SHOCKED THEM ALL'" },
                totalWordCount: { type: Type.NUMBER },
                mainWomanDynamic: { type: Type.STRING },
                backgroundSceneTurningPoint: { type: Type.STRING },
                circle1ScriptScene: { type: Type.STRING },
                circle2ScriptScene: { type: Type.STRING },
                circle3ScriptScene: { type: Type.STRING }
              }
            },
            justiceStamp: {
              type: Type.OBJECT,
              description: "Justice Stamp style (Velvet Exit) 3 variations of SETUP / INSULT / PAYOFF and ready Ideogram prompts",
              properties: {
                protagonistDescription: { type: Type.STRING },
                variations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.NUMBER },
                      setup: { type: Type.STRING, description: "4-6 words, first person, white. e.g. 'My husband said I'm worthless'" },
                      insult: { type: Type.STRING, description: "4-6 words, ALL CAPS, cyan, most cruel quote from script. e.g. 'YOU'RE NOTHING WITHOUT ME'" },
                      payoff: { type: Type.STRING, description: "Action + specific time, yellow on red stamp, strong verb. e.g. 'DIVORCED HIM AT 3AM'" },
                      totalWords: { type: Type.NUMBER },
                      ideogramPrompt: { type: Type.STRING, description: "Full ready-to-paste Ideogram 2.0 prompt matching the exact template" }
                    },
                    required: ["id", "setup", "insult", "payoff", "ideogramPrompt"]
                  }
                }
              }
            },
            storyWall: {
              type: Type.OBJECT,
              description: "Story Wall (Velvet Exit Long Text) 3 variations of 8-10 lines and ready Ideogram prompts",
              properties: {
                protagonistDescription: { type: Type.STRING },
                variations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.NUMBER },
                      lines: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            lineNum: { type: Type.NUMBER },
                            text: { type: Type.STRING, description: "Under 35 chars per line, broken by phrase" },
                            color: { type: Type.STRING, enum: ["white", "cyan", "yellow", "pink", "yellow-bar", "red-bar"] },
                            role: { type: Type.STRING, enum: ["hook-setup", "cruel-quote", "escalation", "payoff-bar"] }
                          },
                          required: ["lineNum", "text", "color", "role"]
                        }
                      },
                      bottomBar1Yellow: { type: Type.STRING, description: "Yellow highlight bar with black text" },
                      bottomBar2Red: { type: Type.STRING, description: "Red highlight bar with yellow text (ultimate payoff with time, e.g. THAT'S WHEN HIS SMILE DISAPPEARED FOREVER)" },
                      ideogramPrompt: { type: Type.STRING, description: "Ready-to-paste Ideogram prompt" }
                    },
                    required: ["id", "lines", "bottomBar1Yellow", "bottomBar2Red", "ideogramPrompt"]
                  }
                }
              }
            }
          },
          required: ["thumbnailPrompt", "overlayTextSuggestion", "titles", "description"]
        }
      }
    });
  }, 2, 1200);

  const rawText = getResponseText(response);
  let parsed: any = null;

  if (rawText) {
    try {
      parsed = JSON.parse(cleanJson(rawText));
    } catch {
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[0]);
        } catch {
          parsed = null;
        }
      }
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    console.warn("Generating high-quality fallback packaging metadata.");
    parsed = {};
  }

  // Master V7.0 Copy Set Extraction & Formatting
  let parsedV7: V7ThumbnailCopySet | undefined = undefined;
  const rawV7 = parsed?.v7CopySet || parsed?.COPY_SET_SINGLE_ANGER_NIGHT;
  const isMasterV7 = inputs.thumbnailPreset === 'master-v7-night-lshape' || inputs.preset === 'v7-drama-revenge';

  if (rawV7 || isMasterV7) {
    const setupWhite = rawV7?.setup_white_REWRITTEN || rawV7?.setupWhite || (isSpanish
      ? 'Mi Esposo Y Mi Hijo Me Abandonaron En Nuestro Hotel De Kioto'
      : 'My Husband And Son Left Me In Our Japan Hotel');
    const villainQuoteCyan = rawV7?.villain_quote_cyan_REWRITTEN || rawV7?.villainQuoteCyan || (inputs.humiliationQuote
      ? `${inputs.humiliationQuote}. Deal with it.`
      : (isSpanish ? 'Es mi visión ahora. Acéptalo.' : "It's my vision now. Deal with it."));
    const heroReactionPink = rawV7?.hero_reaction_pink_REWRITTEN || rawV7?.heroReactionPink || (isSpanish
      ? 'No Lloré. Sonreí.'
      : "I Didn't Cry. I Smiled.");
    const twistYellow = rawV7?.twist_yellow_REWRITTEN || rawV7?.twistYellow || (isSpanish
      ? 'A La Mañana Siguiente Hice Una Sola Llamada'
      : 'The Next Morning I Made One Phone Call');
    const payoffRed = rawV7?.payoff_red_REWRITTEN || rawV7?.payoffRed || (isSpanish
      ? 'LO QUE HICE LOS DEJÓ EN SHOCK'
      : 'WHAT I DID SHOCKED THEM ALL');

    const totalWords = [setupWhite, villainQuoteCyan, heroReactionPink, twistYellow, payoffRed]
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;

    parsedV7 = {
      storyGenreDetected: parsed?.story_genre_detected || rawV7?.storyGenreDetected || 'Family travel abandonment / betrayal',
      coreLocationDetected: parsed?.core_location_detected || rawV7?.coreLocationDetected || inputs.cityYear || 'Japan Hotel',
      coreRelationDetected: parsed?.core_relation_detected || rawV7?.coreRelationDetected || 'Husband and Son',
      villainQuoteCandidatesScored: rawV7?.villainQuoteCandidatesScored || parsed?.villain_quote_candidates_scored || [],
      villainQuoteSelected: parsed?.villain_quote_selected || rawV7?.villainQuoteSelected || inputs.humiliationQuote || villainQuoteCyan,
      setupWhite,
      villainQuoteCyan,
      heroReactionPink,
      twistYellow,
      payoffRed,
      totalWordCount: rawV7?.totalWordCount || totalWords,
      mainWomanDynamic: parsed?.main_woman_DYNAMIC || rawV7?.mainWomanDynamic || '36-45 elegant woman, arms crossed confident calm sharp focus, climate-appropriate elegant dark trench coat',
      backgroundSceneTurningPoint: parsed?.visual_roles_ENFORCED_DEDUPLICATION?.background_scene_TURNING_POINT || rawV7?.backgroundSceneTurningPoint || 'Luxury hotel front desk at night, general manager bowing deeply handing master suite VIP key card, warm blurred bokeh',
      circle1ScriptScene: parsed?.visual_roles_ENFORCED_DEDUPLICATION?.circle_1_SCRIPT_SCENE || rawV7?.circle1ScriptScene || 'Empty hotel bed with crumpled note proving cold abandonment',
      circle2ScriptScene: parsed?.visual_roles_ENFORCED_DEDUPLICATION?.circle_2_SCRIPT_SCENE || rawV7?.circle2ScriptScene || 'Silver suitcase alone in dark dimly lit hotel corridor showing complete isolation',
      circle3ScriptScene: parsed?.visual_roles_ENFORCED_DEDUPLICATION?.circle_3_SCRIPT_SCENE || rawV7?.circle3ScriptScene || 'Glowing smartphone screen executing platinum bank freeze and private booking confirmation'
    };
  }

  // Justice Stamp (Velvet Exit) Extraction & Formatting
  const isJusticeStamp = inputs.thumbnailPreset === 'justice-stamp-velvet-exit' || inputs.preset === 'velvet-exit-storytelling' || !!parsed?.justiceStamp;
  let parsedJusticeStamp: JusticeStampResult | undefined = undefined;

  if (isJusticeStamp) {
    const rawJS = parsed?.justiceStamp;
    const makeIdeogramPrompt = (setupText: string, insultText: string, payoffText: string) => {
      return `Ideogram Prompt: 16:9 YouTube thumbnail, 1280x720, pure black background #050505, right side 40% close-up serious strong woman age 35-42 dark hair black t-shirt dramatic Rembrandt lighting looking left, left side 60% stacked left-aligned text: top small white Montserrat Bold 42pt "${setupText}", middle HUGE cyan #00D1FF Anton 110pt heavy 14px black stroke distressed texture all caps "${insultText}", bottom distressed red stamp rectangle #E30613 rotated -5deg with yellow paint splatter and thick border, yellow bold text #FFD400 Montserrat Black 68pt all caps inside "${payoffText}", high contrast, ultra sharp, photorealistic, storytelling podcast thumbnail style -- no white background, no smile, no clutter`;
    };

    const defaultVariations: JusticeStampVariation[] = [
      {
        id: 1,
        setup: isSpanish ? "Mi esposo dijo que no valgo nada" : "My husband said I'm worthless",
        insult: inputs.humiliationQuote ? inputs.humiliationQuote.toUpperCase() : (isSpanish ? "NO ERES NADA SIN MÍ" : "YOU'RE NOTHING WITHOUT ME"),
        payoff: isSpanish ? "ME DIVORCIÉ A LAS 3AM" : "DIVORCED HIM AT 3AM",
        totalWords: 13,
        ideogramPrompt: ""
      },
      {
        id: 2,
        setup: isSpanish ? "Mi familia me dejó sin nada" : "Family said I had no rights",
        insult: isSpanish ? "LÁRGATE DE ESTA CASA" : "GET OUT OF MY HOUSE",
        payoff: isSpanish ? "LOS DESALOJÉ AL AMANECER" : "EVICTED THEM AT 6AM",
        totalWords: 12,
        ideogramPrompt: ""
      },
      {
        id: 3,
        setup: isSpanish ? "Mi jefe me humilló en público" : "Boss said I was easily replaced",
        insult: isSpanish ? "ESTÁS DESPEDIDA Y ARRUINADA" : "YOU'RE FIRED AND FINISHED",
        payoff: isSpanish ? "COMPRÉ SU EMPRESA A LAS 9AM" : "BOUGHT HIS COMPANY AT 9AM",
        totalWords: 13,
        ideogramPrompt: ""
      }
    ];

    let variations: JusticeStampVariation[] = [];

    if (Array.isArray(rawJS?.variations) && rawJS.variations.length > 0) {
      variations = rawJS.variations.map((v: any, idx: number) => {
        const fallbackV = defaultVariations[idx % defaultVariations.length];
        const setup = (v.setup || fallbackV.setup).trim();
        const insult = (v.insult || fallbackV.insult).trim().toUpperCase();
        const payoff = (v.payoff || fallbackV.payoff).trim().toUpperCase();
        const totalWords = [setup, insult, payoff].join(' ').split(/\s+/).filter(Boolean).length;
        const ideogramPrompt = (v.ideogramPrompt && v.ideogramPrompt.includes('16:9 YouTube thumbnail'))
          ? v.ideogramPrompt.trim()
          : makeIdeogramPrompt(setup, insult, payoff);

        return {
          id: idx + 1,
          setup,
          insult,
          payoff,
          totalWords,
          ideogramPrompt
        };
      });
    } else {
      variations = defaultVariations.map((v) => ({
        ...v,
        ideogramPrompt: makeIdeogramPrompt(v.setup, v.insult, v.payoff)
      }));
    }

    parsedJusticeStamp = {
      protagonistDescription: rawJS?.protagonistDescription || inputs.protagonistVisualDesc || '35-42 serious strong woman, dark hair, black t-shirt, dramatic Rembrandt lighting looking left',
      variations
    };
  }

  // Story Wall (Velvet Exit Long Text) Extraction & Formatting
  const isStoryWall = inputs.thumbnailPreset === 'story-wall-long-text' || inputs.preset === 'story-wall-drama' || !!parsed?.storyWall;
  let parsedStoryWall: StoryWallResult | undefined = undefined;

  if (isStoryWall) {
    const rawSW = parsed?.storyWall;

    const makeStoryWallIdeogramPrompt = (lines: StoryWallLine[]) => {
      const lineDetails = lines.map((l) => {
        if (l.color === 'yellow-bar') {
          return `Line ${l.lineNum} inside solid yellow highlight bar #FFEB00 with black bold text "${l.text}"`;
        }
        if (l.color === 'red-bar') {
          return `Line ${l.lineNum} inside solid red highlight bar #FF0000 with yellow bold text #FFFF00 "${l.text}"`;
        }
        const colorLabel = l.color === 'white' ? 'white #FFFFFF' : l.color === 'cyan' ? 'cyan #00E5FF all caps' : l.color === 'yellow' ? 'yellow #FFEB00 all caps' : 'pink #FF6EC7 all caps';
        return `Line ${l.lineNum} ${colorLabel} "${l.text}"`;
      }).join(', ');

      return `16:9 YouTube thumbnail, 1280x720, pure black background, left side 70% filled edge to edge with ${lines.length} lines of ultra bold condensed sans-serif Anton / Oswald ExtraBold, 58pt, tight line spacing 75%, heavy 12px black stroke on all text: ${lineDetails}, bottom two lines inside solid yellow and red highlight bars, right side 30% close-up serious woman age 38 black shirt dramatic side lighting looking at text, photorealistic, high CTR long text storytelling thumbnail style like Velvet Exit`;
    };

    const defaultLinesVar1: StoryWallLine[] = isSpanish ? [
      { lineNum: 1, text: "Mi esposo me dejó en la calle", color: "white", role: "hook-setup" },
      { lineNum: 2, text: "diciendo que no valía nada.", color: "white", role: "hook-setup" },
      { lineNum: 3, text: "“NO ERES NADIE SIN MÍ,", color: "cyan", role: "cruel-quote" },
      { lineNum: 4, text: "ESTA CASA ES MÍA.”", color: "cyan", role: "cruel-quote" },
      { lineNum: 5, text: "Pero no sabía que la herencia", color: "yellow", role: "escalation" },
      { lineNum: 6, text: "estaba solo a mi nombre.", color: "yellow", role: "escalation" },
      { lineNum: 7, text: "A LAS 3:00 AM FIRMÉ LA ORDEN.", color: "yellow-bar", role: "payoff-bar" },
      { lineNum: 8, text: "AHÍ SE LE BORRÓ LA SONRISA PARA SIEMPRE.", color: "red-bar", role: "payoff-bar" }
    ] : [
      { lineNum: 1, text: "My husband kicked me out", color: "white", role: "hook-setup" },
      { lineNum: 2, text: "saying I had zero value.", color: "white", role: "hook-setup" },
      { lineNum: 3, text: "“YOU ARE NOTHING WITHOUT ME,", color: "cyan", role: "cruel-quote" },
      { lineNum: 4, text: "EVERYTHING IS MINE.”", color: "cyan", role: "cruel-quote" },
      { lineNum: 5, text: "He forgot whose name", color: "yellow", role: "escalation" },
      { lineNum: 6, text: "was on the original deed.", color: "yellow", role: "escalation" },
      { lineNum: 7, text: "AT 3:00 AM I SIGNED THE EVICTION.", color: "yellow-bar", role: "payoff-bar" },
      { lineNum: 8, text: "THAT'S WHEN HIS SMILE DISAPPEARED FOREVER.", color: "red-bar", role: "payoff-bar" }
    ];

    const defaultLinesVar2: StoryWallLine[] = isSpanish ? [
      { lineNum: 1, text: "Mis suegros me humillaron", color: "white", role: "hook-setup" },
      { lineNum: 2, text: "delante de toda la familia.", color: "white", role: "hook-setup" },
      { lineNum: 3, text: "“LÁRGATE DE ESTA MESA,", color: "cyan", role: "cruel-quote" },
      { lineNum: 4, text: "NO TIENES DERECHO A NADA.”", color: "cyan", role: "cruel-quote" },
      { lineNum: 5, text: "Sonreí en silencio y abrí", color: "pink", role: "escalation" },
      { lineNum: 6, text: "la carpeta del testamento real.", color: "pink", role: "escalation" },
      { lineNum: 7, text: "A LAS 6:00 AM LLEGÓ LA POLICÍA.", color: "yellow-bar", role: "payoff-bar" },
      { lineNum: 8, text: "LOS SAQUÉ A TODOS DE MI PROPIEDAD.", color: "red-bar", role: "payoff-bar" }
    ] : [
      { lineNum: 1, text: "My in-laws mocked me", color: "white", role: "hook-setup" },
      { lineNum: 2, text: "in front of the whole family.", color: "white", role: "hook-setup" },
      { lineNum: 3, text: "“LEAVE THIS TABLE AT ONCE,", color: "cyan", role: "cruel-quote" },
      { lineNum: 4, text: "YOU OWN NOTHING HERE.”", color: "cyan", role: "cruel-quote" },
      { lineNum: 5, text: "I smiled quietly and opened", color: "pink", role: "escalation" },
      { lineNum: 6, text: "the original sealed testament.", color: "pink", role: "escalation" },
      { lineNum: 7, text: "AT 6:00 AM THE POLICE ARRIVED.", color: "yellow-bar", role: "payoff-bar" },
      { lineNum: 8, text: "THEY WERE ALL REMOVED IN TEARS.", color: "red-bar", role: "payoff-bar" }
    ];

    const defaultLinesVar3: StoryWallLine[] = isSpanish ? [
      { lineNum: 1, text: "Mi jefe me despidió", color: "white", role: "hook-setup" },
      { lineNum: 2, text: "robando todo mi trabajo.", color: "white", role: "hook-setup" },
      { lineNum: 3, text: "“ERES FÁCIL DE REEMPLAZAR,", color: "cyan", role: "cruel-quote" },
      { lineNum: 4, text: "NO VALES NADA AQUÍ.”", color: "cyan", role: "cruel-quote" },
      { lineNum: 5, text: "Llamé a la junta de accionistas", color: "yellow", role: "escalation" },
      { lineNum: 6, text: "con todas las pruebas forenses.", color: "yellow", role: "escalation" },
      { lineNum: 7, text: "A LAS 9:00 AM COMPRÉ LA EMPRESA.", color: "yellow-bar", role: "payoff-bar" },
      { lineNum: 8, text: "LE ENTREGUÉ SU PROPIO DESPIDO.", color: "red-bar", role: "payoff-bar" }
    ] : [
      { lineNum: 1, text: "My boss fired me publicly", color: "white", role: "hook-setup" },
      { lineNum: 2, text: "after stealing my multi-million deal.", color: "white", role: "hook-setup" },
      { lineNum: 3, text: "“YOU ARE EASILY REPLACED,", color: "cyan", role: "cruel-quote" },
      { lineNum: 4, text: "YOU HAVE ZERO LEVERAGE.”", color: "cyan", role: "cruel-quote" },
      { lineNum: 5, text: "I called the majority shareholders", color: "yellow", role: "escalation" },
      { lineNum: 6, text: "with the forensic bank records.", color: "yellow", role: "escalation" },
      { lineNum: 7, text: "AT 9:00 AM I BOUGHT HIS COMPANY.", color: "yellow-bar", role: "payoff-bar" },
      { lineNum: 8, text: "I PERSONALLY SIGNED HIS TERMINATION.", color: "red-bar", role: "payoff-bar" }
    ];

    const defaultSets = [defaultLinesVar1, defaultLinesVar2, defaultLinesVar3];

    let variations: StoryWallVariation[] = [];

    if (Array.isArray(rawSW?.variations) && rawSW.variations.length > 0) {
      variations = rawSW.variations.map((v: any, idx: number) => {
        const fallbackLines = defaultSets[idx % defaultSets.length];
        const lines: StoryWallLine[] = Array.isArray(v.lines) && v.lines.length >= 6
          ? v.lines.map((l: any, lIdx: number) => {
              const defaultLine = fallbackLines[lIdx] || fallbackLines[fallbackLines.length - 1];
              let lineText = (l.text || defaultLine.text).trim();
              if (lineText.length > 35) {
                lineText = lineText.substring(0, 35).trim();
              }
              const color = (l.color || defaultLine.color);
              const role = (l.role || defaultLine.role);
              return {
                lineNum: lIdx + 1,
                text: (color === 'cyan' || color === 'yellow' || color === 'pink' || color === 'yellow-bar' || color === 'red-bar')
                  ? lineText.toUpperCase()
                  : lineText,
                color,
                role
              };
            })
          : fallbackLines;

        const yellowBar = v.bottomBar1Yellow || lines.find(l => l.color === 'yellow-bar')?.text || fallbackLines[6].text;
        const redBar = v.bottomBar2Red || lines.find(l => l.color === 'red-bar')?.text || fallbackLines[7].text;
        const formattedLinesText = lines.map(l => `Line ${l.lineNum} [${l.color}]: ${l.text}`).join('\n');
        const ideogramPrompt = (v.ideogramPrompt && v.ideogramPrompt.includes('16:9 YouTube thumbnail'))
          ? v.ideogramPrompt.trim()
          : makeStoryWallIdeogramPrompt(lines);

        return {
          id: idx + 1,
          lines,
          formattedLinesText,
          bottomBar1Yellow: yellowBar,
          bottomBar2Red: redBar,
          ideogramPrompt
        };
      });
    } else {
      variations = defaultSets.map((lines, idx) => ({
        id: idx + 1,
        lines,
        formattedLinesText: lines.map(l => `Line ${l.lineNum} [${l.color}]: ${l.text}`).join('\n'),
        bottomBar1Yellow: lines[6].text,
        bottomBar2Red: lines[7].text,
        ideogramPrompt: makeStoryWallIdeogramPrompt(lines)
      }));
    }

    parsedStoryWall = {
      protagonistDescription: rawSW?.protagonistDescription || inputs.protagonistVisualDesc || 'close-up serious woman age 38, black shirt, dramatic side lighting looking at text',
      variations
    };
  }

  const defaultHashtags = isSpanish ? [
    "#HistoriasDeVida", 
    "#VenganzaJusta", 
    "#Justicia", 
    "#DramaLaboral", 
    "#VerdadOculta"
  ] : [
    "#LifeStories", 
    "#UnderdogRevenge", 
    "#JusticeServed", 
    "#WorkplaceDrama", 
    "#UntoldTruth"
  ];

  const rawHashtags = Array.isArray(parsed?.description?.hashtags) 
    ? parsed.description.hashtags 
    : defaultHashtags;

  const cleanHashtags = rawHashtags
    .filter((t: any) => t && typeof t === 'string')
    .map((t: string) => {
      const trimmed = t.trim();
      return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
    });

  const isMexicanWesternThumb = inputs.thumbnailPreset === 'mexican-western-1930s';
  const masterV7Prompt = parsedV7 ? `Photorealistic YouTube thumbnail 1280x720 16:9 NIGHT, foreground left 30% main woman [${parsedV7.mainWomanDynamic || '36-45 elegant woman, black elegant trench coat'} - NIGHT VERSION] arms crossed confident calm sharp focus, background right 70% [${parsedV7.backgroundSceneTurningPoint || 'hotel front desk manager bowing presenting VIP key'} - NIGHT VERSION] bokeh blurred. Top right 3 circles IN L-SHAPE CLUSTER: Circle1 at x=72% y=8% diameter 14% [${parsedV7.circle1ScriptScene || 'empty hotel bed with note'}], Circle2 at x=88% y=8% diameter 14% [${parsedV7.circle2ScriptScene || 'silver suitcase alone in dark hallway'}], Circle3 at x=88% y=30% diameter 14% [${parsedV7.circle3ScriptScene || 'phone screen freezing cards'}], all white border 5px. Thick red curved arrow #FF0000 18px from 80%/32% to 68%/58% pointing to background turning point. Text ON IMAGE tight left stack: white 3%/4% w58% 52pt #FFFFFF Anton Bold '${parsedV7.setupWhite}', cyan 3%/26% w42% 68pt #00E5FF Extra Bold '${parsedV7.villainQuoteCyan}', pink cursive 3%/48% w30% 42pt #FF7EB8 -6deg handwritten '${parsedV7.heroReactionPink}', yellow box 3%/66% w34% #FFEB00 black 34pt Bold '${parsedV7.twistYellow}', red box 3%/84% w38% #E30613 white 36pt caps Bold '${parsedV7.payoffRed}'. Photorealistic, 8k --ar 16:9` : '';

  const fallbackThumbnailPrompt = isMasterV7
    ? masterV7Prompt
    : isMexicanWesternThumb
    ? `Cinematic photorealism, Mexican telenovela western 1930s, ultra realistic, 8k, 85mm lens, shallow depth of field, natural skin texture with freckles, sweat, dust on clothes, no cartoon, no illustration, no filter. LIGHTING: Golden hour, warm sunset light from side, soft shadows, dusty air visible, volumetric light. COLOR PALETTE: Earthy only - dusty beige, ochre brown, adobe brown, faded terracotta, dry sand, pale blue sky. No bright colors. Slightly desaturated, sepia warm grade. ENVIRONMENT: Old Mexican rancho, adobe houses with cracked walls, wooden fence, dirt road, cactus, dry desert mountains in background. CAMERA: Eye level, medium close up, focus on eyes, protagonist in sharp focus, background slightly blurred. CHARACTER BASE - USE SAME FOR ALL VIDEOS: Same young Mexican mestiza woman, 24 years old, long dark braid, light brown skin with freckles, sad but defiant eyes, simple dusty beige peasant dress with small blue embroidery, no makeup, no jewelry. FOREGROUND: Protagonist ${protagonistName} holding decisive proof (${inputs.proofObject || 'viejo pagaré o carta arrugada'}). BACKGROUND: Antagonist ${antagonistName} with arrogant confrontational scowl. NEGATIVE: No modern clothes, no smartphones, no city, no smiling in humiliation scene, no text, no words, no logo, no blurry, no plastic skin. AR: 16:9, 1280x720, high detail`
    : isSpanish
    ? `Una toma cinematográfica fija de película de 35 mm (1280x720, 16:9), iluminación dramática de alto contraste. En el primer plano, el protagonista ${protagonistName} (${inputs.protagonistVisualDesc || 'persona humilde y digna'}) sosteniendo la prueba decisiva (${inputs.proofObject || 'documento secreto'}) con calma y determinación. Al fondo, el antagonista ${antagonistName} (${inputs.ceoVisualDesc || 'figura arrogante de poder'}) con gesto de sorpresa y derrota. Atmósfera realista, texturas de piel detalladas, sin aspecto plástico artificial.`
    : `A cinematic 35mm film still (1280x720, 16:9), dramatic high-contrast lighting. In the foreground, protagonist ${protagonistName} (${inputs.protagonistVisualDesc || 'dignified underdog'}) firmly holding decisive evidence (${inputs.proofObject || 'secret document'}) with calm determination. In the background, antagonist ${antagonistName} (${inputs.ceoVisualDesc || 'arrogant executive'}) with expression of shock and defeat. Photorealistic atmosphere, detailed skin textures, no plastic look.`;

  let finalThumbnailPrompt = parsed?.thumbnailPrompt;
  if (isMasterV7) {
    if (!finalThumbnailPrompt || !finalThumbnailPrompt.includes('L-SHAPE CLUSTER')) {
      finalThumbnailPrompt = masterV7Prompt;
    }
  } else if (isStoryWall && parsedStoryWall?.variations?.[0]?.ideogramPrompt) {
    finalThumbnailPrompt = parsedStoryWall.variations[0].ideogramPrompt;
  } else if (isJusticeStamp && parsedJusticeStamp?.variations?.[0]?.ideogramPrompt) {
    finalThumbnailPrompt = parsedJusticeStamp.variations[0].ideogramPrompt;
  } else if (!finalThumbnailPrompt) {
    finalThumbnailPrompt = fallbackThumbnailPrompt;
  }

  const fallbackOverlay = (inputs.proofObject && inputs.proofObject.length < 20)
    ? (isSpanish ? `CON ${inputs.proofObject.toUpperCase()}` : `WITH ${inputs.proofObject.toUpperCase()}`)
    : (isSpanish ? 'DESALOJADA A LAS 3AM' : 'EVICTED AT 3AM');

  const fallbackTitles = {
    variantA: isSpanish
      ? `${antagonistName} me dejó en la calle, pero a las 3:00 AM todo cambió`
      : `${antagonistName} threw me out, but at 3:00 AM everything flipped`,
    variantB: isSpanish
      ? `Creyeron que no tenía nada, hasta que encontraron la cláusula oculta`
      : `They thought I owned nothing, until the hidden clause was discovered`,
    variantC: isSpanish
      ? `La prueba definitiva que destruyó a ${antagonistName} ante toda la familia`
      : `The decisive proof that dismantled ${antagonistName} before everyone`
  };

  const hookLine = parsed?.description?.hookLine || (isSpanish
    ? `${protagonistName} fue humillada y desalojada a las 3:00 AM, pero nadie esperaba lo que sucedería al amanecer.`
    : `${protagonistName} was humiliated and evicted at 3:00 AM, but no one saw what would happen by dawn.`);

  const contextParagraph = parsed?.description?.contextParagraph || (inputs.summary3Lines || (isSpanish
    ? `Una historia de injusticia, poder desmedido y la inevitable caída de quienes se creen intocables.`
    : `A dramatic story of injustice, unchecked power, and the inevitable downfall of those who believed they were untouchable.`));

  const callToAction = parsed?.description?.callToAction || (isSpanish 
    ? '🔔 Suscríbete al canal y activa la campanita para no perderte ningún episodio. ¿Tardó demasiado la justicia? Comparte tu opinión sincera en los comentarios.'
    : '🔔 Subscribe to the channel and turn on notifications so you never miss an episode. Did justice take too long? Share your honest thoughts in the comments below.');

  const timestampMarkers = parsed?.description?.timestampMarkers || (isSpanish 
    ? '[00:00] Comienza el Incidente\n[01:45] La Humillación Pública\n[04:20] Descubriendo la Prueba Secreta\n[07:15] Las Tablas se Invierten'
    : '[00:00] The Incident Begins\n[01:45] The Public Humiliation\n[04:20] Discovering the Secret Evidence\n[07:15] The Turning of the Tables');

  const pinnedCommentQuestion = parsed?.description?.pinnedCommentQuestion || (isSpanish 
    ? '¿Te habrías marchado en silencio, o habrías jugado la prueba definitiva igual que el protagonista?'
    : 'Would you have walked away, or played the decisive evidence card just like the protagonist?');

  const fullDescription = [
    hookLine,
    '',
    contextParagraph,
    '',
    callToAction,
    '',
    isSpanish ? '⏱️ CAPÍTULOS / MARCADORES DE TIEMPO:' : '⏱️ CHAPTER TIMESTAMPS:',
    timestampMarkers,
    '',
    isSpanish ? '💬 PREGUNTA DEL DÍA (Comentario Fijado):' : '💬 QUESTION OF THE DAY (Pinned Discussion):',
    `"${pinnedCommentQuestion}"`,
    '',
    (cleanHashtags.length > 0 ? cleanHashtags : defaultHashtags).join(' ')
  ].join('\n');

  return {
    preset: inputs.preset,
    thumbnailPreset: inputs.thumbnailPreset,
    language: targetLang,
    thumbnailPrompt: finalThumbnailPrompt || fallbackThumbnailPrompt,
    overlayTextSuggestion: (isMasterV7 && parsedV7) 
      ? parsedV7.twistYellow 
      : (isStoryWall && parsedStoryWall?.variations?.[0])
      ? parsedStoryWall.variations[0].bottomBar2Red
      : (isJusticeStamp && parsedJusticeStamp?.variations?.[0])
      ? parsedJusticeStamp.variations[0].payoff
      : (parsed?.overlayTextSuggestion || fallbackOverlay),
    v7CopySet: parsedV7,
    justiceStamp: parsedJusticeStamp,
    storyWall: parsedStoryWall,
    titles: {
      variantA: parsed?.titles?.variantA || fallbackTitles.variantA,
      variantB: parsed?.titles?.variantB || fallbackTitles.variantB,
      variantC: parsed?.titles?.variantC || fallbackTitles.variantC
    },
    description: {
      hookLine,
      contextParagraph,
      callToAction,
      pinnedCommentQuestion,
      hashtags: cleanHashtags.length > 0 ? cleanHashtags : defaultHashtags,
      timestampMarkers,
      fullText: fullDescription
    },
    generatedAt: new Date().toISOString()
  };
}
