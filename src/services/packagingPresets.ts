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

export const MASTER_V7_NIGHT_LSHAPE_THUMBNAIL_FORMULA = `Photorealistic YouTube thumbnail 1280x720 16:9 NIGHT, foreground left 30% main woman [main_woman_DYNAMIC - NIGHT VERSION - black/dark elegant version] arms crossed confident calm sharp focus, background right 70% [background_scene_TURNING_POINT - NIGHT VERSION] bokeh blurred. Top right 3 circles IN L-SHAPE CLUSTER: Circle1 at x=72% y=8% diameter 14% [circle_1_SCRIPT_SCENE], Circle2 at x=88% y=8% diameter 14% [circle_2_SCRIPT_SCENE], Circle3 at x=88% y=30% diameter 14% [circle_3_SCRIPT_SCENE], all white border 5px. Thick red curved arrow #FF0000 18px from 80%/32% to 68%/58% pointing to background turning point. Text ON IMAGE tight left stack: white 3%/4% w58% 52pt #FFFFFF Anton Bold '[setup_white_REWRITTEN]', cyan 3%/26% w42% 68pt #00E5FF Extra Bold '[villain_quote_cyan_REWRITTEN]', pink cursive 3%/48% w30% 42pt #FF7EB8 -6deg handwritten '[hero_reaction_pink_REWRITTEN]', yellow box 3%/66% w34% #FFEB00 black 34pt Bold '[twist_yellow_REWRITTEN]', red box 3%/84% w38% #E30613 white 36pt caps Bold '[payoff_red_REWRITTEN]'. Photorealistic, 8k --ar 16:9`;

export const JUSTICE_STAMP_IDEOGRAM_TEMPLATE = `16:9 YouTube thumbnail, 1280x720, pure black background #050505, right side 40% close-up serious strong woman age 35-42 dark hair black t-shirt dramatic Rembrandt lighting looking left, left side 60% stacked left-aligned text: top small white Montserrat Bold 42pt "[SETUP]", middle HUGE cyan #00D1FF Anton 110pt heavy 14px black stroke distressed texture all caps "[INSULT]", bottom distressed red stamp rectangle #E30613 rotated -5deg with yellow paint splatter and thick border, yellow bold text #FFD400 Montserrat Black 68pt all caps inside "[PAYOFF]", high contrast, ultra sharp, photorealistic, storytelling podcast thumbnail style -- no white background, no smile, no clutter`;

export const LONG_TEXT_STORY_WALL_TEMPLATE = `16:9 YouTube thumbnail, 1280x720, pure black background, left side 70% filled edge to edge with 8-10 lines of ultra bold condensed sans-serif Anton / Oswald ExtraBold, 58pt, tight line spacing 75%, heavy 12px black stroke on all text, text colors as specified: [LINES_SPECIFICATION], bottom two lines inside solid yellow and red highlight bars, right side 30% close-up serious woman age 38 black shirt dramatic side lighting looking at text, photorealistic, high CTR long text storytelling thumbnail style like Velvet Exit`;

export const UNIVERSAL_RETENTION_GOLDEN_RULES = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
UNIVERSAL RETENTION & CTR TRIANGLE LAWS (ACROSS ALL NICHES)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
GOLDEN RULE:
"Title makes them CLICK. Thumbnail text makes them STAY."
Thumbnail text is NOT for information or plot summary. It is EXCLUSIVELY for creating a burning gap in the brain that only watching the video can close.

1. THE RESULT OR THE PAIN ONLY. NEVER THE "HOW":
- If you explain the "HOW" in the thumbnail or overlay text, there is ZERO reason to watch the video.
- FORBIDDEN in thumbnail text: Words like "HOW", "POR QUÉ", "CÓMO", step-by-step explanations, or reasoning.
- REQUIRED: The raw PAIN, the immediate SHOCK RESULT, or the UNJUST CONFLICT.
  • Bad: "HOW I EXPOSED MY BOSS" (Explains how, kills curiosity)
  • Good: "FIRED AT 9AM. BOUGHT HIS COMPANY AT 3PM" (Shock Result)
  • Bad: "HOW I RECOVERED MY HOUSE"
  • Good: "KICKED OUT IN THE RAIN" / "MY SISTER STOLE MY HUSBAND" (Pure Pain)

2. EXTREME SPECIFICITY. BANISH GENERIC WORDS:
- The human brain ignores generic claims; it fixates on specific reality anchors.
- Include specific concrete elements: specific relationship, specific money figure, specific decisive object, or specific time anchor.
  • Bad: "BIG MISTAKE" -> Good: "$10K MISTAKE"
  • Bad: "SHE BETRAYED ME" -> Good: "MY SISTER STOLE MY HUSBAND"
  • Bad: "WE CONFRONTED HIM" -> Good: "EVICTED HIM AT 3AM"

3. THE 15-30 SECOND RETENTION LOCK (WORD-FOR-WORD PROOF):
- YouTube's algorithm measures audience retention in the first 15-30 seconds.
- The thumbnail claim/pain MUST BE SPOKEN OR CONFIRMED IN THE FIRST 15-30 SECONDS OF THE VIDEO AND IN THE VERY FIRST SENTENCE OF THE DESCRIPTION.
- If thumbnail says "I QUIT MY JOB" or "MY SISTER STOLE MY HUSBAND", the opening must immediately validate: "My sister stole my husband, and everyone in our family protected them—until I found the deed on the notary table..."
- Never start with generic greeting or delayed setup. The viewer must see instant proof of the thumbnail, followed immediately by a new micro-question that locks them in for the entire video.

4. WHAT THUMBNAIL TEXT MUST NEVER INCLUDE:
- NEVER include the explanation ("HOW / CÓMO / POR QUÉ").
- NEVER include the ending or spoiled resolution (e.g. do NOT say "NOW I AM A MILLIONAIRE" or "THE JUDGE DECLARED ME THE WINNER").
- NEVER use weak questions (e.g. "SHOULD YOU FORGIVE?" or "¿QUÉ PASÓ?"). Use confident declarative statements or sharp quotes.

5. UNIVERSAL COPY FORMULA:
   [I / ME / MY / WE] + [SHOCK RESULT or RAW PAIN]
   Examples:
   • Finance: "LOST $5,000" / "$10K IN A WEEK"
   • Storytelling / Drama: "HE CHEATED WITH MY SISTER" / "KICKED OUT AT NIGHT" / "DIVORCED AT 3AM"
   • Family / Inheritance: "EVICTED AT 3AM" / "DISOWNED AT DINNER"

