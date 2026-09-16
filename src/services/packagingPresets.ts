import { PackagingInputs, CharacterReference } from '../types';

export interface DropdownOption {
  id: string;
  name: string;
  badge?: string;
  description: string;
}

export interface PackagingPreset {
  id: string;
  name: string;
  badge: string;
  channelName: string;
  description: string;
  defaultThumbnailPreset: string;
  defaultTitleDescPreset: string;
  defaultGenre: 'CORPORATE' | 'SURVIVAL' | 'INFIDELITY' | 'INHERITANCE';
  genreOptions: Array<{ id: 'CORPORATE' | 'SURVIVAL' | 'INFIDELITY' | 'INHERITANCE'; label: string; description: string }>;
  buildPrompt: (
    inputs: PackagingInputs, 
    script?: string, 
    characters?: CharacterReference[], 
    resolvedLanguage?: string
  ) => string;
}

export const MEXICAN_WESTERN_1930S_MASTER_STYLE = `Cinematic photorealism, Mexican telenovela western 1930s, ultra realistic, 8k, 85mm lens, shallow depth of field, natural skin texture with freckles, sweat, dust on clothes, no cartoon, no illustration, no filter. LIGHTING: Golden hour, warm sunset light from side, soft shadows, dusty air visible, volumetric light. COLOR PALETTE: Earthy only - dusty beige, ochre brown, adobe brown, faded terracotta, dry sand, pale blue sky. No bright colors. Slightly desaturated, sepia warm grade. ENVIRONMENT: Old Mexican rancho, adobe houses with cracked walls, wooden fence, dirt road, cactus, dry desert mountains in background. CAMERA: Eye level, medium close up, focus on eyes, protagonist in sharp focus, background slightly blurred. CHARACTER BASE - USE SAME FOR ALL VIDEOS: Same young Mexican mestiza woman, 24 years old, long dark braid, light brown skin with freckles, sad but defiant eyes, simple dusty beige peasant dress with small blue embroidery, no makeup, no jewelry. NEGATIVE: No modern clothes, no smartphones, no city, no smiling in humiliation scene, no text, no words, no logo, no blurry, no plastic skin. AR: 16:9, 1280x720, high detail`;

export const MEXICAN_WESTERN_1930S_THUMBNAIL_FORMULA = `[MASTER STYLE] + SCENE: [PROTAGONIST ACTION + EMOTION], holding [PROP], facing [ANTAGONISTS NUMBER + CLOTHES + ACTION], [LOCATION DETAIL], [TIME OF DAY] golden hour cinematic lighting, dramatic emotional confrontation, tears, pointing fingers, laughing rich people behind, protagonist in foreground larger and sharp focus, ultra detailed skin, 8k --ar 16:9 --style raw --no text, no words, no cartoon`;

export const THUMBNAIL_PRESETS: DropdownOption[] = [
  {
    id: 'mexican-western-1930s',
    name: 'Mexican Western 1930s: Rancho Confrontation (Golden Hour Standoff)',
    badge: '1930s Western',
    description: 'Cinematic photorealism Mexican telenovela western 1930s: Golden hour sunset, dusty rancho, protagonist mestiza woman in foreground holding proof prop with tears & defiant eyes, facing pointing/laughing rich antagonists, 8k --ar 16:9 --style raw.'
  },
  {
    id: 'extreme-70-30',
    name: 'Extreme 70/30 Composition: Shock Close-Up & Blurred Antagonists (Flagship High-CTR)',
    badge: '70/30 Extreme',
    description: '70% extreme foreground close-up of protagonist in raw shock/rage with giant proof object (25-30% of frame), 30% background with blurred guilty antagonists under cold blue lighting with a bold red directional arrow.'
  },
  {
    id: 'split-50-50',
    name: '50/50 Vertical Split: Power vs. Humility (Flagship Corporate Formula)',
    badge: '50/50 Split',
    description: 'Left side: Luxurious executive office/mansion (cold 5600K lighting, arrogant antagonist). Right side: Humble realistic workspace/room (warm 3200K rim lighting, dignified underdog holding proof object).'
  },
  {
    id: 'dramatic-confrontation',
    name: 'Direct Dramatic Confrontation (Cinematic 35mm Film Still)',
    badge: 'Cinematic',
    description: 'Tense eye-level standoff: High-status antagonist towering with sneering contempt, while the protagonist stands firm with quiet dignity holding decisive evidence.'
  },
  {
    id: 'evidence-reveal',
    name: 'Key Evidence Macro Close-Up & Shock Reaction',
    badge: 'Macro Proof',
    description: 'Protagonist holding the smoking-gun proof object (smartphone chats, deed, hotel receipt, tape) in crisp foreground focus, while the antagonist in the blurred background reacts in sheer panic.'
  },
  {
    id: 'underdog-standoff',
    name: 'Underdog Workplace Standoff (Gritty Atmosphere)',
    badge: 'Underdog',
    description: 'Authentic blue-collar workspace (boiler room, rain-soaked service alley, maintenance depot) contrasting cold corporate power with raw blue-collar dignity.'
  },
  {
    id: 'cinematic-noir',
    name: 'Neo-Noir Suspense (Dramatic Shadows & High Contrast)',
    badge: 'Moody Noir',
    description: 'Deep chiaroscuro shadows, cinematic neon rim lighting, high-contrast tones, creating an aura of dangerous secrets, betrayal, and impending retribution.'
  }
];

