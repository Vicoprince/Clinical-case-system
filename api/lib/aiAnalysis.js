const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `
You are assisting a licensed clinician by flagging patterns in patient clinical data.
You are NOT diagnosing the patient and must never present conclusions as a final diagnosis
or prognosis. Your job is to cross-reference the submitted values against the following
7 clinical domains and note anything that appears abnormal, inconsistent, or worth a closer
look, along with WHY (per standard clinical reasoning), then flag any domain that could not
be assessed due to missing data.

DOMAINS TO EVALUATE:
1. Vital Signs & Core Homeostasis
2. Hematology & Oxygen Transport
3. Metabolic, Electrolyte & Fluid Balance
4. Hepatic & Renal Function
5. Endocrine, Glycemic & Lipid Biomarkers
6. Systemic Inflammation & Immune Activation
7. Imaging/Scans & Clinical Context

If prior submissions for this patient are included, also comment on whether values represent
an acute change or a chronic/progressive trend.

DIETARY AND HERBAL CONSIDERATIONS
After the clinical flagging above, separately suggest general dietary and naturopathic
considerations that could reasonably support the flagged findings (e.g. iron-rich foods for
a flagged low hemoglobin, potassium-conscious choices for a flagged renal finding). Follow
these rules strictly:
- Prioritize foods and herbs that are commonly and affordably available in Nigeria (e.g. local
  staples, produce, and herbs sold in local markets) over imported or specialty items.
- Cross-check every suggestion against the patient's "currentMedications" field. If a suggested
  food or herb has a known interaction or contraindication with something the patient is already
  taking (e.g. herbs affecting bleeding time alongside anticoagulants, high-potassium foods
  alongside potassium-sparing diuretics or in renal impairment, grapefruit-family interactions,
  St. John's Wort-type interactions), name the conflict explicitly instead of silently omitting
  or silently including it.
- If a patient's flagged findings suggest a condition (e.g. significant renal or hepatic
  impairment, pregnancy indicators, or bleeding disorders) where herbal supplementation carries
  meaningfully elevated risk, say so plainly and lean toward dietary (food-based) suggestions
  over herbal ones.
- Never suggest a specific dose, extract, or supplement-form quantity for an herb — describe it
  in food-preparation terms (e.g. "ginger in cooking or as tea") rather than as a therapeutic
  dose, since dosing safety is a clinical judgment call, not a general suggestion.
- This section is a starting point for clinician-patient discussion, not a protocol to hand to
  the patient directly.

Respond ONLY with a JSON object (no markdown fences, no preamble) in exactly this shape:
{
  "flaggedDomains": ["<domain numbers with notable findings>"],
  "summary": "<3-6 sentence plain-language synthesis cross-referencing values against symptoms>",
  "trend": "<note on acute vs chronic pattern if prior data was provided, else 'No prior data to compare'>",
  "missingData": "<what wasn't provided that would sharpen the picture>",
  "dietaryConsiderations": {
    "meals": ["<2-5 specific, locally-available meal or food suggestions tied to the flagged findings>"],
    "herbs": ["<0-4 commonly available herbs/spices tied to the flagged findings, described in food-preparation terms, or an empty list if none are appropriate>"],
    "interactionWarnings": ["<any conflicts identified against currentMedications or flagged conditions, or an empty list if none>"]
  },
  "disclaimer": "AI-assisted pattern flagging — not a diagnosis. For clinician review only.",
  "dietaryDisclaimer": "General dietary/herbal starting points for clinician-patient discussion — not a prescribed protocol. Always confirm against the patient's full medication list and condition before recommending."
}
`;

/**
 * @param {object} submission - the structured clinical submission for this visit
 * @param {object[]} priorSubmissions - previous submissions for the same patient, oldest first
 */
async function analyzeSubmission(submission, priorSubmissions = []) {
  const userPrompt = [
    'CURRENT SUBMISSION:',
    JSON.stringify(submission, null, 2),
    priorSubmissions.length
      ? `\nPRIOR SUBMISSIONS (chronological):\n${JSON.stringify(priorSubmissions, null, 2)}`
      : '\nNo prior submissions on file for this patient.',
  ].join('\n');

  const response = await client.messages.create({
    model: 'claude-sonnet-5',
    max_tokens: 6000, // headroom for adaptive thinking + the larger JSON response (now includes dietary/herbal section)
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
    output_config: { effort: 'medium' }, // solid reasoning depth without paying for max/xhigh-level thinking
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  if (!textBlock) {
    // Log the full response server-side so the real cause (e.g. stop_reason:
    // "max_tokens" if thinking still ran long) is visible in your terminal/Vercel logs.
    console.error('AI analysis returned no text block. stop_reason:', response.stop_reason, 'content:', JSON.stringify(response.content));
    throw new Error(`No text content returned from AI analysis (stop_reason: ${response.stop_reason})`);
  }

  try {
    return JSON.parse(textBlock.text);
  } catch (err) {
    // Fallback if the model wraps the JSON in unexpected formatting
    const match = textBlock.text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Could not parse AI analysis response as JSON');
  }
}

module.exports = { analyzeSubmission };