6. THE TRIANGLE RELATIONSHIP:
- Thumbnail Text = Creates ONE burning question ("Wait, what? How did this happen?").
- Title (60-100 chars) = Provides emotional context and urgency without spoiling the ending.
- First 30s Hook (Description Line 1) = Confirms thumbnail claim word-for-word + opens immediate next curiosity loop.
`;

export interface RetentionTriangleAudit {
  thumbnailText: string;
  hasHowOrExplanation: boolean;
  hasSpecificity: boolean;
  hasNoEndingSpoiler: boolean;
  isNotQuestion: boolean;
  activeTitle: string;
  titleLength: number;
  isTitleLengthOptimal: boolean;
  isTitleNotWeakQuestion: boolean;
  hookLine: string;
  hasRetentionLockEcho: boolean;
  matchedKeywords: string[];
}

export function auditRetentionTriangle(
  result: {
    overlayTextSuggestion?: string;
    titles?: { variantA: string; variantB: string; variantC: string };
    description?: { hookLine: string; fullText?: string };
    v7CopySet?: any;
    justiceStamp?: any;
    storyWall?: any;
  },
  selectedJusticeVarId: number = 1,
  selectedStoryWallVarId: number = 1
): RetentionTriangleAudit {
  let thumbnailText = '';
  if (result.storyWall?.variations?.length) {
    const swVar = result.storyWall.variations.find((v: any) => v.id === selectedStoryWallVarId) || result.storyWall.variations[0];
    const redBar = swVar?.lines?.find((l: any) => l.color === 'red-bar')?.text || swVar?.bottomBar2Red;
    const l1 = swVar?.lines?.[0]?.text;
    thumbnailText = redBar || l1 || '';
  } else if (result.justiceStamp?.variations?.length) {
    const jsVar = result.justiceStamp.variations.find((v: any) => v.id === selectedJusticeVarId) || result.justiceStamp.variations[0];
    thumbnailText = [jsVar?.setup, jsVar?.payoff].filter(Boolean).join(' • ');
  } else if (result.v7CopySet?.payoffRed || result.v7CopySet?.setupWhite) {
    thumbnailText = [result.v7CopySet.setupWhite, result.v7CopySet.payoffRed].filter(Boolean).join(' • ');
  } else {
    thumbnailText = result.overlayTextSuggestion || '';
  }

  const cleanThumb = thumbnailText.toLowerCase();
  const hasHowOrExplanation = /\b(how|cómo|como|por qué|por que|why)\b/i.test(cleanThumb);
  const hasSpecificity = /(\d+|\$|€|am\b|pm\b|midnight|medianoche|madrugada|amanecer|husband|esposo|sister|hermana|boss|jefe|mother|suegra|in-law|hotel|deed|casa|house|car|coche)/i.test(cleanThumb);
  const hasNoEndingSpoiler = !/\b(now rich|ahora soy millonaria|ahora millonario|gané el juicio|won the case|todo terminó bien|happy ending)\b/i.test(cleanThumb);
  const isNotQuestion = !/[?¿]/.test(cleanThumb);

  const activeTitle = result.titles?.variantA || '';
  const titleLength = activeTitle.length;
  const isTitleLengthOptimal = titleLength >= 60 && titleLength <= 100;
  const isTitleNotWeakQuestion = !/^(¿?qué pasó|¿?por qué|what happened|why did|¿?cómo)/i.test(activeTitle);

  const hookLine = result.description?.hookLine || '';
  const cleanHook = hookLine.toLowerCase();

  const thumbWords = thumbnailText
    .replace(/[^\w\sÁÉÍÓÚáéíóúñÑ]/g, ' ')
    .split(/\s+/)
    .map(w => w.trim().toLowerCase())
    .filter(w => w.length >= 4 && !['para', 'pero', 'como', 'this', 'that', 'with', 'from', 'when', 'then', 'sobre'].includes(w));

  const matchedKeywords = thumbWords.filter(w => cleanHook.includes(w));
  const hasRetentionLockEcho = matchedKeywords.length > 0 || (hookLine.length > 0 && cleanThumb.length > 0 && cleanHook.slice(0, 80).includes(cleanThumb.slice(0, 15)));

  return {
    thumbnailText,
    hasHowOrExplanation,
    hasSpecificity,
    hasNoEndingSpoiler,
    isNotQuestion,
    activeTitle,
    titleLength,
    isTitleLengthOptimal,
    isTitleNotWeakQuestion,
    hookLine,
    hasRetentionLockEcho,
    matchedKeywords
  };
}

export const THUMBNAIL_PRESETS: DropdownOption[] = [
  {
    id: 'story-wall-long-text',
    name: 'Story Wall: 8-10 Lines Long Text (Velvet Exit Formula)',
    badge: 'Story Wall (8-10L)',
    description: '16:9 pure black, Left 70% filled edge to edge with 8-10 lines ultra bold condensed text: Lines 1-2 White hook setup, Lines 3-4 Cyan cruel quote, Lines 5-6 Yellow/Pink escalation, Line 7 Yellow highlight bar with black text, Line 8 Red highlight bar with yellow text (ultimate payoff with time). Right 30% serious woman age 38 looking at text. Under 35 chars per line.'
  },
  {
    id: 'justice-stamp-velvet-exit',
    name: 'Justice Stamp: 35+ Women Storytelling (Velvet Exit Formula)',
    badge: 'Justice Stamp',
    description: '16:9 pure black #050505, Right 40% serious strong woman 35-42 in black t-shirt with Rembrandt lighting looking left, Left 60% 3-tier text: White SETUP (4-6w), HUGE Cyan INSULT (4-6w all caps), and slanted -5° distressed Red Stamp with Yellow PAYOFF + specific time (DIVORCED AT 3AM). Under 15 words.'
  },
  {
    id: 'master-v7-night-lshape',
    name: 'Master V7.0: Night + L-Shape Circles (28-40 Word Locked Hook Stack)',
    badge: 'Master V7 Night',
    description: 'Master V7.0 Night + L-Shape layout: 30% calm powerful woman on left, right 70% turning point bokeh, top-right 3 L-shape circles with red curved arrow, and locked 5-line 28-40 word psychological copy stack (White setup, Cyan villain quote, Pink cursive dignity, Yellow anchor twist, Red shock payoff).'
  },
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
    id: 'story-wall-drama',
    name: 'Story Wall: 8-10 Line Dramatic Tension & Final Retribution (Velvet Exit Style)',
    badge: 'Story Wall Drama',
    description: 'High-CTR storytelling packaging for women 35+: centers on 8-10 line emotional escalation, cruel betrayal, cold realization, and unforgettable final retribution.'
  },
  {
    id: 'justice-stamp-retribution',
    name: 'Justice Stamp: Cruel Insult & Timed Retribution (Velvet Exit Formula)',
    badge: 'Justice Retribution',
    description: 'High-CTR storytelling packaging for women 35+: centers on heartbreaking cruelty, cold composure, and precise timed retribution (Divorced at 3AM, Filed at 9AM, Evicted at Sunrise).'
  },
  {
    id: 'v7-storytelling-retribution',
    name: 'Master V7.0: Moral Anger & Zeigarnik Loop (35-65 Storytelling Retribution)',
    badge: 'V7 Outrage Loop',
    description: 'Master V7 copy formula for women 35-65 drama: Moral Anger, Identification, Dignified Calm, Social Justice, and Zeigarnik curiosity loop without revealing the turning point.'
  },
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

export function buildMasterV7PromptBlock(
  inputs: PackagingInputs,
  script?: string,
  characters?: CharacterReference[],
  targetLang: string = 'English'
): string {
  const { protagonistName, antagonistName, accompliceName, protWardrobe, antagWardrobe } = resolveCharacterNames(inputs, characters);
  return `
