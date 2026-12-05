import { useState, type KeyboardEvent } from 'react';
import { diySound } from '../utils/sound';

interface BuildChallengeGameProps {
  onUnlockBadge: (id: string) => void;
}

interface Idea {
  n: string;
  d: string;
  fix: string;
}

const FAMILIES: { k: RegExp; ideas: Idea[] }[] = [
  {
    k: /card|box|carton|cereal/,
    ideas: [
      { n: 'Desk Organiser', d: 'A multi-compartment tray that keeps pens, clips and sticky notes in order.', fix: 'Messy desk' },
      { n: 'Foldable Phone Stand', d: 'A sturdy angled stand that holds a phone for video calls and recipes.', fix: 'No phone stand' },
      { n: 'Marble Run Maze', d: 'A tilting maze with ramps and walls that guides a marble to the finish.', fix: 'Boring break time' },
    ],
  },
  {
    k: /paper|news|note|book|origami/,
    ideas: [
      { n: 'Pop-up Greeting Card', d: 'A card with a 3D pop-up scene that springs out when it opens.', fix: 'Last-minute gift' },
      { n: 'Paper Catapult', d: 'A folded-paper launcher to test angle, force and distance.', fix: 'Learning physics' },
      { n: 'Origami Seed Pot', d: 'A folded pot that can be planted straight into soil.', fix: 'Plastic pots' },
    ],
  },
  {
    k: /bottle|plastic|pet/,
    ideas: [
      { n: 'Self-watering Planter', d: 'A bottle planter with a wick that waters your plant slowly.', fix: 'Forgetting to water plants' },
      { n: 'Bird Feeder', d: 'A hanging feeder with feeding holes and a perch.', fix: 'Hungry birds' },
      { n: 'Pen & Brush Holder', d: 'A cut-and-decorated holder with a layered look.', fix: 'Scattered stationery' },
    ],
  },
  {
    k: /cd|disc|dvd/,
    ideas: [
      { n: 'Spinning Colour Top', d: 'A CD top that blends colours into rainbows as it spins.', fix: 'Understanding colour mixing' },
      { n: 'Mosaic Coaster Set', d: 'Reflective mosaic coasters made from CD shards.', fix: 'Wet table rings' },
    ],
  },
  {
    k: /stick|popsicle|wood|ice.?cream|ply/,
    ideas: [
      { n: 'Mini Truss Bridge', d: 'A bridge model with triangles that you can load-test with weights.', fix: 'Learning how bridges hold weight' },
      { n: 'Stick Catapult', d: 'A spring-style launcher stacked from sticks and a rubber band.', fix: 'Fun contest idea' },
      { n: 'Pencil Caddy', d: 'A tidy log-cabin style pencil holder.', fix: 'Lost pencils' },
    ],
  },
  {
    k: /fabric|cloth|shirt|jeans|denim|cotton|sock/,
    ideas: [
      { n: 'No-sew Tote Bag', d: 'A grab-and-go bag from an old T-shirt using only cuts and knots.', fix: 'Single-use bags' },
      { n: 'Cable Pouch', d: 'A small zip-free pouch that stops cables tangling.', fix: 'Tangled chargers' },
    ],
  },
  {
    k: /can|tin|steel|metal|aluminium|aluminum/,
    ideas: [
      { n: 'Punched-tin Lantern', d: 'A can lantern whose punched pattern casts stars on the wall.', fix: 'Dark corners' },
      { n: 'Herb Pot', d: 'A painted can pot with drainage holes for kitchen herbs.', fix: 'No space for plants' },
    ],
  },
  {
    k: /glass|jar|mason/,
    ideas: [
      { n: 'Jar Lamp', d: 'A warm glow lamp inside a jar with a simple LED.', fix: 'Bright harsh lighting' },
      { n: 'Mini Terrarium', d: 'A tiny closed garden with layers of stone, soil and moss.', fix: 'Dull windowsill' },
    ],
  },
  {
    k: /clay|dough|plaster|mud/,
    ideas: [
      { n: 'Pinch-pot Planter', d: 'A hand-shaped planter you can paint after it dries.', fix: 'Bare shelf' },
      { n: 'Trinket Dish', d: 'A shallow dish for rings, keys and clips.', fix: 'Lost small items' },
    ],
  },
  {
    k: /wire|led|arduino|circuit|battery|motor|bulb|electr|resistor|sensor/,
    ideas: [
      { n: 'Touch-switch Night Lamp', d: 'A lamp that lights up with a simple switch and an LED circuit.', fix: 'Fumbling for the switch at night' },
      { n: 'Door Alert Buzzer', d: 'A buzzer that sounds when a door opens, using a basic contact switch.', fix: 'Unwanted visitors' },
      { n: 'Mini Fan', d: 'A tiny battery fan built from a motor and cut blades.', fix: 'Hot study hours' },
    ],
  },
];

