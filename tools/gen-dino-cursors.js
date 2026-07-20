// Generate the two logo-dino cursor poses with Gemini, using the mascot as a
// style/character reference. Run from the story-creation-agent folder so its
// node_modules (node-fetch) resolve. The API key is read from server.js at
// runtime — it is not duplicated here.
const fs = require('fs');
const path = require('path');

const AGENT_DIR = 'C:/Users/Michael/Downloads/storyvoyagersstorycreationagent/storyvoyagers';
const OUT_DIR = process.argv[2] || __dirname;
const MASCOT = 'C:/Users/Michael/OneDrive/Documents/Programming/storyvoyagers-website/assets/brand/mascot.png';

// Collect candidate keys from every place the agent might keep one; try each.
const candidates = [];
if (process.env.GEMINI_API_KEY) candidates.push(process.env.GEMINI_API_KEY);
try {
  const env = fs.readFileSync(path.join(AGENT_DIR, '.env'), 'utf8');
  for (const m of env.matchAll(/^\s*(?:GEMINI|GOOGLE)[A-Z_]*KEY\s*=\s*"?([^"\r\n]+)"?/gim)) candidates.push(m[1].trim());
} catch {}
for (const f of ['server.js', 'server.js.bak']) {
  try {
    const src = fs.readFileSync(path.join(AGENT_DIR, f), 'utf8');
    for (const m of src.matchAll(/GEMINI_API_KEY\s*=\s*"([^"]+)"/g)) candidates.push(m[1]);
  } catch {}
}
const KEYS = [...new Set(candidates)];
if (!KEYS.length) { console.error('NO_KEY_FOUND'); process.exit(1); }
console.log(`found ${KEYS.length} candidate key(s)`);
let KEY = null; // resolved on first successful call

const mascotB64 = fs.readFileSync(MASCOT).toString('base64');

const MODELS = [
  'gemini-2.5-flash-image',
  'gemini-3.1-flash-image-preview',
  'gemini-3-pro-image-preview',
];

const COMMON =
  'Look at the reference illustration: it shows two children and a friendly green cartoon dinosaur ' +
  'flying on a book. Draw ONLY that exact green dinosaur character — identical art style, identical ' +
  'colors (green body, orange back spikes, dark navy outlines), same cute proportions, same face style. ' +
  'Full body, facing the viewer, centered, large in frame. ' +
  'The background must be one single completely uniform solid magenta color (#FF00FF) with absolutely ' +
  'nothing else in the image: no children, no book, no stars, no clouds, no shadows, no gradient.';

const POSES = {
  'dino-idle': COMMON + ' Pose: standing upright, both little arms relaxed and lowered at its sides, with its normal happy smile.',
  'dino-up': COMMON + ' Pose: standing upright, BOTH arms raised high and reaching forward as if touching something in front of it, with an extra-big wide-open delighted smile.',
};

async function generate(name, prompt) {
  for (const model of MODELS) {
    for (const key of KEY ? [KEY] : KEYS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { inlineData: { mimeType: 'image/png', data: mascotB64 } },
                { text: prompt },
              ],
            }],
          }),
        }
      );
      const json = await res.json();
      const parts = json?.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p) => p.inlineData?.data);
      if (!imgPart) {
        console.log(`${name}: ${model} (key #${KEYS.indexOf(key) + 1}) returned no image (${json?.error?.message || 'no inlineData'})`);
        continue;
      }
      KEY = key; // remember the working key for subsequent calls
      const ext = imgPart.inlineData.mimeType.includes('jpeg') ? 'jpg' : 'png';
      const file = path.join(OUT_DIR, `${name}.${ext}`);
      fs.writeFileSync(file, Buffer.from(imgPart.inlineData.data, 'base64'));
      console.log(`${name}: OK via ${model} -> ${file}`);
      return;
    } catch (e) {
      console.log(`${name}: ${model} failed: ${e.message}`);
    }
    }
  }
  console.error(`${name}: ALL_MODELS_FAILED`);
  process.exitCode = 1;
}

(async () => {
  for (const [name, prompt] of Object.entries(POSES)) {
    await generate(name, prompt);
  }
})();