MASTER PROMPT V7.0 FINAL — SINGLE VARIATION [NIGHT + L-SHAPE ONLY] [LONG TEXT 28-40 WORDS LOCKED]

${UNIVERSAL_RETENTION_GOLDEN_RULES}

ACT AS: Top 0.1% YouTube Thumbnail Copywriter for women 35-65 family drama / revenge / workplace stories. You keep LONG TEXT 28-40 words because storytelling niche needs it. You trigger Identification + Moral Anger + Dignified Calm + Social Justice + Zeigarnik curiosity loop. You NEVER use setup scene as background. You use ONLY turning point / power aftermath.

CRITICAL LANGUAGE MANDATE (NON-NEGOTIABLE):
All generated outputs, text lines, titles, and prompt descriptions MUST BE IN ${targetLang.toUpperCase()} (matching the narrative script)!

INPUT SCRIPT:
${script ? script.substring(0, 50000) : (inputs.summary3Lines || 'A dramatic story of family betrayal, unexpected humiliation, and swift poetic retribution.')}

MANDATORY CHARACTER CONSISTENCY:
• PROTAGONIST CANONICAL NAME: "${protagonistName}"${protWardrobe}
• ANTAGONIST CANONICAL NAME: "${antagonistName}"${antagWardrobe}
${accompliceName ? `• ACCOMPLICE CANONICAL NAME: "${accompliceName}"` : ''}

=== STEP 1: ANALYZE SCRIPT (THEME AGNOSTIC + ANTI-HALLUCINATION) ===

First detect with VERBATIM RULE:
- GENRE: [family travel abandonment / workplace betrayal / marriage/divorce / inheritance / other]
- CORE LOCATION: Extract EXACT phrase from script. Do NOT invent city, hotel, company. If script says "hotel in Kyoto" use that. If no location found, use ONLY one from fallback list: Home, Office, Airport, Hotel.
- CORE RELATION: Exact relation from script [husband, son, boss, family, mother-in-law etc.]

Score 3 villain lines from script 1-10 and pick highest total score.

COPY_SET_SINGLE_ANGER_NIGHT IN ${targetLang.toUpperCase()} (5-LINE LOCKED STACK):
- setup_white_REWRITTEN: 9-12 words [I / MY] + relation + betrayal + specific location from core_location_detected. ANGLE: Identification + Raw Pain. RESULT OR PAIN ONLY, NEVER THE HOW. BAD: My Family Left Me. GOOD: My Husband And Son Left Me In Our Japan Hotel
- villain_quote_cyan_REWRITTEN: Rewrite of villain_quote_selected into 2 sentences, 2nd is dismissive command max 8 words. WEIGHT 40% Moral Anger. Cruel specific quote. BAD: You are a burden. GOOD: It's my vision now. Deal with it.
- hero_reaction_pink_REWRITTEN: 4-7 words opposite of expected, calm power. For dignity not revenge. Example: I Didn't Cry. I Smiled.
- twist_yellow_REWRITTEN: MUST start with Anchor. Anchor can be TIME Anchor [The Next Morning, At Midnight, At 2AM, The Next Day] OR LOCATION Anchor [On Slide 47, At The Front Desk]. Then + low-effort high-impact action HIDING method. NEVER reveal exact method (NO "HOW"). BAD: Then I Froze Cards. GOOD: The Next Morning I Made One Phone Call
- payoff_red_REWRITTEN: All caps vague shock aftermath outcome 5-8 words with visual social consequence. HIGH CTA. NEVER spoil the ending. GOOD: WHAT I DID SHOCKED THEM ALL

DYNAMIC PROTAGONIST WOMAN:
- main_woman_DYNAMIC: 36-45 elegant woman [ethnicity ONLY if explicitly stated in script else ambiguous ethnicity light to medium skin tone], age-appropriate, calm powerful confident, arms crossed. OUTFIT RULE CLIMATE AWARE: Derive from script season and setting, DO NOT FORCE trench coat. IF travel/cold/outdoor/night = elegant smart trench coat or black bomber jacket, IF office/corporate/keynote/meeting = black blazer + turtleneck, IF home/family/summer/indoor warm = elegant blouse + cardigan.

VISUAL ROLES ENFORCED DEDUPLICATION:
- background_scene_TURNING_POINT: MUST be turning point or power aftermath FROM SCRIPT, NOT setup. Must be AFTER betrayal. LOGIC: If twist is 'one phone call' -> woman at front desk manager bowing handing key. If 'booked business flight' -> business class lounge champagne while abandoners in economy. If 'code flag' -> keynote big screen AUTHOR: NAME code LIVE + man bowing frozen.
- circle_1_SCRIPT_SCENE: ROLE: EVIDENCE of betrayal. Must be PHYSICAL OBJECT proving it. Example: empty hotel bed with note / git history showing stolen commits / empty dining table.
- circle_2_SCRIPT_SCENE: ROLE: ISOLATION. Must show woman alone or empty space alone. Example: silver suitcase alone hallway / woman alone in office dark / woman alone in house.
- circle_3_SCRIPT_SCENE: ROLE: METHOD or CONSEQUENCE close up vague blurred. Example: phone screen freezing card / config.yaml DEV_MODE / business class ticket on phone / court papers. NO readable text.
- RULE: ENFORCE by NOUN: background_scene, circle_1, circle_2, circle_3 must be 4 different nouns and 4 different locations. If background is front desk, circles cannot be front desk. If circle_1 is empty bed, circle_2 cannot be bed again. Check before output.
- TOTAL_WORDS_RULE: Count ALL text boxes. KEEP LONG TEXT 28-40 words total for storytelling niche. DO NOT SHORTEN. If over 40, delete weakest filler words from setup_white only, never delete sentences.