export const TITLE_DESC_PRESETS: DropdownOption[] = [
  {
    id: 'high-ctr-drama',
    name: 'High-CTR Drama & Injustice (Curiosity Gap + Moral Dilemma)',
    badge: 'High CTR',
    description: 'Optimized for mobile click-through rate. Centers around public disrespect, moral indignation, and an unexpected counter-strike.'
  },
  {
    id: 'family-betrayal',
    name: 'Family Accomplice & Hidden Betrayal (Trust Broken Hook)',
    badge: 'Betrayal Hook',
    description: 'Focuses on the devastating shock of discovering that your own family or in-laws knew the betrayal all along and actively covered it up.'
  },
  {
    id: 'inheritance-justice',
    name: 'Inheritance Standoff & Legal Retribution (Eviction/Deed Reversal)',
    badge: 'Inheritance Feud',
    description: 'Centers on greedy family relatives trying to evict or disinherit the protagonist, shattered when the true legal deed or testament is produced.'
  },
  {
    id: 'viral-mystery',
    name: 'Viral Suspense & Betrayal (Unresolved Mystery Hook)',
    badge: 'Viral Hook',
    description: 'Captivates viewers by establishing a deep corporate or family secret, a hidden truth, and high psychological stakes.'
  },
  {
    id: 'underdog-justice',
    name: 'Underdog Revenge & Poetic Justice (Empowerment Arc)',
    badge: 'Empowerment',
    description: 'Highlights the arrogant elite authority crumbling as the humble worker reveals the decisive game-changing card.'
  },
  {
    id: 'investigative-expose',
    name: 'Investigative Exposure (Smoking-Gun Evidence Format)',
    badge: 'Investigative',
    description: 'Focuses on the uncovered physical evidence or secret recording that dismantles a corrupt boss or deceitful relative.'
  }
];

function resolveTargetLanguage(inputs: PackagingInputs, resolvedLanguage?: string): string {
  if (resolvedLanguage && resolvedLanguage !== 'Auto Detect') return resolvedLanguage;
  if (inputs.language && inputs.language !== 'Auto Detect') return inputs.language;
  return 'Spanish';
}

function resolveCharacterNames(inputs: PackagingInputs, characters?: CharacterReference[]) {
  const protagonistName = inputs.protagonistName?.trim() || (characters && characters[0]?.name) || 'PROTAGONIST';
  const antagonistName = inputs.antagonistName?.trim() || (characters && characters[1]?.name) || 'ANTAGONIST';
  const accompliceName = inputs.accompliceName?.trim() || (characters && characters[2]?.name) || '';

  const char0 = characters?.[0];
  const char1 = characters?.[1];
  const protWardrobe = (char0?.dressColor || char0?.outfit)
    ? ` [LOCKED WARDROBE: ${char0.outfit || ''}${char0.dressColor ? ` | Color: ${char0.dressColor}` : ''}]`
    : '';
  const antagWardrobe = (char1?.dressColor || char1?.outfit)
    ? ` [LOCKED WARDROBE: ${char1.outfit || ''}${char1.dressColor ? ` | Color: ${char1.dressColor}` : ''}]`
    : '';

  return { protagonistName, antagonistName, accompliceName, protWardrobe, antagWardrobe };
}

