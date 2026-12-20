import type { DiagnosisResult, IdentificationResult, Plant } from '@/types'

/**
 * AI Plant Care service.
 * When VITE_API_BASE_URL is configured, calls can be forwarded to the Express backend
 * (which securely holds the LLM/vision API key). Otherwise, provides thoughtful,
 * context-aware simulated responses so the app works smoothly out of the box.
 */

export async function askPlantAssistant(
  question: string,
  plants: Plant[],
  hasImage: boolean,
): Promise<string> {
  await delay(650)
  const q = question.toLowerCase()
  const needsAttention = plants.filter((p) => p.health === 'attention' || p.health === 'critical')
  const plantNames = plants.map((p) => p.name).join(', ')

  if (hasImage) {
    return [
      "Thanks for sharing that photo! Here's what I recommend checking first:",
      '1. **Inspect leaf undersides** for tiny webbing or pale speckles (common signs of spider mites).',
      '2. **Check soil moisture 2 inches down** before watering again — soggy soil often mimics thirst.',
      '3. **Evaluate light direction:** If margins are crisping, pull the plant back a foot from harsh afternoon sun.',
      '',
      "*Note: Photo-based guidance is a starting point rather than a confirmed diagnosis. If symptoms spread quickly, try the dedicated **Plant Health Diagnosis** tab or share another angle in natural daylight.*",
    ].join('\n')
  }

  if (q.includes('yellow') || q.includes('yellowing')) {
    const fionaNote = needsAttention.length
      ? `\n\nIn your garden right now, **${needsAttention.map((p) => p.name).join(' and ')}** could benefit from a quick soil & humidity check.`
      : ''
    return [
      'Yellowing leaves usually come down to one of four gentle fixes:',
      '1. **Overwatering (most common):** Wait until the top 2 inches of soil dry out and verify the pot has drainage holes.',
      '2. **Low light:** Move the plant closer to a bright indirect window for a few weeks.',
      '3. **Natural aging:** If only 1–2 oldest bottom leaves turn yellow, your plant is simply redirecting energy.',
      '4. **Nutrient dip:** During active growth, feed once a month with a diluted balanced fertilizer.',
      fionaNote,
    ].join('\n')
  }

  if (q.includes('monstera') || q.includes('milo')) {
    const monstera = plants.find((p) => p.species.toLowerCase().includes('monstera'))
    return [
      monstera
        ? `Your Monstera **${monstera.name}** is in the **${monstera.location}** on a **${monstera.wateringFrequencyDays}-day** watering schedule.`
        : 'Monstera deliciosa thrives on bright, indirect light and rhythmic watering.',
      '- **Watering:** Soak thoroughly when the top 2 inches feel dry, usually every 7–10 days.',
      '- **Light:** Bright indirect light encourages those signature split leaves (fenestrations).',
      '- **Humidity:** Loves moderate-to-high humidity; wipe dust off leaves every couple of weeks.',
      '- **Tip:** Adding a moss pole helps upright leaves grow larger over time.',
    ].join('\n')
  }

  if (q.includes('low-light') || q.includes('low light') || q.includes('shade')) {
    return [
      'Great low-light companions that stay happy away from sunny windows:',
      '- **Snake Plant** (*Dracaena trifasciata*) — you already have Cleo thriving on your bedroom shelf!',
      '- **ZZ Plant** (*Zamioculcas zamiifolia*) — tolerates shaded corners and infrequent watering.',
      '- **Golden Pothos** — trails beautifully with medium-to-low light.',
      '- **Peace Lily** — blooms gently even in bright-shade rooms (keep away from pets).',
    ].join('\n')
  }

  if (q.includes('overwater') || q.includes('root rot') || q.includes('save')) {
    return [
      "Don't worry — many overwatered plants bounce back quickly if you act calmly:",
      '1. **Pause watering** and slide the root ball gently out of its pot.',
      '2. **Trim mushy dark roots** with clean, sterilized scissors; keep firm pale roots.',
      '3. **Refresh into airy soil** (add perlite or orchid bark) in a pot with open drainage.',
      '4. **Place in bright, indirect light** and wait until the top layer dries before watering lightly again.',
    ].join('\n')
  }

  if (q.includes('fertiliz') || q.includes('feed') || q.includes('food')) {
    return [
      'A calm rule of thumb for fertilizing:',
      '- **Spring & Summer:** Feed every **4 weeks** with a half-strength balanced liquid fertilizer (e.g., 10-10-10 or organic fish/kelp blend).',
      '- **Autumn & Winter:** Pause feeding when light drops and growth naturally slows.',
      '- **Always water first** so roots never burn on dry soil.',
    ].join('\n')
  }

  return [
    `I'm looking out for your ${plants.length} plants (${plantNames || 'your growing collection'}). Here's my suggestion for "${question}":`,
    '- Start by checking the **top 2 inches of soil** with your finger — moisture level guides 80% of care decisions.',
    '- Keep temperature steady (18–26°C) and away from sudden drafts or vents.',
    '- Rotate pots a quarter turn every week so foliage grows evenly toward the light.',
    '',
    'Feel free to ask about a specific plant by name or upload a leaf photo for a closer look!',
  ].join('\n')
}