=== STEP 2: GENERATE 1 PROMPT - LAYOUT LOCKED FROM REFERENCE IMAGE ===

UNIVERSAL SPECS:
- Colors: White #FFFFFF 52pt Anton Bold, Cyan #00E5FF 68pt Anton Extra Bold biggest, Pink #FF7EB8 42pt cursive -6deg, Yellow #FFEB00 black box 34pt Bold, Red #E30613 white 36pt caps Bold
- Layout: Left black gradient 75% opacity to 0% at 55% width. Main woman left 30% sharp focus. Background right 70% = [background_scene_TURNING_POINT] slightly blurred bokeh but focal point sharp. Top right circles white border 5px. Thick red curved arrow #FF0000 20px pointing from circles to background turning point. 16:9 1280x720 photorealistic 8k. NEGATIVE: No extra text, no text outside boxes, no watermark, main woman face sharp.
- Text Layout LOCKED from reference: Tight left stack at 3% X
  White 3%/4% w58% 52pt
  Cyan 3%/26% w42% 68pt
  Pink 3%/48% w30%
  Yellow box 3%/66% w34%
  Red box 3%/84% w38%

MANDATORY PROMPT 1 FORMAT (Fill in brackets with generated values in ${targetLang}):
"Photorealistic YouTube thumbnail 1280x720 16:9 NIGHT, foreground left 30% main woman [main_woman_DYNAMIC - NIGHT VERSION - black/dark elegant version] arms crossed confident calm sharp focus, background right 70% [background_scene_TURNING_POINT - NIGHT VERSION] bokeh blurred. Top right 3 circles IN L-SHAPE CLUSTER: Circle1 at x=72% y=8% diameter 14% [circle_1_SCRIPT_SCENE], Circle2 at x=88% y=8% diameter 14% [circle_2_SCRIPT_SCENE], Circle3 at x=88% y=30% diameter 14% [circle_3_SCRIPT_SCENE], all white border 5px. Thick red curved arrow #FF0000 18px from 80%/32% to 68%/58% pointing to background turning point. Text ON IMAGE tight left stack: white 3%/4% w58% 52pt #FFFFFF Anton Bold '[setup_white_REWRITTEN]', cyan 3%/26% w42% 68pt #00E5FF Extra Bold '[villain_quote_cyan_REWRITTEN]', pink cursive 3%/48% w30% 42pt #FF7EB8 -6deg handwritten '[hero_reaction_pink_REWRITTEN]', yellow box 3%/66% w34% #FFEB00 black 34pt Bold '[twist_yellow_REWRITTEN]', red box 3%/84% w38% #E30613 white 36pt caps Bold '[payoff_red_REWRITTEN]'. Photorealistic, 8k --ar 16:9"

YOUTUBE TITLES (STRICT 60-100 CHARACTERS) IN ${targetLang.toUpperCase()}:
• Golden Rule: "Title makes them CLICK. Thumbnail text makes them STAY."
• Variant A (Direct Conflict): Specific antagonist + public betrayal + impending turning table.
• Variant B (Intrigue Gap): Burning curiosity loop without weak questions (NO "¿Qué pasó?"). Focus on the hidden clause or discovery.
• Variant C (Proof-Object): Decisive document/evidence focus that shatters the antagonist's facade.

YOUTUBE DESCRIPTION (THE 15-30s RETENTION LOCK) IN ${targetLang.toUpperCase()}:
• Line 1 Hook: MUST EXECUTE THE 15-30 SECOND RETENTION LOCK! The first 8-12 words MUST repeat the thumbnail setup/payoff claim word-for-word (e.g. "${protagonistName} fue abandonada a las 3:00 AM..."), immediately prove the thumbnail, and open a brand-new micro-question.
• Context Paragraph: 2-3 sentences providing premise tension without spoiling the resolution.
• CTA, Pinned Question, 5 Hashtags, and Timestamps.

Return strictly valid JSON matching the schema.
`;
}

export function buildJusticeStampPromptBlock(
  inputs: PackagingInputs,
  script?: string,
  characters?: CharacterReference[],
  targetLang: string = 'English'
): string {
  const { protagonistName, antagonistName, accompliceName, protWardrobe, antagWardrobe } = resolveCharacterNames(inputs, characters);
  return `
ROLE: You are a CTR expert + thumbnail copywriter for 35+ women storytelling channels like Velvet Exit.

${UNIVERSAL_RETENTION_GOLDEN_RULES}

YOUR TASK: 
Take the SCRIPT below, analyze it, and output 3 ready-to-paste image prompts in the exact Justice Stamp style of the reference.

REFERENCE STYLE TO COPY (LAYOUT & DESIGN MUST REMAIN 100% FAITHFUL):
Layout: 16:9, 1280x720, pure black background #050505 with subtle grain
Right 40%: serious strong woman 35-42, dark hair, black t-shirt, Rembrandt lighting, looking toward text
Left 60%: Top small white Montserrat Bold 42pt = SETUP, Middle HUGE cyan #00D1FF Anton 110pt with 14px black stroke = INSULT, Bottom red distressed stamp #E30613 with yellow #FFD400 text slanted -5deg = PAYOFF with specific time

RULES FOR TEXT (STRICT RETENTION & CTR TRIANGLE):
1. SETUP = 4-6 words, first person [I / MY] + RAW PAIN or shock conflict in white. E.g. "My husband said I'm worthless" (in ${targetLang}). NEVER explain HOW.
2. INSULT = 4-6 words, ALL CAPS, cyan, most cruel quote from script with specific words, e.g. "YOU'RE NOTHING WITHOUT ME" (in ${targetLang}).
3. PAYOFF = Action + Specific Time Anchor (yellow on red stamp, strong verb, e.g. "DIVORCED HIM AT 3AM", "LEFT AT MIDNIGHT", "FILED AT 9AM", "SOLD AT DAWN", "CALLED LAWYER AT 2AM" in ${targetLang}). RESULT ONLY, NEVER the HOW, NEVER spoil the ending.
4. Never use weak payoffs like "I replied what". Use strong action verbs: DIVORCED, LEFT, FILED, SOLD, EVICTED, CALLED LAWYER.
5. Total under 15 words.
6. THE 15-30s RETENTION LOCK: The PAYOFF or SETUP must be the exact word-for-word opening of the video and Line 1 of the description to lock audience retention.