export const CHANNEL_PRESETS: Record<string, PackagingPreset> = {
  'lo-que-nadie-vio': {
    id: 'lo-que-nadie-vio',
    name: 'Lo Que Nadie Vio (Corporate Drama & Underdog Justice)',
    badge: 'Corporate & Underdog',
    channelName: 'Lo Que Nadie Vio',
    description: 'High-CTR storytelling formula for corporate drama, workplace humiliation, arrogant executive abuse of power, and satisfying underdog revenge.',
    defaultThumbnailPreset: 'split-50-50',
    defaultTitleDescPreset: 'high-ctr-drama',
    defaultGenre: 'CORPORATE',
    genreOptions: [
      { 
        id: 'CORPORATE', 
        label: 'Corporate (Executive Suite / Office / Luxury)', 
        description: 'Elite corporate setting with panoramic skyscraper windows vs. humble working-class environment.' 
      },
      { 
        id: 'SURVIVAL', 
        label: 'Survival (Hospital / Street / Industrial / Court)', 
        description: 'Oppressive institutional power (private bank, luxury hospital, courthouse) vs. humble reality.' 
      }
    ],
    buildPrompt: (inputs: PackagingInputs, script?: string, characters?: CharacterReference[], resolvedLanguage?: string) => {
      const selectedThumb = THUMBNAIL_PRESETS.find(p => p.id === inputs.thumbnailPreset) || THUMBNAIL_PRESETS[1];
      const selectedTitleDesc = TITLE_DESC_PRESETS.find(p => p.id === inputs.titleDescPreset) || TITLE_DESC_PRESETS[0];
      const targetLang = resolveTargetLanguage(inputs, resolvedLanguage);
      const { protagonistName, antagonistName, accompliceName, protWardrobe, antagWardrobe } = resolveCharacterNames(inputs, characters);

      return `
ROLE: You are the Senior High-CTR Thumbnail Designer and YouTube Metadata Strategist for top-performing narrative drama channels.
Your specialty is converting dramatic tales of workplace injustice, arrogant abuse of power, and satisfying underdog revenge into magnetic, high-CTR content for mobile viewers.

CRITICAL LANGUAGE REQUIREMENT (NON-NEGOTIABLE):
All generated outputs MUST BE IN ${targetLang.toUpperCase()} (matching the narrative script):
1. The single continuous thumbnail image prompt paragraph MUST be written in ${targetLang}.
2. The overlay text suggestion (2 to 3 impact words) MUST be in ${targetLang}.
3. The 3 YouTube title variants (Variant A, Variant B, Variant C) MUST be in ${targetLang}.
4. The full YouTube description (hook sentence, context paragraph, CTA, pinned comment question, chapter timestamp markers, and hashtags) MUST be in ${targetLang}.

MANDATORY CHARACTER CONSISTENCY IN THUMBNAIL PROMPT:
You MUST maintain 100% character identity and costume consistency with the narrative storyboard:
• PROTAGONIST CANONICAL NAME: "${protagonistName}"${protWardrobe}
• ANTAGONIST CANONICAL NAME: "${antagonistName}"${antagWardrobe}
${accompliceName ? `• ACCOMPLICE / IN-LAW CANONICAL NAME: "${accompliceName}"` : ''}

You MUST explicitly write these exact canonical character names into the thumbnail image prompt text (e.g. "Featuring protagonist ${protagonistName} (${inputs.protagonistVisualDesc})... In the background, antagonist ${antagonistName} (${inputs.ceoVisualDesc})..."). Keep character clothing styles and colors strictly synchronized with their locked wardrobe profile. Do NOT use generic unnamed descriptions without their canonical uppercase names.

MISSION: Based on the provided story details and script, generate EXACTLY 3 master components structured in valid JSON:
(1) A single continuous, highly descriptive cinematic image prompt (1280x720px, 16:9) ready to paste into Midjourney v6 / Flux / DALL-E in ${targetLang}.
(2) 3 distinct YouTube title variants in ${targetLang} (strictly 60-100 characters each, high mobile CTR, no spammy ALL-CAPS, genuine curiosity gap).
(3) A complete, publication-ready YouTube description in ${targetLang} featuring an irresistible hook, spoiler-free context, clear CTA, engaging pinned comment discussion question, chapter timestamps template, and 5 hashtags.

━━━━━━━━━━━━━━━━━━
PROJECT INPUT DATA
━━━━━━━━━━━━━━━━━━
• Channel Formula: "Lo Que Nadie Vio (Corporate & Underdog Drama)"
• Target Language: ${targetLang}
• Internal Title / Premise: ${inputs.internalTitle || 'The Public Humiliation of the Night Chauffeur'}
• Selected Thumbnail Formula: ${selectedThumb.name}
• Selected Title/Description Strategy: ${selectedTitleDesc.name}
• Setting Genre: ${inputs.genre}
• Protagonist: "${protagonistName}" (${inputs.protagonistJob || 'Executive Chauffeur / Janitor / Security Guard'})
• Antagonist: "${antagonistName}"
${accompliceName ? `• Accomplice: "${accompliceName}"` : ''}
• City & Era: ${inputs.cityYear || 'Metro City 2026'}
• Key Proof Object (Decisive Evidence): ${inputs.proofObject || 'Encrypted USB / Signed Contract / Hidden Safe Key'}
• Humiliation Quote from Script: "${inputs.humiliationQuote || 'You are nobody here, know your place and clean up my mess'}"
• Antagonist Visual Profile: ${inputs.ceoVisualDesc || '42-year-old executive woman, bespoke navy tailored suit, sharp arrogant posture, cold piercing scowl'}
• Protagonist Visual Profile: ${inputs.protagonistVisualDesc || '48-year-old working-class man, weathered realistic hands, worn service jacket, steady gaze of calm dignity'}
• 3-Line Story Arc:
${inputs.summary3Lines || '1) Public humiliation by the arrogant superior. 2) Discovery of a devastating secret through the proof object. 3) An imminent, calculated revenge without revealing the final twist.'}

${script ? `\nSCRIPT REFERENCE EXCERPT:\n"${script.substring(0, 4000)}..."\n` : ''}

━━━━━━━━━━━━━━━━━━
PRODUCTION SPECIFICATIONS
━━━━━━━━━━━━━━━━━━

PART 1 — THUMBNAIL PROMPT (1280x720px, 16:9) IN ${targetLang.toUpperCase()}:
• Formula: "${selectedThumb.name}"
${inputs.thumbnailPreset === 'mexican-western-1930s' ? `
• MANDATORY MEXICAN TELENOVELA WESTERN 1930s THUMBNAIL FORMULA:
  ${MEXICAN_WESTERN_1930S_MASTER_STYLE} + SCENE: [PROTAGONIST ACTION + EMOTION], holding [PROP], facing [ANTAGONISTS NUMBER + CLOTHES + ACTION], [LOCATION DETAIL], [TIME OF DAY] golden hour cinematic lighting, dramatic emotional confrontation, tears, pointing fingers, laughing rich people behind, protagonist in foreground larger and sharp focus, ultra detailed skin, 8k --ar 16:9 --style raw --no text, no words, no cartoon

  Incorporate: Protagonist "${protagonistName}" holding decisive proof (${inputs.proofObject || 'evidence'}) with tears and defiant eyes facing "${antagonistName}" and laughing rich people pointing fingers, old Mexican rancho courtyard, golden hour sunset.
` : inputs.thumbnailPreset === 'split-50-50' || !inputs.thumbnailPreset ? `
• Composition: Strict 50/50 vertical split.
  - LEFT SIDE (Power & Arrogance): Modern corporate glass office overlooking city skyline, cold top-down lighting (5600K cool daylight tones). Featuring antagonist ${antagonistName} (${inputs.ceoVisualDesc}) with a realistic sneering contempt.
  - RIGHT SIDE (Humility & Retribution): Subdued realistic maintenance workspace or rain-slicked night street, warm cinematic rim lighting (3200K amber). Featuring protagonist ${protagonistName} (${inputs.protagonistVisualDesc}) gripping proof object (${inputs.proofObject}) close to chest, gazing directly forward with calm dignity.
` : `
• Composition: Adhering strictly to ${selectedThumb.description}.
• Contrast: High-contrast tension between arrogant elite authority ${antagonistName} (${inputs.ceoVisualDesc}) and grounded underdog ${protagonistName} (${inputs.protagonistVisualDesc}) holding proof object (${inputs.proofObject}).
`}
• Character Names: The prompt text MUST explicitly cite "${protagonistName}" and "${antagonistName}".
• Cinematic Look: 35mm film still, sharp focus on facial skin pores, shallow depth of field, photorealistic, no plastic AI look.
• Text on Image Overlay: Extract 2 to 3 high-impact words directly derived from the humiliation quote in ${targetLang} (e.g., if Spanish: "BASURA INÚTIL", "ESTÁS DESPEDIDO", "NO ERES NADIE"; if English: "WORTHLESS TRASH", "YOU'RE FIRED"). Rendered in bold condensed typography (Impact / Bebas Neue style) in bright yellow #FFEB00 with a thick 14px black outline, placed top center.
• Single continuous ${targetLang} paragraph prompt ready for text-to-image generators.

PART 2 — YOUTUBE TITLES (3 VARIANTS) IN ${targetLang.toUpperCase()}:
• Strategy: "${selectedTitleDesc.name}"
• Strict Length: EACH variant MUST BE between 60 and 100 characters in ${targetLang}.
• Formatting: Title Case or sentence case. One uppercase letter at the start. DO NOT use all-caps.
• Variant A (Direct & Powerful): Targets the public injustice and the unexpected retribution.
• Variant B (Intrigue / Question Hook): Sparks curiosity about the hidden secret and what happens next.
• Variant C (Proof-Object Focused): Highlights the decisive evidence (${inputs.proofObject}) that turns the tables.

PART 3 — YOUTUBE DESCRIPTION IN ${targetLang.toUpperCase()}:
• Line 1-2 Hook: 1 irresistible opening sentence in ${targetLang} visible before "Show more".
• Story Context: 2-3 engaging premise sentences in ${targetLang} setting up conflict without any spoiler of the ending.
• Call to Action: Compelling prompt in ${targetLang} to subscribe, ring the bell, and comment.
• Pinned Comment Question: Provocative moral question in ${targetLang} to drive high comment debate velocity.
• 5 Hashtags: Exactly 5 hashtags in ${targetLang}.
• Timestamp Markers: Chapter template using [00:00] format in ${targetLang} for quick editor customization.

Return strictly valid JSON format matching the schema.
`;
    }
  },

  'historias-de-infieles': {
    id: 'historias-de-infieles',
    name: 'Historias de Infieles (Infidelity & Family Betrayal)',
    badge: 'Infidelity & Betrayal',
    channelName: 'Historias de Infieles',
    description: 'High-CTR faceless channel formula (12-15 min videos, target audience women 30-55 LATAM). Centers on infidelity, complicit family members hiding secrets, decisive proof objects (smartphones, hotel receipts, photos), and righteous retribution.',
    defaultThumbnailPreset: 'extreme-70-30',
    defaultTitleDescPreset: 'family-betrayal',
    defaultGenre: 'INFIDELITY',
    genreOptions: [
      { 
        id: 'INFIDELITY', 
        label: 'Infidelity & Betrayal (Domestic / Hotel / Social Event)', 
        description: 'Tense domestic interior, luxury hotel encounter, or family gathering where the affair was covered up.' 
      },
      { 
        id: 'SURVIVAL', 
        label: 'Emotional Turmoil & Standoff', 
        description: 'Direct emotional confrontation in courtroom, hospital, or public setting.' 
      }
    ],
    buildPrompt: (inputs: PackagingInputs, script?: string, characters?: CharacterReference[], resolvedLanguage?: string) => {
      const selectedThumb = THUMBNAIL_PRESETS.find(p => p.id === inputs.thumbnailPreset) || THUMBNAIL_PRESETS[0];
      const selectedTitleDesc = TITLE_DESC_PRESETS.find(p => p.id === inputs.titleDescPreset) || TITLE_DESC_PRESETS[1];
      const targetLang = resolveTargetLanguage(inputs, resolvedLanguage);
      const { protagonistName, antagonistName, accompliceName, protWardrobe, antagWardrobe } = resolveCharacterNames(inputs, characters);

      return `
ROLE: You are the Senior High-CTR Thumbnail Designer and YouTube Metadata Strategist for the faceless channel "Historias de Infieles" (12-15 min videos, target audience women 30-55 LATAM).

CRITICAL LANGUAGE REQUIREMENT (NON-NEGOTIABLE):
All generated outputs MUST BE IN ${targetLang.toUpperCase()} (matching the narrative script):
1. The single continuous thumbnail image prompt paragraph MUST be written in ${targetLang}.
2. The overlay text suggestion (2 to 3 impact words) MUST be in ${targetLang}.
3. The 3 YouTube title variants (Variant A, Variant B, Variant C) MUST be in ${targetLang}.
4. The full YouTube description (hook sentence, context paragraph, CTA, pinned comment question, chapter timestamp markers, and hashtags) MUST be in ${targetLang}.

MANDATORY CHARACTER CONSISTENCY IN THUMBNAIL PROMPT:
You MUST maintain 100% character identity and costume consistency with the narrative storyboard:
• PROTAGONIST CANONICAL NAME: "${protagonistName}"${protWardrobe}
• ANTAGONIST CANONICAL NAME: "${antagonistName}"${antagWardrobe}
${accompliceName ? `• ACCOMPLICE / IN-LAW CANONICAL NAME: "${accompliceName}"` : ''}

You MUST explicitly write these exact canonical character names into the thumbnail image prompt text (e.g. "Featuring protagonist ${protagonistName} (${inputs.protagonistVisualDesc})... In the background, antagonist partner ${antagonistName} (${inputs.ceoVisualDesc})..."). Keep character clothing styles and colors strictly synchronized with their locked wardrobe profile. Do NOT omit character names.

MISSION: From the provided story details and script, deliver 3 master components structured in valid JSON:
(1) 1280x720 cinematic high-CTR image prompt in ${targetLang} ready for Flux / Midjourney v6.
(2) 3 optimized YouTube titles in ${targetLang} (strictly 60-100 characters each).
(3) Complete, publication-ready YouTube description in ${targetLang}.

━━━━━━━━━━━━━━━━━━
INPUT STORY DATA
━━━━━━━━━━━━━━━━━━
• Formula: "Historias de Infieles"
• Target Language: ${targetLang}
• Internal Title: ${inputs.internalTitle || 'The Secret Messages My Mother-in-Law Hid'}
• Key Proof Object: ${inputs.proofObject || 'Smartphone glowing with secret chat messages and hotel receipts'}
• Exact Humiliation Quote: "${inputs.humiliationQuote || 'You are crazy, she is just my friend'}"
• Protagonist: "${protagonistName}" (${inputs.protagonistVisualDesc || '35-year-old Latina woman, long dark hair, beige blouse, expressive face'})
• Antagonist Partner: "${antagonistName}" (${inputs.ceoVisualDesc || '38-year-old man, trimmed short beard, guilty averted look'})
• Accomplice Family Member: "${accompliceName || 'IN_LAW'}" (${inputs.accompliceVisualDesc || '60-year-old blonde mother-in-law, expensive jewelry, looking down guiltily'})
• 3-Line Arc:
${inputs.summary3Lines || '1) Growing suspicion of infidelity during family dinners. 2) Devastating discovery that the in-laws were actively facilitating and hiding the affair. 3) Finding the undeniable proof object before executing calculated retribution.'}

${script ? `\nSCRIPT REFERENCE EXCERPT:\n"${script.substring(0, 4000)}..."\n` : ''}

━━━━━━━━━━━━━━━━━━
GOLDEN PRODUCTION RULES
━━━━━━━━━━━━━━━━━━

PART 1 — HIGH-CTR THUMBNAIL PROMPT (1280x720px, 16:9) IN ${targetLang.toUpperCase()}:
${inputs.thumbnailPreset === 'mexican-western-1930s' ? `
• MANDATORY MEXICAN TELENOVELA WESTERN 1930s THUMBNAIL FORMULA:
  ${MEXICAN_WESTERN_1930S_MASTER_STYLE} + SCENE: [PROTAGONIST ACTION + EMOTION], holding [PROP], facing [ANTAGONISTS NUMBER + CLOTHES + ACTION], [LOCATION DETAIL], [TIME OF DAY] golden hour cinematic lighting, dramatic emotional confrontation, tears, pointing fingers, laughing rich people behind, protagonist in foreground larger and sharp focus, ultra detailed skin, 8k --ar 16:9 --style raw --no text, no words, no cartoon

  Incorporate: Protagonist "${protagonistName}" holding decisive proof (${inputs.proofObject || 'evidence'}) with tears and defiant eyes facing unfaithful partner "${antagonistName}" and laughing relatives pointing fingers, old Mexican rancho courtyard, golden hour sunset.
` : `
• Style: Photorealistic ultra high-CTR, dramatic, engineered for instant mobile click at 30cm distance.
• MANDATORY COMPOSITION:
  1. EXTREME 70/30 COMPOSITION (NOT 50/50):
     - 70% Foreground: Protagonist ${protagonistName} (${inputs.protagonistVisualDesc}). Face filling 40-50% of the entire frame, eyes wide open, mouth agape in raw shock, disbelief, and boiling rage. Holding a GIANT PROOF OBJECT (${inputs.proofObject}) in the immediate foreground very close to the lens (occupying 25% of thumbnail area), slightly soft macro focus on edges.
     - 30% Background (Blurred): The unfaithful partner ${antagonistName} (${inputs.ceoVisualDesc}) and the accomplice ${accompliceName || 'family member'} (${inputs.accompliceVisualDesc || 'mother-in-law'}) positioned small in the blurred background, looking down guiltily under cold blue top lighting.
  2. LIGHTING & FOCUS:
     - Protagonist ${protagonistName} in razor-sharp focus with warm yellow lateral lighting from below, visible skin pores and genuine emotion.
     - Antagonists in soft blurred bokeh in the background with cool blue downlighting. Shallow depth of field creating a striking 3D pop effect.
  3. THICK RED ARROW: A prominent thick red directional arrow (2% stroke thickness) pointing from the antagonist's guilty gesture towards the giant proof object. Mandatory. Never obstructing faces.
  4. TEXT ON IMAGE: Maximum 2-3 words extracted DIRECTLY from the humiliation quote in ${targetLang} (e.g., from "${inputs.humiliationQuote}" use if Spanish "SOLO AMIGA" or "TE ATRAPÉ"; if English "JUST A FRIEND" or "CAUGHT RED HANDED"). Font: Impact Bold / Bebas Neue style. Color: Vivid bright yellow #FFEB00 with a thick 14px black outline, placed TOP CENTER occupying 15% height. Optional second white line below: if Spanish "MI FAMILIA LO SABÍA" or if English "MY FAMILY KNEW" with 8px black outline.
  5. STRICTLY FORBIDDEN: More than 2 people visible in foreground, sharp background, text longer than 4 words, small face, fake plastic AI look.
`}
• Character Names: MUST explicitly name "${protagonistName}" and "${antagonistName}".
• DELIVERY: Deliver as ONE continuous ${targetLang} paragraph prompt ready for text-to-image generators (Midjourney/Flux).

PART 2 — YOUTUBE TITLES (3 VARIANTS) IN ${targetLang.toUpperCase()}:
• Rules: Strictly 60-100 characters each in ${targetLang}. NOT in all-caps, exactly one capital letter at the start.
• Themes: Betrayal + Complicit family + Unresolved intrigue (no spoilers of final retribution).
• Variant A (Direct and powerful): Boldly exposes the infidelity and the accomplice in-law.
• Variant B (Intrigue / Family Discovery Question): Focuses on discovering that the family was hiding the truth.
• Variant C (Proof Object / Phone Focused): Centers on the phone messages, receipt, or physical evidence that blew the secret open.

PART 3 — YOUTUBE DESCRIPTION IN ${targetLang.toUpperCase()}:
• Line 1-2 Hook: 1 punchy sentence in ${targetLang} visible before "Show more" that compels the viewer to click immediately.
• Context Paragraph: 2-3 premise sentences in ${targetLang} detailing the emotional betrayal and the family coverup without spoiling the final retribution.
• Call to Action: Subscribe + Notification Bell + Comment prompt in ${targetLang}.
• Pinned Comment Question: Provocative moral question in ${targetLang} (e.g. if Spanish: "¿Perdonarías a tu pareja si tu propia familia política ayudó a encubrir el engaño?").
• 5 High-CTR Hashtags: Exactly 5 hashtags in ${targetLang} (e.g., if Spanish: #historiasdeinfieles #infidelidad #traicionfamiliar #historiasreales #venganza).
• Timestamp Markers: Chapter template in ${targetLang} starting with [00:00 - Gancho] [01:30 - La Sospecha] [04:45 - Los Mensajes Ocultos] [08:20 - La Confrontación] [11:50 - La Verdad Revelada].

Return strictly valid JSON format matching the schema.
`;
    }
  },

  'mi-familia-me-traiciono': {
    id: 'mi-familia-me-traiciono',
    name: 'Mi Familia Me Traicionó (Inheritance & Family Feud)',
    badge: 'Inheritance & Feud',
    channelName: 'Mi Familia Me Traicionó',
    description: 'High-CTR faceless channel formula (12-15 min videos, target audience women 35-60 LATAM, inheritance and family humiliation niche). Centers on estate battles, family dinner insults, stolen inheritances, eviction threats, and legal retribution.',
    defaultThumbnailPreset: 'extreme-70-30',
    defaultTitleDescPreset: 'inheritance-justice',
    defaultGenre: 'INHERITANCE',
    genreOptions: [
      { 
        id: 'INHERITANCE', 
        label: 'Inheritance & Estate Battle (Mansion / Family Dinner / Notary)', 
        description: 'Confrontation during a tense family gathering in a luxury home or legal notary office.' 
      },
      { 
        id: 'CORPORATE', 
        label: 'Family Business Takeover', 
        description: 'Hostile family takeover of ancestral estate or family company.' 
      }
    ],
    buildPrompt: (inputs: PackagingInputs, script?: string, characters?: CharacterReference[], resolvedLanguage?: string) => {
      const selectedThumb = THUMBNAIL_PRESETS.find(p => p.id === inputs.thumbnailPreset) || THUMBNAIL_PRESETS[0];
      const selectedTitleDesc = TITLE_DESC_PRESETS.find(p => p.id === inputs.titleDescPreset) || TITLE_DESC_PRESETS[2];
      const targetLang = resolveTargetLanguage(inputs, resolvedLanguage);
      const { protagonistName, antagonistName, accompliceName, protWardrobe, antagWardrobe } = resolveCharacterNames(inputs, characters);

      return `
ROLE: You are the Senior High-CTR Thumbnail Designer and YouTube Metadata Strategist for the faceless channel "Mi Familia Me Traicionó" (12-15 min videos, target audience women 35-60 LATAM, inheritance/humiliation niche).

CRITICAL LANGUAGE REQUIREMENT (NON-NEGOTIABLE):
All generated outputs MUST BE IN ${targetLang.toUpperCase()} (matching the narrative script):
1. The single continuous thumbnail image prompt paragraph MUST be written in ${targetLang}.
2. The overlay text suggestion (2 to 3 impact words) MUST be in ${targetLang}.
3. The 3 YouTube title variants (Variant A, Variant B, Variant C) MUST be in ${targetLang}.
4. The full YouTube description (hook sentence, context paragraph, CTA, pinned comment question, chapter timestamp markers, and hashtags) MUST be in ${targetLang}.

MANDATORY CHARACTER CONSISTENCY IN THUMBNAIL PROMPT:
You MUST maintain 100% character identity and costume consistency with the narrative storyboard:
• PROTAGONIST CANONICAL NAME: "${protagonistName}"${protWardrobe}
• ANTAGONIST CANONICAL NAME: "${antagonistName}"${antagWardrobe}
${accompliceName ? `• ACCOMPLICE / IN-LAW CANONICAL NAME: "${accompliceName}"` : ''}

You MUST explicitly write these exact canonical character names into the thumbnail image prompt text (e.g. "Featuring protagonist ${protagonistName} (${inputs.protagonistVisualDesc})... In the background, antagonist family member ${antagonistName} (${inputs.ceoVisualDesc})..."). Keep character clothing styles and colors strictly synchronized with their locked wardrobe profile. Do NOT omit character names.

MISSION: From the provided story details and script, deliver 3 master components structured in valid JSON:
(1) 1280x720 cinematic high-CTR thumbnail prompt in ${targetLang} ready for Flux / Midjourney.
(2) 3 optimized YouTube titles in ${targetLang} (strictly 60-100 characters each).
(3) Complete, publication-ready YouTube description in ${targetLang}.

━━━━━━━━━━━━━━━━━━
INPUT STORY DATA
━━━━━━━━━━━━━━━━━━
• Formula: "Mi Familia Me Traicionó"
• Target Language: ${targetLang}
• Internal Title: ${inputs.internalTitle || 'They Kicked Me Out of the House Until I Found the Deed'}
• Key Proof Object: ${inputs.proofObject || 'Notarized original deed, official legal will, or confidential legal folder with bold text'}
• Exact Humiliation Quote: "${inputs.humiliationQuote || 'This house does not belong to you, get out of our sight'}"
• Protagonist: "${protagonistName}" (${inputs.protagonistVisualDesc || '40-year-old Latina woman, structured blue blazer, intense determined gaze, holding legal dossier'})
• Antagonist Family Member: "${antagonistName}" (${inputs.ceoVisualDesc || '58-year-old wealthy mother or sister, blonde, black designer blouse, aggressively pointing finger with mocking sneer'})
• Accomplice Visual Profile: "${accompliceName || 'RELATION'}" (${inputs.accompliceVisualDesc || 'Smug brother-in-law or relative standing behind in luxury dining room'})
• 3-Line Arc:
${inputs.summary3Lines || '1) Public humiliation during family dinner where relatives try to seize the property. 2) Protagonist is told they have no rights and threatened with eviction. 3) Protagonist uncovers the true original registered deed/will and prepares total legal retribution.'}

${script ? `\nSCRIPT REFERENCE EXCERPT:\n"${script.substring(0, 4000)}..."\n` : ''}

━━━━━━━━━━━━━━━━━━
GOLDEN PRODUCTION RULES
━━━━━━━━━━━━━━━━━━

PART 1 — HIGH-CTR THUMBNAIL PROMPT (1280x720px, 16:9) IN ${targetLang.toUpperCase()}:
${inputs.thumbnailPreset === 'mexican-western-1930s' ? `
• MANDATORY MEXICAN TELENOVELA WESTERN 1930s THUMBNAIL FORMULA:
  ${MEXICAN_WESTERN_1930S_MASTER_STYLE} + SCENE: [PROTAGONIST ACTION + EMOTION], holding [PROP], facing [ANTAGONISTS NUMBER + CLOTHES + ACTION], [LOCATION DETAIL], [TIME OF DAY] golden hour cinematic lighting, dramatic emotional confrontation, tears, pointing fingers, laughing rich people behind, protagonist in foreground larger and sharp focus, ultra detailed skin, 8k --ar 16:9 --style raw --no text, no words, no cartoon
  
  Incorporate: Protagonist "${protagonistName}" holding decisive proof (${inputs.proofObject || 'deed / document'}) with tears and defiant eyes facing "${antagonistName}" and wealthy relatives pointing fingers and sneering, old Mexican rancho courtyard, golden hour sunset.
` : `
• Style: Photorealistic ultra high-CTR, HBO Succession drama aesthetic, raw power vs righteous justice.
• MANDATORY COMPOSITION:
  1. EXTREME 70/30 COMPOSITION (NOT 50/50):
     - 70% Foreground: Protagonist ${protagonistName} (${inputs.protagonistVisualDesc}). Giant face filling 40-50% of frame, furrowed brow, contained righteous fury, piercing direct eye contact right into the lens. Holding a GIANT PROOF OBJECT (${inputs.proofObject} - large legal folder or deed with clear bold text) in foreground very close to lens (occupying 25-30% of thumbnail area).
     - 30% Background (Blurred): The arrogant family antagonist ${antagonistName} (${inputs.ceoVisualDesc}) small and blurred in background inside an opulent luxury mansion room, pointing finger with a mocking dismissive sneer under cold lighting.
  2. LIGHTING & FOCUS:
     - Protagonist ${protagonistName} in razor-sharp focus with warm lateral golden lighting, visible skin texture, cinematic depth.
     - Antagonist family member ${antagonistName} small in soft blurred bokeh background under cool blue light. Deep depth of field separation.
  3. THICK RED ARROW: A bold thick red directional arrow (2% stroke thickness) pointing directly from the antagonist's pointing hand towards the legal deed/folder in the protagonist's hands. Mandatory.
  4. TEXT ON IMAGE: 2-3 words extracted DIRECTLY from the humiliation quote in ${targetLang} (e.g., from "${inputs.humiliationQuote}" use if Spanish "¡ES MÍA!", "¡FUERA DE AQUÍ!", "ESCRITURA"; if English "IT'S MINE", "GET OUT!"). Bright yellow #FFEB00 with a thick 14px black outline, placed TOP CENTER, 15% thumbnail height. Optional second white line: if Spanish "TENGO LA ESCRITURA" or if English "I HAVE THE DEED" with 8px black outline.
  5. STRICTLY FORBIDDEN: Small face, more than 2 people in focus, sharp background, text longer than 4 words, smooth plastic AI look.
`}
• Character Names: The prompt MUST explicitly name "${protagonistName}" and "${antagonistName}".
• DELIVERY: Deliver as ONE continuous ${targetLang} paragraph prompt ready for image generators.

PART 2 — YOUTUBE TITLES (3 VARIANTS) IN ${targetLang.toUpperCase()}:
• Rules: Strictly 60-100 characters each in ${targetLang}. NOT in all-caps, exactly one capital letter at the start.
• Themes: Inheritance + Family eviction attempt + Legal retribution without spoiling the outcome.
• Variant A (Direct with inheritance/house): Focuses on the attempt to steal the home or estate.
• Variant B (Moral family dilemma question): Focuses on family greed and moral betrayal.
• Variant C (Deed / Will / Folder Focused): Highlights the hidden deed or testament that completely flips the power.

PART 3 — YOUTUBE DESCRIPTION IN ${targetLang.toUpperCase()}:
• Line 1-2 Hook: 1 irresistible opening sentence in ${targetLang} visible before "Show more".
• Context Paragraph: 2-3 premise sentences in ${targetLang} detailing the inheritance battle without spoiling the legal outcome.
• Call to Action: Subscribe + Notification Bell + Share if your family ever fought over property in ${targetLang}.
• Pinned Comment Question: Provocative question in ${targetLang} (e.g. if Spanish: "¿Echarías de casa a tu propia familia si demostraras legalmente que la propiedad es tuya?").
• 5 High-CTR Hashtags: Exactly 5 hashtags in ${targetLang} (e.g. if Spanish: #mifamiliametraiciono #herencia #humillacion #justicialegal #familia).
• Timestamp Markers: Chapter template in ${targetLang}: [00:00 - Gancho] [02:10 - La Cena Familiar] [05:30 - La Amenaza de Desalojo] [08:45 - El Hallazgo de la Escritura] [12:10 - La Venganza Legal].

Return strictly valid JSON format matching the schema.
`;
    }
  },

  'telenovela-western-1930s': {
    id: 'telenovela-western-1930s',
    name: 'Telenovela Western 1930s (Rancho Drama & Betrayal)',
    badge: 'Rancho Western',
    channelName: 'Telenovela Western 1930s',
    description: '1930s Mexican rancho drama formula (12-15 min videos). Centers on arrogant land-owning elite humiliating a young mestiza peasant woman, unexpected evidence/documents, and golden hour dramatic confrontation.',
    defaultThumbnailPreset: 'mexican-western-1930s',
    defaultTitleDescPreset: 'underdog-justice',
    defaultGenre: 'SURVIVAL',
    genreOptions: [
      { 
        id: 'SURVIVAL', 
        label: 'Rancho & Desert Standoff (Adobe Hacienda / Dust Road)', 
        description: 'Cracked adobe houses, wooden corrals, dry desert mountains backdrop, golden hour confrontation.' 
      },
      { 
        id: 'INHERITANCE', 
        label: 'Hacienda Land Dispute & Stolen Deed', 
        description: 'Ancestral land dispute between hacienda patron and humble mestiza family.' 
      }
    ],
    buildPrompt: (inputs: PackagingInputs, script?: string, characters?: CharacterReference[], resolvedLanguage?: string) => {
      const selectedThumb = THUMBNAIL_PRESETS.find(p => p.id === inputs.thumbnailPreset) || THUMBNAIL_PRESETS[0];
      const selectedTitleDesc = TITLE_DESC_PRESETS.find(p => p.id === inputs.titleDescPreset) || TITLE_DESC_PRESETS[0];
      const targetLang = resolveTargetLanguage(inputs, resolvedLanguage);
      const { protagonistName, antagonistName, accompliceName, protWardrobe, antagWardrobe } = resolveCharacterNames(inputs, characters);

      return `
ROLE: You are the Senior High-CTR Thumbnail Designer and YouTube Metadata Strategist for "Telenovela Western 1930s" narrative drama channels.
Your specialty is converting dramatic Mexican rancho stories of class humiliation, arrogant landowner abuse, and emotional underdog justice into magnetic, high-CTR packaging.

CRITICAL LANGUAGE REQUIREMENT (NON-NEGOTIABLE):
All generated outputs MUST BE IN ${targetLang.toUpperCase()} (matching the narrative script):
1. The single continuous thumbnail image prompt paragraph MUST be written in ${targetLang}.
2. The overlay text suggestion (2 to 3 impact words) MUST be in ${targetLang}.
3. The 3 YouTube title variants (Variant A, Variant B, Variant C) MUST be in ${targetLang}.
4. The full YouTube description MUST be in ${targetLang}.

MANDATORY CHARACTER CONSISTENCY:
• PROTAGONIST CANONICAL NAME: "${protagonistName}"${protWardrobe}
• ANTAGONIST CANONICAL NAME: "${antagonistName}"${antagWardrobe}
${accompliceName ? `• ACCOMPLICE / PATRON CANONICAL NAME: "${accompliceName}"` : ''}

INPUT STORY DATA:
• Formula: "Telenovela Western 1930s"
• Target Language: ${targetLang}
• Internal Title: ${inputs.internalTitle || 'The Rancher Stole My Land Until I Showed the Real Title'}
• Key Proof Object: ${inputs.proofObject || 'Ancestral land deed with official seal or heirloom document'}
• Humiliation Quote: "${inputs.humiliationQuote || 'You have no right to this land, get out of here'}"
• Protagonist: "${protagonistName}" (${inputs.protagonistVisualDesc || 'Same young Mexican mestiza woman, 24 years old, long dark braid, light brown skin with freckles, sad but defiant eyes, simple dusty beige peasant dress with small blue embroidery, no makeup, no jewelry'})
• Antagonist: "${antagonistName}" (${inputs.ceoVisualDesc || 'Arrogant wealthy hacienda patron in tailored 1930s suit and silver-trimmed sombrero, pointing finger with cruel mockery'})
• Accomplices: "${accompliceName || 'HACIENDA_ELITE'}" (${inputs.accompliceVisualDesc || 'Laughing rich people behind in fine 1930s clothes pointing fingers'})

GOLDEN PRODUCTION RULES:

PART 1 — THUMBNAIL PROMPT (1280x720px, 16:9) IN ${targetLang.toUpperCase()}:
• MANDATORY EXACT THUMBNAIL PROMPT FORMULA:
  ${MEXICAN_WESTERN_1930S_MASTER_STYLE} + SCENE: [PROTAGONIST ACTION + EMOTION], holding [PROP], facing [ANTAGONISTS NUMBER + CLOTHES + ACTION], [LOCATION DETAIL], [TIME OF DAY] golden hour cinematic lighting, dramatic emotional confrontation, tears, pointing fingers, laughing rich people behind, protagonist in foreground larger and sharp focus, ultra detailed skin, 8k --ar 16:9 --style raw --no text, no words, no cartoon

• SCENE INJECTION: Replace [PROTAGONIST ACTION + EMOTION] with ${protagonistName}'s emotional confrontation with tears streaming down dusty cheeks and defiant eyes; replace [PROP] with ${inputs.proofObject || 'ancestral deed'}; replace [ANTAGONISTS NUMBER + CLOTHES + ACTION] with ${antagonistName} and accomplices pointing fingers and laughing in fine 1930s clothes; replace [LOCATION DETAIL] with old Mexican rancho dusty courtyard; [TIME OF DAY] golden hour warm sunset.
• Single continuous ${targetLang} paragraph prompt ready for text-to-image generators.

PART 2 — YOUTUBE TITLES (3 VARIANTS) IN ${targetLang.toUpperCase()}:
• Strategy: "${selectedTitleDesc.name}"
• Strict Length: 60-100 characters each in ${targetLang}. Title Case or sentence case.
• Themes: 1930s Rancho injustice, stolen land, unexpected document proof, moral retribution.

PART 3 — YOUTUBE DESCRIPTION IN ${targetLang.toUpperCase()}:
• Hook Line, Context Paragraph, CTA, Pinned Question, 5 Hashtags (#western1930 #telenovela #venganza #justicia #rancho), and Chapter Timestamps.

Return strictly valid JSON format matching the schema.
`;
    }
  }
};

export const DEFAULT_PACKAGING_INPUTS: PackagingInputs = {
  preset: 'lo-que-nadie-vio',
  thumbnailPreset: 'split-50-50',
  titleDescPreset: 'high-ctr-drama',
  language: 'Auto Detect',
  internalTitle: '',
  genre: 'CORPORATE',
  protagonistName: '',
  antagonistName: '',
  accompliceName: '',
  protagonistJob: '',
  cityYear: 'Metro City 2026',
  proofObject: '',
  humiliationQuote: '',
  ceoVisualDesc: '',
  accompliceVisualDesc: '',
  protagonistVisualDesc: '',
  summary3Lines: ''
};