const GENERIC: Idea[] = [
  { n: 'Everyday Helper', d: 'A small organiser or holder that fixes an annoying daily problem.', fix: 'A daily annoyance' },
  { n: 'Desk Gadget', d: 'A simple moving or standing gadget that makes your workspace better.', fix: 'A boring workspace' },
  { n: 'Mini Learning Model', d: 'A hands-on model that explains one science or engineering idea.', fix: 'Hard-to-understand concepts' },
];

function approachTail(a: string): string {
  if (/proto/.test(a)) return 'Build a rough first version fast, test it, then fix what fails and make a better second version.';
  if (/sketch|design|plan/.test(a)) return 'Sketch it from the top and side first, label the sizes, then follow your drawing exactly.';
  if (/recycl|upcycl|reuse|waste/.test(a)) return 'Use only what you already have, and keep every offcut for decoration or a second project.';
  if (/mechan|move|gear|lever/.test(a)) return 'Add one moving part such as a hinge, lever or spring and test that it moves smoothly.';
  if (/art|paint|decor|creativ/.test(a)) return 'Finish with colours, patterns or stickers so it looks like your own signature design.';
  if (/quick|simple|fast|easy/.test(a)) return 'Keep it to the fewest cuts and joins so you can finish in one sitting.';
  return 'Plan, make a small test piece, then build the final version step by step.';
}

function hash(s: string): number {
  let h = 7;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return h;
}

function titleCase(w: string): string {
  return w.replace(/\b\w/g, (c) => c.toUpperCase());
}

interface BuildSolution {
  name: string;
  desc: string;
  fix: string;
  steps: string[];
  time: string;
  level: string;
  mat: string;
  tool: string;
  app: string;
}

function buildIdea(material: string, tool: string, approach: string, variant: number): BuildSolution {
  const m = material.toLowerCase();
  const t = tool.toLowerCase();
  const a = approach.toLowerCase();
  let list = GENERIC;
  for (let i = 0; i < FAMILIES.length; i++) {
    if (FAMILIES[i].k.test(m)) {
      list = FAMILIES[i].ideas;
      break;
    }
  }
  const idea = list[(hash(`${m}|${t}|${a}`) + variant) % list.length];
  const steps = [
    `Collect your ${material} and keep your ${tool} ready. Check the size of the thing you want to solve: "${idea.fix}".`,
    `Mark the pieces for the ${idea.n} and use your ${tool} to cut, shape or join them.`,
    approachTail(a),
    'Test it for real. If anything wobbles, slips or breaks, adjust and try again.',
  ];
  const isGeneric = list === GENERIC;
  return {
    name: isGeneric ? `${titleCase(material)} ${idea.n}` : idea.n,
    desc: idea.d,
    fix: idea.fix,
    steps,
    time: `${20 + (hash(m + t) % 5) * 10} min`,
    level: ['Easy', 'Easy', 'Medium', 'Medium', 'Hard'][hash(a + m) % 5],
    mat: material,
    tool,
    app: approach,
  };
}