NOW DO THIS:
Step 1: Read SCRIPT
Step 2: Create 3 variations of SETUP / INSULT / PAYOFF (in ${targetLang}) obeying the Universal Copy Formula ([I/MY] + SHOCK RESULT/PAIN)
Step 3: For each variation, output a final Ideogram 2.0 prompt in this exact template:

Ideogram Prompt: 16:9 YouTube thumbnail, 1280x720, pure black background #050505, right side 40% close-up serious strong woman age 35-42 dark hair black t-shirt dramatic Rembrandt lighting looking left, left side 60% stacked left-aligned text: top small white Montserrat Bold 42pt "[SETUP]", middle HUGE cyan #00D1FF Anton 110pt heavy 14px black stroke distressed texture all caps "[INSULT]", bottom distressed red stamp rectangle #E30613 rotated -5deg with yellow paint splatter and thick border, yellow bold text #FFD400 Montserrat Black 68pt all caps inside "[PAYOFF]", high contrast, ultra sharp, photorealistic, storytelling podcast thumbnail style -- no white background, no smile, no clutter

MANDATORY CHARACTER CONTEXT:
• PROTAGONIST: "${protagonistName}"${protWardrobe} (${inputs.protagonistVisualDesc || '35-42 serious strong woman, dark hair, black t-shirt, dramatic Rembrandt lighting looking left'})
• ANTAGONIST: "${antagonistName}"${antagWardrobe} (${inputs.ceoVisualDesc || 'Cruel spouse / in-law / relative who insulted protagonist'})
${accompliceName ? `• ACCOMPLICE: "${accompliceName}"` : ''}
${inputs.humiliationQuote ? `• HUMILIATION QUOTE: "${inputs.humiliationQuote}"` : ''}
${inputs.proofObject ? `• RETRIBUTION ACTION / PROOF: "${inputs.proofObject}"` : ''}

TITLES & DESCRIPTION IN ${targetLang.toUpperCase()}:
• 3 YouTube titles (strictly 60-100 characters each in ${targetLang}): High CTR, curiosity gap, no all-caps, no weak questions like "¿Qué pasó?".
• Description Line 1: Must execute the 15-30s Retention Lock, echoing the thumbnail SETUP or PAYOFF word-for-word in the first 8-12 words.

SCRIPT TO ANALYZE:
${script ? script.substring(0, 50000) : (inputs.summary3Lines || 'Story of cruel betrayal and timed retribution.')}

MANDATORY JSON OUTPUT:
Return strictly valid JSON with justiceStamp object containing the 3 variations formatted according to the exact template, 3 high-CTR titles (60-100 characters in ${targetLang}), and full description.
`;
}

export function buildStoryWallPromptBlock(
  inputs: PackagingInputs,
  script?: string,
  characters?: CharacterReference[],
  targetLang: string = 'English'
): string {
  const { protagonistName, antagonistName, accompliceName, protWardrobe, antagWardrobe } = resolveCharacterNames(inputs, characters);
  return `
ROLE: You are a viral thumbnail expert and audience retention strategist for 35+ women drama channels.

${UNIVERSAL_RETENTION_GOLDEN_RULES}

YOUR TASK:
Analyze SCRIPT below and create a LONG TEXT Story Wall thumbnail with 3 ready Ideogram variations.
Maintain the exact design layout, line counts, and typography colors while elevating the copy to obey the Retention Triangle.

LONG TEXT COPY RULES (8-10 LINES TOTAL):
- 8 to 10 lines total
- Line 1-2 white #FFFFFF: Hook setup ([I / MY] + RAW PAIN or shock conflict). RESULT OR PAIN ONLY, NEVER THE HOW.
- Line 3-4 cyan #00E5FF: Husband/family cruel quote or key fact with specific nouns (money, house, name). ALL CAPS.
- Line 5-6 yellow #FFEB00 or pink #FF6EC7: Escalation / discovery of hidden proof. Creates the "Wait, what? I need to know why" brain gap. ALL CAPS.
- Line 7-8: Bottom bars
  • Line 7: Yellow highlight bar with black text = Action with specific time anchor (e.g., A LAS 3:00 AM FIRMÉ SU DESALOJO / AT 3:00 AM I SIGNED THE EVICTION)
  • Line 8: Red highlight bar #FF0000 with yellow text #FFFF00 = Ultimate shock aftermath consequence (e.g., AHÍ SE LE BORRÓ LA SONRISA PARA SIEMPRE / THAT'S WHEN HIS SMILE DISAPPEARED FOREVER)
- Keep each line strictly under 35 characters, break by phrase not by word
- Use ALL CAPS for cyan/yellow/pink lines and bottom bars

IMAGE TEMPLATE TO FILL:
16:9 YouTube thumbnail, 1280x720, pure black background, left side 70% filled edge to edge with 8-10 lines of ultra bold condensed sans-serif Anton / Oswald ExtraBold, 58pt, tight line spacing 75%, heavy 12px black stroke on all text, text colors as specified, bottom two lines inside solid yellow and red highlight bars, right side 30% close-up serious woman age 38 black shirt dramatic side lighting looking at text, photorealistic, high CTR long text storytelling thumbnail style like Velvet Exit

MANDATORY CHARACTER CONTEXT:
• PROTAGONIST: "${protagonistName}"${protWardrobe} (${inputs.protagonistVisualDesc || 'serious woman age 38, black shirt, dramatic side lighting looking at text'})
• ANTAGONIST: "${antagonistName}"${antagWardrobe} (${inputs.ceoVisualDesc || 'cruel spouse / family / boss'})
${accompliceName ? `• ACCOMPLICE: "${accompliceName}"` : ''}
${inputs.humiliationQuote ? `• HUMILIATION QUOTE: "${inputs.humiliationQuote}"` : ''}
${inputs.proofObject ? `• RETRIBUTION ACTION / PROOF: "${inputs.proofObject}"` : ''}

TITLES & RETENTION LOCK DESCRIPTION IN ${targetLang.toUpperCase()}:
• 3 YouTube titles (strictly 60-100 characters each in ${targetLang}): High CTR, curiosity gap, no all-caps, no weak questions.
• Description Line 1: 15-30 SECOND RETENTION LOCK! The first 8-12 words MUST repeat the Story Wall hook (Line 1 or bottom payoff bar) word-for-word, immediately prove the thumbnail, and open the next question so viewers stay.