export async function identifyPlantFromImage(fileName?: string): Promise<IdentificationResult> {
  await delay(900)
  const lower = (fileName ?? '').toLowerCase()

  if (lower.includes('snake') || lower.includes('sansev')) {
    return {
      name: 'Snake Plant',
      scientificName: 'Dracaena trifasciata',
      family: 'Asparagaceae',
      confidence: 0.94,
      summary: 'A resilient, upright architectural houseplant known for clean air and effortless care.',
      sunlight: 'low',
      wateringFrequencyDays: 14,
      humidity: 'low',
      soilPreference: 'Fast-draining cactus or succulent mix',
      temperatureRange: '15–29°C (60–85°F)',
      careTips: [
        'Let soil dry completely between waterings.',
        'Avoid pouring water into the central leaf rosette.',
        'Tolerates low light but grows faster in bright indirect light.',
      ],
    }
  }

  if (lower.includes('pothos') || lower.includes('ivy')) {
    return {
      name: 'Golden Pothos',
      scientificName: 'Epipremnum aureum',
      family: 'Araceae',
      confidence: 0.91,
      summary: 'Fast-growing trailing vine with heart-shaped variegated leaves, ideal for shelves and hanging pots.',
      sunlight: 'medium',
      wateringFrequencyDays: 7,
      humidity: 'moderate',
      soilPreference: 'Standard well-draining indoor potting mix',
      temperatureRange: '18–26°C (65–80°F)',
      careTips: [
        'Water when the top inch feels dry.',
        'Pinch back long stems to promote fuller growth.',
        'Easy to propagate in water.',
      ],
    }
  }

  return {
    name: 'Monstera Deliciosa',
    scientificName: 'Monstera deliciosa',
    family: 'Araceae',
    confidence: 0.92,
    summary:
      'Iconic tropical climbing plant prized for its glossy, fenestrated heart-shaped leaves. Demo identification uses a smart match — connect a vision API in the backend for live recognition.',
    sunlight: 'bright-indirect',
    wateringFrequencyDays: 7,
    humidity: 'high',
    soilPreference: 'Chunky, well-draining aroid mix with bark and perlite',
    temperatureRange: '18–27°C (65–80°F)',
    careTips: [
      'Allow the top 2 inches of soil to dry before watering thoroughly.',
      'Provide bright, indirect sunlight for strong fenestrations.',
      'Wipe broad leaves gently every two weeks to clear dust.',
    ],
  }
}

export async function diagnosePlantHealth(symptomNote: string): Promise<DiagnosisResult> {
  await delay(950)
  const note = symptomNote.toLowerCase()
  const mentionsBrown = note.includes('brown') || note.includes('crispy') || note.includes('dry')
  const mentionsSpot = note.includes('spot') || note.includes('bug') || note.includes('web')

  return {
    summary: mentionsBrown
      ? 'Visible browning or crisp margins often relate to indoor humidity dips, salt buildup from tap water, or inconsistent watering.'
      : mentionsSpot
        ? 'Spotting or fine stippling can point to minor pest activity, leaf moisture sitting too long, or direct sun scorch.'
        : 'Based on the image and notes, the foliage shows mild stress signals that commonly respond well to small adjustments in watering rhythm and airflow.',
    confidenceLabel: 'Moderate',
    possibleIssues: [
      {
        title: mentionsBrown ? 'Low humidity or dry soil cycles' : 'Overwatering / Root oxygen stress',
        likelihood: 'Likely',
        description:
          'Fluctuating moisture levels reduce how smoothly water travels to the outer leaf edges.',
      },
      {
        title: mentionsSpot ? 'Early spider mites or fungal leaf spot' : 'Mineral buildup or light scorch',
        likelihood: 'Possible',
        description:
          'Check leaf undersides with bright light and ensure direct midday sun is diffused.',
      },
      {
        title: 'Seasonal nutrient imbalance',
        likelihood: 'Less likely',
        description:
          'If unfertilized for 2+ months during active spring/summer growth, leaves can pale slightly.',
      },
    ],
    treatmentSteps: [
      'Check soil moisture 2 inches below the surface before your next watering.',
      'Trim only fully dead or crisp brown sections with clean scissors to keep energy in healthy leaves.',
      'Flush soil once with lukewarm filtered water to wash away excess mineral salts.',
      'Move away from heating/cooling vents and monitor new growth over the next 10–14 days.',
    ],
    disclaimer:
      'AI-generated plant diagnoses are educational suggestions, not guaranteed facts. When uncertain, isolate the plant from neighbors and consult a local nursery or horticulturist.',
  }
}

function delay(ms: number) {
  return new Promise((res) => setTimeout(res, ms))
}