export function BuildChallengeGame({ onUnlockBadge }: BuildChallengeGameProps) {
  const [material, setMaterial] = useState('');
  const [tool, setTool] = useState('');
  const [approach, setApproach] = useState('');
  const [hint, setHint] = useState('');
  const [result, setResult] = useState<BuildSolution | null>(null);
  const [variant, setVariant] = useState(0);

  const generate = (nextVariant: number, isRetry = false) => {
    const mat = material.trim();
    const tl = tool.trim();
    const app = approach.trim();
    if (!mat || !tl || !app) {
      setHint('Please fill in a material, a tool and an approach.');
      setResult(null);
      return;
    }
    setHint('');
    setVariant(nextVariant);
    setResult(buildIdea(mat, tl, app, nextVariant));
    diySound.good();
    onUnlockBadge('maker');
    if (isRetry) onUnlockBadge('curious');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      generate(0);
    }
  };

  return (
    <section id="buildChallengeGame" className="py-10 px-4 max-w-5xl mx-auto">
      <div className="bcg-card">
        <span className="bcg-pill">🧩 Mini Game</span>
        <h3 className="bcg-title">Build Challenge</h3>
        <p className="bcg-sub">Choose a material, tool and approach to solve a tiny DIY problem.</p>

        <div className="bcg-fields">
          <label className="bcg-field">
            <span>Material</span>
            <input
              className="bcg-input"
              id="bcgMaterial"
              list="bcgMaterials"
              placeholder="Cardboard"
              autoComplete="off"
              maxLength={40}
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </label>
          <label className="bcg-field">
            <span>Tool</span>
            <input
              className="bcg-input"
              id="bcgTool"
              list="bcgTools"
              placeholder="Scissors"
              autoComplete="off"
              maxLength={40}
              value={tool}
              onChange={(e) => setTool(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </label>
          <label className="bcg-field">
            <span>Approach</span>
            <input
              className="bcg-input"
              id="bcgApproach"
              list="bcgApproaches"
              placeholder="Prototype"
              autoComplete="off"
              maxLength={40}
              value={approach}
              onChange={(e) => setApproach(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </label>
        </div>

        <datalist id="bcgMaterials">
          <option value="Cardboard" />
          <option value="Paper" />
          <option value="Plastic bottle" />
          <option value="Old CD" />
          <option value="Popsicle sticks" />
          <option value="Fabric" />
          <option value="Tin can" />
          <option value="Glass jar" />
          <option value="Clay" />
          <option value="Wires & LED" />
        </datalist>
        <datalist id="bcgTools">
          <option value="Scissors" />
          <option value="Glue gun" />
          <option value="Tape" />
          <option value="Ruler" />
          <option value="Marker" />
          <option value="Screwdriver" />
          <option value="Soldering iron" />
        </datalist>
        <datalist id="bcgApproaches">
          <option value="Prototype" />
          <option value="Sketch first" />
          <option value="Upcycle" />
          <option value="Mechanical" />
          <option value="Artistic" />
          <option value="Quick & simple" />
        </datalist>

        <button type="button" className="bcg-go" id="bcgGo" onClick={() => generate(0)}>
          Build My Solution ✦
        </button>

        <p className="bcg-hint" id="bcgHint" role="alert">
          {hint}
        </p>

        <div className="bcg-result" id="bcgResult" hidden={!result} aria-live="polite">
          {result && (
            <>
              <span className="bcg-tag">Your solution</span>
              <h4 className="bcg-name">{result.name}</h4>
              <p className="bcg-desc">
                {result.desc} Solves: {result.fix}.
              </p>
              <div className="bcg-meta">
                <span className="bcg-chip">🧱 {result.mat}</span>
                <span className="bcg-chip">🛠️ {result.tool}</span>
                <span className="bcg-chip">🧭 {result.app}</span>
                <span className="bcg-chip">⏱ {result.time}</span>
                <span className="bcg-chip">📶 {result.level}</span>
              </div>
              <ol className="bcg-steps">
                {result.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <button
                type="button"
                className="bcg-again"
                onClick={() => generate(variant + 1, true)}
              >
                Try another idea ↻
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