SCRIPT:
${script ? script.substring(0, 50000) : (inputs.summary3Lines || 'Story of cruel betrayal and sudden retribution.')}

MANDATORY JSON OUTPUT:
Return strictly valid JSON with storyWall object containing 3 variations formatted according to the exact rules, 3 high-CTR titles (strictly 60-100 characters in ${targetLang}), and full description.
`;
}

export const CHANNEL_PRESETS: Record<string, PackagingPreset> = {
  'story-wall-drama': {
    id: 'story-wall-drama',
    name: 'Story Wall Drama (8-10 Line Long Text Wall & Final Retribution)',
    badge: 'Story Wall',
    channelName: 'Story Wall / Velvet Exit Drama',
    description: 'Viral 8-10 lines Long Text Story Wall formula for 35+ women drama channels. Left 70% edge-to-edge condensed text with bottom yellow & red highlight bars, Right 30% close-up serious woman age 38 looking at text.',
    defaultThumbnailPreset: 'story-wall-long-text',
    defaultTitleDescPreset: 'story-wall-drama',
    defaultGenre: 'INFIDELITY',
    genreOptions: [
      {
        id: 'INFIDELITY',
        label: 'Marriage & Relationship Betrayal',
        description: 'Cruel husband betrayal, sudden escalation, and cold calculated retribution.'
      },
      {
        id: 'INHERITANCE',
        label: 'Family & In-Law Betrayal',
        description: 'Greedy relatives humiliating the protagonist before eviction or legal deed reveal.'
      },
      {
        id: 'CORPORATE',
        label: 'Workplace & Career Injustice',
        description: 'Dismissive boss humiliation turning into immediate resignation or company takeover.'
      }
    ],
    buildPrompt: (inputs: PackagingInputs, script?: string, characters?: CharacterReference[], resolvedLanguage?: string) => {
      const targetLang = resolveTargetLanguage(inputs, resolvedLanguage);
      return buildStoryWallPromptBlock(inputs, script, characters, targetLang);
    }
  },

  'velvet-exit-storytelling': {
    id: 'velvet-exit-storytelling',
    name: 'Velvet Exit & Justice Stamp (35+ Women Betrayal & Timed Retribution)',
    badge: 'Velvet Exit',
    channelName: 'Velvet Exit / Justice Stories',
    description: 'Signature 35+ women storytelling formula like Velvet Exit. Generates 3 ready-to-paste Ideogram 2.0 prompts with pure black #050505 background, Rembrandt-lit serious woman, and 3-line text stack: White Setup (4-6w), Cyan Insult (4-6w ALL CAPS), and -5° slanted Distressed Red Stamp with Yellow Payoff + specific time (DIVORCED AT 3AM).',
    defaultThumbnailPreset: 'justice-stamp-velvet-exit',
    defaultTitleDescPreset: 'justice-stamp-retribution',
    defaultGenre: 'INFIDELITY',
    genreOptions: [
      {
        id: 'INFIDELITY',
        label: 'Marriage & Relationship Betrayal',
        description: 'Cruel spouse insult and swift divorce, asset freeze, or midnight walkout.'
      },
      {
        id: 'INHERITANCE',
        label: 'Family & In-Law Betrayal',
        description: 'Greedy in-laws or relatives insulting the protagonist before instant eviction or legal retribution.'
      },
      {
        id: 'CORPORATE',
        label: 'Workplace & Career Injustice',
        description: 'Dismissive boss humiliating employee before resignation at midnight or company takeover.'
      }
    ],
    buildPrompt: (inputs: PackagingInputs, script?: string, characters?: CharacterReference[], resolvedLanguage?: string) => {
      const targetLang = resolveTargetLanguage(inputs, resolvedLanguage);
      return buildJusticeStampPromptBlock(inputs, script, characters, targetLang);
    }
  },

  'v7-drama-revenge': {
    id: 'v7-drama-revenge',
    name: 'Master V7.0 Drama & Revenge (Women 35-65 Night + L-Shape Long-Text)',
    badge: 'V7 Master Drama',
    channelName: 'V7 Drama & Revenge',
    description: 'Master Prompt V7.0 Final formula for women 35-65 family drama, betrayal, and revenge stories. Features the locked Night + L-Shape 3-circle composition and locked 28-40 word 5-line emotional copy stack.',
    defaultThumbnailPreset: 'master-v7-night-lshape',
    defaultTitleDescPreset: 'v7-storytelling-retribution',
    defaultGenre: 'INFIDELITY',
    genreOptions: [
      { 
        id: 'INFIDELITY', 
        label: 'Family Travel Abandonment & Relationship Betrayal', 
        description: 'Abandonment in hotel/city, covert betrayal, turning into calm calculated power.' 
      },
      { 
        id: 'CORPORATE', 
        label: 'Workplace Betrayal & Stolen Credit', 
        description: 'Dismissive boss or stolen project turning into public exposure and keynote humiliation.' 
      },
      { 
        id: 'INHERITANCE', 
        label: 'Marriage, Divorce & Inheritance Retribution', 
        description: 'Greedy in-laws and disinheritance flipped by a single phone call or legal lock.' 
      }
    ],
    buildPrompt: (inputs: PackagingInputs, script?: string, characters?: CharacterReference[], resolvedLanguage?: string) => {
      const targetLang = resolveTargetLanguage(inputs, resolvedLanguage);
      return buildMasterV7PromptBlock(inputs, script, characters, targetLang);
    }
  },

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
${inputs.thumbnailPreset === 'master-v7-night-lshape' ? `
• MANDATORY MASTER V7.0 NIGHT + L-SHAPE FORMULA (LOCKED 28-40 WORDS):
  ${MASTER_V7_NIGHT_LSHAPE_THUMBNAIL_FORMULA}

  Incorporate:
  - 30% foreground left: Protagonist ${protagonistName} (${inputs.protagonistVisualDesc || '36-45 elegant woman'}), arms crossed confident calm sharp focus in dark elegant night attire.
  - 70% background right: Turning point or power aftermath from script at night with bokeh blur (never setup scene).
  - Top right 3 circles in L-shape cluster (Evidence, Isolation, Consequence) with white border 5px and thick red curved arrow #FF0000 18px.
  - Locked 5-line 28-40 words text stack on left: White setup, Cyan villain quote, Pink cursive dignity, Yellow anchor twist, Red shock payoff.
` : inputs.thumbnailPreset === 'mexican-western-1930s' ? `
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
• Text on Image Overlay (Strict Retention Golden Rule):
  - Extract 2 to 3 high-impact words in ${targetLang} obeying the Universal Copy Formula: [I / ME / MY] + [SHOCK RESULT or PAIN].
  - Result or Pain ONLY. NEVER the HOW (never "HOW / CÓMO / POR QUÉ").
  - Extreme Specificity (specific money, role, time anchor e.g. if Spanish: "ME DESPIDIÓ A LAS 9AM", "COMPRÉ SU EMPRESA", "DESALOJADO EN LA LLUVIA"; if English: "FIRED AT 9AM", "BOUGHT HIS COMPANY", "EVICTED IN RAIN").
  - Ban generic insults ("BASURA INÚTIL" is forbidden). Never ask questions. Never spoil the ending.
  - Rendered in bold condensed typography (Impact / Bebas Neue style) in bright yellow #FFEB00 with a thick 14px black outline, placed top center.
• Single continuous ${targetLang} paragraph prompt ready for text-to-image generators.

PART 2 — YOUTUBE TITLES (3 VARIANTS) IN ${targetLang.toUpperCase()}:
• Golden Law: "Title makes them CLICK. Thumbnail text makes them STAY."
• Strategy: "${selectedTitleDesc.name}"
• Strict Length: EACH variant MUST BE between 60 and 100 characters in ${targetLang}.
• Formatting: Title Case or sentence case. One uppercase letter at the start. DO NOT use all-caps.
• Variant A (Direct Conflict & Specific Pain): Targets the public injustice and the unexpected retribution without spoiling the resolution.
• Variant B (Intrigue / Hidden Clause Hook): Sparks curiosity about the hidden secret or clause without generic questions. (NEVER write "¿Qué secreto descubrió...?". Use compelling curiosity phrasing like "${antagonistName} me dejó sin nada, pero el contrato guardaba una última cláusula").
• Variant C (Proof-Object Focused): Highlights the decisive evidence (${inputs.proofObject}) that turns the tables.

PART 3 — YOUTUBE DESCRIPTION IN ${targetLang.toUpperCase()}:
• Line 1 Hook (THE 15-30 SECOND RETENTION LOCK): 1 irresistible opening sentence in ${targetLang} visible before "Show more". The first 8-12 words MUST echo the thumbnail text / overlay text word-for-word, immediately prove the thumbnail claim, and open a brand-new micro-question so viewer retention stays high.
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
${inputs.thumbnailPreset === 'master-v7-night-lshape' ? `
• MANDATORY MASTER V7.0 NIGHT + L-SHAPE FORMULA (LOCKED 28-40 WORDS):
  ${MASTER_V7_NIGHT_LSHAPE_THUMBNAIL_FORMULA}

  Incorporate:
  - 30% foreground left: Protagonist ${protagonistName} (${inputs.protagonistVisualDesc || '36-45 elegant woman'}), arms crossed confident calm sharp focus in dark elegant night attire.
  - 70% background right: Turning point or power aftermath from script at night with bokeh blur (never setup scene).
  - Top right 3 circles in L-shape cluster (Evidence of betrayal, Isolation, Consequence) with white border 5px and thick red curved arrow #FF0000 18px.
  - Locked 5-line 28-40 words text stack on left: White setup, Cyan villain quote, Pink cursive dignity, Yellow anchor twist, Red shock payoff.
` : inputs.thumbnailPreset === 'mexican-western-1930s' ? `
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
  4. TEXT ON IMAGE (Strict Retention Golden Rule):
     - Maximum 2-3 words in ${targetLang} obeying the Universal Copy Formula: [I / ME / MY] + [SHOCK RESULT or PAIN].
     - Result or Pain ONLY. NEVER the HOW (never "HOW / CÓMO / POR QUÉ").
     - High Specificity: Specific person, money, or time (e.g. if Spanish: "MI HERMANA ME LO QUITÓ", "TRAICIÓN A LAS 3AM", "DIVORCIADA A LAS 3AM", "ATRAPADOS EN EL HOTEL"; if English: "MY SISTER STOLE HIM", "DIVORCED AT 3AM", "CAUGHT AT THE HOTEL").
     - Never generic. Never ask questions. Never spoil the ending.
     - Font: Impact Bold / Bebas Neue style. Color: Vivid bright yellow #FFEB00 with a thick 14px black outline, placed TOP CENTER occupying 15% height. Optional second white line below: if Spanish "MI FAMILIA LO SABÍA" or if English "MY FAMILY KNEW" with 8px black outline.
  5. STRICTLY FORBIDDEN: More than 2 people visible in foreground, sharp background, text longer than 4 words, small face, fake plastic AI look.
`}
• Character Names: MUST explicitly name "${protagonistName}" and "${antagonistName}".
• DELIVERY: Deliver as ONE continuous ${targetLang} paragraph prompt ready for text-to-image generators (Midjourney/Flux).

PART 2 — YOUTUBE TITLES (3 VARIANTS) IN ${targetLang.toUpperCase()}:
• Golden Law: "Title makes them CLICK. Thumbnail text makes them STAY."
• Rules: Strictly 60-100 characters each in ${targetLang}. NOT in all-caps, exactly one capital letter at the start.
• Themes: Betrayal + Complicit family + Unresolved intrigue (no spoilers of final retribution).
• Variant A (Direct Conflict & Specific Pain): Boldly exposes the infidelity and the accomplice in-law without spoiling the ending.
• Variant B (Intrigue / Complicity Discovery): Focuses on discovering that the family hid the truth. (NEVER write weak rhetorical questions like "¿Qué secreto descubrió...?").
• Variant C (Proof Object / Phone Focused): Centers on the phone messages, receipt, or physical evidence (${inputs.proofObject}) that blew the secret open.

PART 3 — YOUTUBE DESCRIPTION IN ${targetLang.toUpperCase()}:
• Line 1 Hook (THE 15-30 SECOND RETENTION LOCK): 1 punchy sentence in ${targetLang} visible before "Show more". The first 8-12 words MUST repeat the thumbnail text word-for-word, immediately prove the thumbnail claim, and open a new micro-question to prevent drop-off.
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
${inputs.thumbnailPreset === 'master-v7-night-lshape' ? `
• MANDATORY MASTER V7.0 NIGHT + L-SHAPE FORMULA (LOCKED 28-40 WORDS):
  ${MASTER_V7_NIGHT_LSHAPE_THUMBNAIL_FORMULA}

  Incorporate:
  - 30% foreground left: Protagonist ${protagonistName} (${inputs.protagonistVisualDesc || '36-45 elegant woman'}), arms crossed confident calm sharp focus in dark elegant night attire.
  - 70% background right: Turning point or power aftermath from script at night with bokeh blur (never setup scene).
  - Top right 3 circles in L-shape cluster (Evidence of betrayal, Isolation, Consequence) with white border 5px and thick red curved arrow #FF0000 18px.
  - Locked 5-line 28-40 words text stack on left: White setup, Cyan villain quote, Pink cursive dignity, Yellow anchor twist, Red shock payoff.
` : inputs.thumbnailPreset === 'mexican-western-1930s' ? `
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
  4. TEXT ON IMAGE (Strict Retention Golden Rule):
     - Extract 2-3 impact words in ${targetLang} obeying the Universal Copy Formula: [I / ME / MY] + [SHOCK RESULT or PAIN].
     - Result or Pain ONLY. NEVER the HOW (never "HOW / CÓMO / POR QUÉ").
     - Extreme Specificity (e.g. if Spanish: "ME ROBÓ LA CASA", "DESALOJADA A LAS 3AM", "DESHEREDADA EN LA CENA"; if English: "THEY STOLE MY HOUSE", "KICKED OUT AT 3AM", "DISOWNED AT DINNER").
     - Never generic. Never ask questions. Never spoil the ending.
     - Bright yellow #FFEB00 with a thick 14px black outline, placed TOP CENTER, 15% thumbnail height. Optional second white line: if Spanish "TENGO LA ESCRITURA" or if English "I HAVE THE DEED" with 8px black outline.
  5. STRICTLY FORBIDDEN: Small face, more than 2 people in focus, sharp background, text longer than 4 words, smooth plastic AI look.
`}
• Character Names: The prompt MUST explicitly name "${protagonistName}" and "${antagonistName}".
• DELIVERY: Deliver as ONE continuous ${targetLang} paragraph prompt ready for image generators.

PART 2 — YOUTUBE TITLES (3 VARIANTS) IN ${targetLang.toUpperCase()}:
• Golden Law: "Title makes them CLICK. Thumbnail text makes them STAY."
• Rules: Strictly 60-100 characters each in ${targetLang}. NOT in all-caps, exactly one capital letter at the start.
• Themes: Inheritance + Family eviction attempt + Legal retribution without spoiling the outcome.
• Variant A (Direct Conflict & Specific Pain): Focuses on the attempt to steal the home or disown the protagonist.
• Variant B (Moral Dilemma & Hidden Clause Hook): Focuses on family betrayal and the hidden legal clause without weak rhetorical questions (NO "¿Qué secreto...?").
• Variant C (Deed / Will / Folder Focused): Highlights the hidden deed or testament (${inputs.proofObject}) that completely flips the power.

PART 3 — YOUTUBE DESCRIPTION IN ${targetLang.toUpperCase()}:
• Line 1 Hook (THE 15-30 SECOND RETENTION LOCK): 1 irresistible opening sentence in ${targetLang} visible before "Show more". The first 8-12 words MUST repeat the thumbnail text word-for-word, immediately prove the thumbnail claim, and open a brand-new micro-question so retention stays high.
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

${UNIVERSAL_RETENTION_GOLDEN_RULES}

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
${inputs.thumbnailPreset === 'master-v7-night-lshape' ? `
• MANDATORY MASTER V7.0 NIGHT + L-SHAPE FORMULA (LOCKED 28-40 WORDS):
  ${MASTER_V7_NIGHT_LSHAPE_THUMBNAIL_FORMULA}

  Incorporate:
  - 30% foreground left: Protagonist ${protagonistName} (${inputs.protagonistVisualDesc || '36-45 elegant woman'}), arms crossed confident calm sharp focus in dark elegant night attire.
  - 70% background right: Turning point or power aftermath from script at night with bokeh blur (never setup scene).
  - Top right 3 circles in L-shape cluster (Evidence of betrayal, Isolation, Consequence) with white border 5px and thick red curved arrow #FF0000 18px.
  - Locked 5-line 28-40 words text stack on left: White setup, Cyan villain quote, Pink cursive dignity, Yellow anchor twist, Red shock payoff.
` : `
• MANDATORY EXACT THUMBNAIL PROMPT FORMULA:
  ${MEXICAN_WESTERN_1930S_MASTER_STYLE} + SCENE: [PROTAGONIST ACTION + EMOTION], holding [PROP], facing [ANTAGONISTS NUMBER + CLOTHES + ACTION], [LOCATION DETAIL], [TIME OF DAY] golden hour cinematic lighting, dramatic emotional confrontation, tears, pointing fingers, laughing rich people behind, protagonist in foreground larger and sharp focus, ultra detailed skin, 8k --ar 16:9 --style raw --no text, no words, no cartoon

• SCENE INJECTION: Replace [PROTAGONIST ACTION + EMOTION] with ${protagonistName}'s emotional confrontation with tears streaming down dusty cheeks and defiant eyes; replace [PROP] with ${inputs.proofObject || 'ancestral deed'}; replace [ANTAGONISTS NUMBER + CLOTHES + ACTION] with ${antagonistName} and accomplices pointing fingers and laughing in fine 1930s clothes; replace [LOCATION DETAIL] with old Mexican rancho dusty courtyard; [TIME OF DAY] golden hour warm sunset.
`}
• Overlay Text: 2 to 3 words in ${targetLang} obeying [I/ME/MY] + [SHOCK RESULT/PAIN] (e.g., if Spanish: "ME ROBÓ EL RANCHO", "EXPULSADA AL AMANECER", "TENGO LA ESCRITURA"). Result or pain only, never how.
• Single continuous ${targetLang} paragraph prompt ready for text-to-image generators.

PART 2 — YOUTUBE TITLES (3 VARIANTS) IN ${targetLang.toUpperCase()}:
• Golden Law: "Title makes them CLICK. Thumbnail text makes them STAY."
• Strategy: "${selectedTitleDesc.name}"
• Strict Length: 60-100 characters each in ${targetLang}. Title Case or sentence case. No all-caps.
• Themes: 1930s Rancho injustice, stolen land, unexpected document proof, moral retribution without spoiling the ending.

PART 3 — YOUTUBE DESCRIPTION IN ${targetLang.toUpperCase()}:
• Line 1 Hook (THE 15-30 SECOND RETENTION LOCK): First 8-12 words MUST echo the thumbnail claim word-for-word and open a new micro-question.
• Context Paragraph, CTA, Pinned Question, 5 Hashtags (#western1930 #telenovela #venganza #justicia #rancho), and Chapter Timestamps.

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

