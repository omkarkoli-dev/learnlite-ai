/**
 * LearnLite AI — Bundled Built-in Demo Library (Offline-Ready)
 * All lessons are clearly labelled as Built-in Sample Content so the platform
 * works reliably without internet access or a live Gemini API key.
 */
window.LearnLite = window.LearnLite || {};

(function (LL) {
  const CHLOROPLAST_SVG = `
    <svg viewBox="0 0 640 310" role="img" aria-label="Labelled diagram of a chloroplast showing outer membrane, inner membrane, stroma, thylakoid, granum, and lamella">
      <defs>
        <linearGradient id="chloroOuter" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#10B981" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#059669" stop-opacity="0.16"/>
        </linearGradient>
        <linearGradient id="thylakoidGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#34D399"/>
          <stop offset="100%" stop-color="#059669"/>
        </linearGradient>
      </defs>
      <!-- Outer & Inner Membrane -->
      <ellipse cx="320" cy="160" rx="235" ry="108" fill="url(#chloroOuter)" stroke="#34D399" stroke-width="4"/>
      <ellipse cx="320" cy="160" rx="216" ry="92" fill="#0D261F" stroke="#6EE7B7" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Stroma Label Area -->
      <text x="320" y="232" fill="#A7F3D0" font-size="13" text-anchor="middle" font-weight="600">Stroma (enzyme-rich fluid where Calvin Cycle occurs)</text>
      <!-- Lamellae Connectors -->
      <line x1="210" y1="150" x2="290" y2="142" stroke="#6EE7B7" stroke-width="4"/>
      <line x1="350" y1="158" x2="420" y2="148" stroke="#6EE7B7" stroke-width="4"/>
      <line x1="210" y1="176" x2="290" y2="176" stroke="#6EE7B7" stroke-width="4"/>
      <!-- Granum Stack 1 -->
      <g transform="translate(155, 118)">
        <rect x="0" y="0" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
        <rect x="0" y="18" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
        <rect x="0" y="36" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
        <rect x="0" y="54" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
      </g>
      <!-- Granum Stack 2 -->
      <g transform="translate(288, 108)">
        <rect x="0" y="0" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
        <rect x="0" y="18" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
        <rect x="0" y="36" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
        <rect x="0" y="54" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
        <rect x="0" y="72" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
      </g>
      <!-- Granum Stack 3 -->
      <g transform="translate(418, 122)">
        <rect x="0" y="0" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
        <rect x="0" y="18" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
        <rect x="0" y="36" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
        <rect x="0" y="54" width="66" height="14" rx="7" fill="url(#thylakoidGrad)"/>
      </g>
      <!-- Callout Lines & Labels -->
      <line x1="142" y1="88" x2="96" y2="42" stroke="#93B8FF" stroke-width="1.5"/>
      <text x="16" y="36" fill="#F4F7FC" font-size="13" font-weight="600">Outer Membrane</text>

      <line x1="205" y1="80" x2="232" y2="34" stroke="#93B8FF" stroke-width="1.5"/>
      <text x="200" y="24" fill="#F4F7FC" font-size="13" font-weight="600">Inner Membrane</text>

      <line x1="354" y1="115" x2="430" y2="42" stroke="#93B8FF" stroke-width="1.5"/>
      <text x="436" y="38" fill="#F4F7FC" font-size="13" font-weight="600">Thylakoid Disc</text>

      <line x1="155" y1="154" x2="88" y2="176" stroke="#93B8FF" stroke-width="1.5"/>
      <text x="14" y="180" fill="#F4F7FC" font-size="13" font-weight="600">Granum</text>
      <text x="14" y="196" fill="#C1CFE6" font-size="11">(stack of discs)</text>

      <line x1="384" y1="153" x2="545" y2="205" stroke="#93B8FF" stroke-width="1.5"/>
      <text x="515" y="222" fill="#F4F7FC" font-size="13" font-weight="600">Stroma Lamella</text>
    </svg>
  `;

  const OHMS_LAW_SVG = `
    <svg viewBox="0 0 600 220" role="img" aria-label="Simple series circuit diagram illustrating Ohm's Law V equals I times R">
      <rect x="110" y="42" width="380" height="136" rx="14" fill="none" stroke="#6E96F0" stroke-width="3.5"/>
      <!-- Battery on left -->
      <rect x="92" y="88" width="36" height="44" fill="#0D162B"/>
      <line x1="94" y1="100" x2="126" y2="100" stroke="#34D399" stroke-width="4"/>
      <line x1="102" y1="120" x2="118" y2="120" stroke="#FB7185" stroke-width="4"/>
      <text x="26" y="114" fill="#F4F7FC" font-size="13" font-weight="600">Voltage (V)</text>
      <!-- Resistor on top -->
      <rect x="242" y="28" width="116" height="28" fill="#0D162B"/>
      <polyline points="244,42 256,30 270,54 284,30 298,54 312,30 326,54 340,30 354,42" fill="none" stroke="#EAB364" stroke-width="3.5"/>
      <text x="300" y="20" fill="#FCD38D" font-size="13" text-anchor="middle" font-weight="600">Resistance (R)</text>
      <!-- Current Arrow on bottom -->
      <text x="300" y="202" fill="#93B8FF" font-size="13" text-anchor="middle" font-weight="600">Electric Current (I)  →  V = I × R</text>
    </svg>
  `;

  LL.LESSONS = [
    {
      id: 'class-9-biology-chloroplast',
      title: 'Chloroplast Structure & Photosynthesis',
      subject: 'Biology',
      level: 'Class 9',
      duration: '12 min',
      difficulty: 'Beginner',
      isFeaturedDemo: true,
      sourceLabel: 'Built-in Sample Lesson (Class 9 Biology Demo)',
      summary: 'Understand how plant cells capture sunlight inside chloroplasts and convert water and carbon dioxide into glucose and oxygen.',
      objectives: [
        'Identify the major parts of a chloroplast: double membrane, stroma, thylakoids, grana, and lamellae.',
        'Explain the overall word and chemical equation of photosynthesis.',
        'Distinguish between light-dependent reactions (in thylakoids) and light-independent reactions (in stroma).',
        'Connect chloroplast function to oxygen production and food chains.'
      ],
      introduction: 'Chloroplasts are specialised double-membrane organelles found in green plant cells and algae. They act as the solar-powered food factories of the cell, housing the green pigment chlorophyll that absorbs light energy to drive photosynthesis.',
      diagramSvg: CHLOROPLAST_SVG,
      diagramCaption: 'Figure 1: Labelled cross-section of a plant chloroplast (Built-in vector illustration for offline viewing).',
      sections: [
        {
          id: 'structure',
          heading: '1. Structure of a Chloroplast',
          body: 'Each chloroplast is enclosed by two lipid membranes—an outer membrane that is permeable to small molecules and an inner membrane that regulates transport. Inside lies a jelly-like enzyme-rich fluid called the stroma.',
          bullets: [
            'Thylakoids: Flattened, disc-shaped membrane sacs suspended in the stroma. Their membranes contain chlorophyll.',
            'Granum (plural: Grana): Vertical stacks of thylakoid discs resembling piles of coins, maximising surface area for light absorption.',
            'Stroma Lamellae: Membrane bridges connecting neighbouring grana so energy carriers move efficiently.',
            'Stroma: Contains enzymes (such as RuBisCO), chloroplast DNA, and ribosomes for synthesising sugars.'
          ]
        },
        {
          id: 'photosynthesis',
          heading: '2. Role of Chloroplasts in Photosynthesis',
          body: 'Photosynthesis converts light energy into chemical energy stored in glucose. Overall equation: 6CO₂ + 6H₂O + Light Energy → C₆H₁₂O₆ + 6O₂.',
          bullets: [
            'Light-Dependent Stage (in Thylakoid Membranes): Chlorophyll absorbs sunlight, splits water molecules (photolysis), releases oxygen gas (O₂), and generates ATP and NADPH.',
            'Light-Independent Stage / Calvin Cycle (in Stroma): Uses ATP and NADPH to fix carbon dioxide (CO₂) from the air into glucose (C₆H₁₂O₆).',
            'Why leaves look green: Chlorophyll strongly absorbs red and blue wavelengths of sunlight and reflects green light.'
          ]
        },
        {
          id: 'real-life',
          heading: '3. Everyday Connection & Recap',
          body: 'Every breath of oxygen we inhale and the base of nearly every terrestrial food chain begins inside microscopic chloroplasts. Factors like light intensity, carbon dioxide availability, and temperature directly affect how fast chloroplasts work.',
          bullets: [
            'Double membrane protects the internal photosynthetic machinery.',
            'Grana = light capture; Stroma = sugar assembly.',
            'Glucose is stored as starch in leaves or transported to roots and fruits.'
          ]
        }
      ],
      glossary: [
        { term: 'Chlorophyll', definition: 'Green pigment in thylakoid membranes that captures light energy.' },
        { term: 'Thylakoid', definition: 'Flattened membrane disc where light-dependent reactions happen.' },
        { term: 'Granum', definition: 'A stack of thylakoid discs inside a chloroplast.' },
        { term: 'Stroma', definition: 'Fluid interior of the chloroplast where the Calvin Cycle makes glucose.' },
        { term: 'Photolysis', definition: 'Splitting of water molecules using light energy, releasing oxygen.' }
      ],
      keyPoints: [
        'Chloroplasts have a double membrane, their own circular DNA, and ribosomes.',
        'Light-dependent reactions take place in the thylakoids (grana) and release O₂.',
        'The Calvin Cycle takes place in the stroma and produces glucose from CO₂.',
        'Equation: 6CO₂ + 6H₂O + Sunlight → C₆H₁₂O₆ + 6O₂.'
      ]
    },
    {
      id: 'ohms-law',
      title: "Ohm's Law & Electrical Circuits",
      subject: 'Physics',
      level: 'Class 10',
      duration: '10 min',
      difficulty: 'Beginner',
      isFeaturedDemo: false,
      sourceLabel: 'Built-in Sample Lesson (Physics Demo)',
      summary: 'Master the relationship between voltage (V), electric current (I), and resistance (R) with practical circuit calculations.',
      objectives: [
        "State Ohm's Law and identify the SI units for voltage, current, and resistance.",
        'Calculate unknown circuit values using V = I × R.',
        'Distinguish between ohmic and non-ohmic conductors.'
      ],
      introduction: "Ohm's Law is one of the foundational rules of electricity. Discovered by Georg Simon Ohm, it states that the electric current flowing through a metallic conductor is directly proportional to the potential difference across its ends, provided temperature stays constant.",
      diagramSvg: OHMS_LAW_SVG,
      diagramCaption: "Figure 1: Basic closed circuit illustrating voltage (V), resistance (R), and current (I).",
      sections: [
        {
          id: 'formula',
          heading: '1. The Formula & Units',
          body: 'The core equation is V = I × R, which can be rearranged to I = V / R or R = V / I.',
          bullets: [
            'Voltage (V): Electrical potential difference, measured in Volts (V).',
            'Current (I): Rate of flow of electric charge, measured in Amperes (A).',
            'Resistance (R): Opposition to current flow, measured in Ohms (Ω).'
          ]
        },
        {
          id: 'worked-example',
          heading: '2. Worked Example',
          body: 'Suppose a 12 V battery is connected across a 4 Ω resistor. How much current flows through the circuit?',
          bullets: [
            'Step 1: Identify known values — V = 12 V, R = 4 Ω.',
            'Step 2: Apply I = V / R → I = 12 / 4 = 3 A.',
            'Check: If resistance doubles to 8 Ω with the same 12 V battery, current halves to 1.5 A.'
          ]
        }
      ],
      glossary: [
        { term: 'Potential Difference (V)', definition: 'Work done per unit charge to move charge between two points.' },
        { term: 'Resistance (Ω)', definition: 'Property of a material that opposes the flow of electric current.' },
        { term: 'Ohmic Conductor', definition: 'A conductor whose V–I graph is a straight line through the origin at constant temperature.' }
      ],
      keyPoints: [
        'V = I × R holds when temperature and physical conditions remain constant.',
        'Higher resistance reduces current for the same voltage.',
        '1 Ohm = 1 Volt / 1 Ampere.'
      ]
    },
    {
      id: 'indus-valley-civilization',
      title: 'Indus Valley Civilization',
      subject: 'History',
      level: 'Middle / High School',
      duration: '11 min',
      difficulty: 'Standard',
      isFeaturedDemo: false,
      sourceLabel: 'Built-in Sample Lesson (History Demo)',
      summary: 'Explore the urban planning, drainage engineering, trade networks, and cultural legacy of Harappa and Mohenjo-daro.',
      objectives: [
        'Locate major Indus Valley sites such as Harappa, Mohenjo-daro, Lothal, and Dholavira.',
        'Describe key features of Indus town planning and sanitation.',
        'Explain evidence of craft specialisation and long-distance trade.'
      ],
      introduction: 'Flourishing roughly between 2600 BCE and 1900 BCE across northwestern South Asia, the Indus Valley (Harappan) Civilization was one of the world’s earliest urban societies, renowned for its grid-based cities and remarkable water management.',
      sections: [
        {
          id: 'urban-planning',
          heading: '1. Grid Cities & Drainage Systems',
          body: 'Cities such as Mohenjo-daro and Harappa were built on a disciplined grid plan with streets intersecting at right angles and standardised baked bricks.',
          bullets: [
            'Citadel & Lower Town: Many cities featured a raised citadel for public buildings (such as the Great Bath) and a larger residential lower town.',
            'Covered Drains: Individual houses connected to covered street drains with inspection holes for cleaning.',
            'Water Conservation: Sites like Dholavira built stone reservoirs to harvest rainwater in arid regions.'
          ]
        },
        {
          id: 'economy-trade',
          heading: '2. Crafts, Seals & Trade',
          body: 'Harappan artisans produced fine beadwork, bronze tools, cotton textiles, and carved steatite seals bearing animal motifs and an undeciphered script.',
          bullets: [
            'Standardised Weights: Cubical chert weights followed consistent ratios for fair trade.',
            'Maritime Links: Lothal had a brick basin widely interpreted as a dockyard, connecting trade with Mesopotamia.'
          ]
        }
      ],
      glossary: [
        { term: 'Citadel', definition: 'Elevated fortified section of a Harappan city containing major public structures.' },
        { term: 'Steatite Seal', definition: 'Carved soapstone stamp used to mark goods and identify merchants.' },
        { term: 'Great Bath', definition: 'Watertight brick tank in Mohenjo-daro likely used for ritual bathing.' }
      ],
      keyPoints: [
        'Mature Harappan phase lasted approximately 2600–1900 BCE.',
        'Known for baked-brick grid streets, covered drainage, and standardised weights.',
        'Decline is linked by historians to climate shifts, river course changes, and trade disruption.'
      ]
    },
    {
      id: 'solar-harvester-blueprint',
      title: 'Solar Harvester Project Blueprint',
      subject: 'Engineering',
      level: 'STEM Lab',
      duration: '14 min',
      difficulty: 'Intermediate',
      isFeaturedDemo: false,
      sourceLabel: 'Built-in Sample Blueprint (NIRMAN LAB Demo)',
      summary: 'Step-by-step low-cost tabletop solar energy harvester blueprint designed for student science exhibitions and rural lighting demos.',
      objectives: [
        'List affordable, easily sourced components for a mini solar charging circuit.',
        'Assemble a photovoltaic panel, blocking diode, charge controller, and rechargeable battery safely.',
        'Measure open-circuit voltage and load efficiency under varying light angles.'
      ],
      introduction: 'This practical engineering blueprint shows how students can build a portable low-cost solar harvester capable of powering an LED study lamp—ideal for demonstrating clean energy and equitable study access.',
      sections: [
        {
          id: 'bom',
          heading: '1. Bill of Materials (Low-Cost)',
          body: 'All components are widely available in local electronics markets or school STEM kits:',
          bullets: [
            '1 × 6V 2W Polycrystalline Mini Solar Panel.',
            '1 × 1N5819 Schottky Blocking Diode (prevents reverse battery discharge at night).',
            '1 × TP4056 Li-ion Charge Controller Module with protection.',
            '1 × 3.7V 18650 Rechargeable Cell + Holder, 1 × Warm-White 5V LED strip, and toggle switch.'
          ]
        },
        {
          id: 'assembly',
          heading: '2. Assembly & Testing Protocol',
          body: 'Wire the solar panel positive lead through the Schottky diode to the TP4056 IN+ terminal, and connect the battery to B+/B-. Attach the LED lamp via a switch to OUT+/OUT-.',
          bullets: [
            'Tilt Test: Measure voltage at 0°, 30°, and 45° panel tilt to find optimal angle for your latitude.',
            'Safety Check: Never short-circuit lithium cells; insulate exposed solder joints with heat-shrink tubing.'
          ]
        }
      ],
      glossary: [
        { term: 'Photovoltaic Effect', definition: 'Generation of electric current when sunlight strikes a semiconductor solar cell.' },
        { term: 'Blocking Diode', definition: 'One-way electrical valve that stops battery current from flowing back into the solar panel in darkness.' }
      ],
      keyPoints: [
        'A Schottky diode minimises voltage drop while preventing overnight battery drain.',
        'Panel tilt angle directly impacts harvested power.',
        'Always use a protected charge controller with lithium-ion cells.'
      ]
    },
    {
      id: 'viva-practice-rubrics',
      title: 'Viva Practice Rubrics & Lateral Thinking',
      subject: 'Exam Prep',
      level: 'All Levels',
      duration: '8 min',
      difficulty: 'Standard',
      isFeaturedDemo: false,
      sourceLabel: 'Built-in Sample Rubric (NIRMAN LAB Demo)',
      summary: 'Prepare for oral exams and project vivas with a clear 4-criterion scoring rubric and structured lateral-thinking strategies.',
      objectives: [
        'Understand how examiners evaluate project vivas across clarity, depth, application, and reflection.',
        'Apply lateral-thinking prompts to answer unexpected open-ended questions calmly.'
      ],
      introduction: 'A strong viva presentation is not about memorising a script—it is about explaining the problem, justifying your design choices, and reasoning aloud when asked a "what-if" question.',
      sections: [
        {
          id: 'rubric',
          heading: '1. Four-Pillar Viva Rubric',
          body: 'Evaluate your practice answers on a 1–5 scale across these four dimensions:',
          bullets: [
            'Problem Clarity (25%): Can you state who benefits and why the problem matters in under 30 seconds?',
            'Conceptual Depth (25%): Do you understand how the underlying science or code works?',
            'Resilience & Trade-offs (25%): Can you explain what happens when connectivity, power, or a key assumption fails?',
            'Communication & Honesty (25%): Do you distinguish verified facts from assumptions or demo data?'
          ]
        },
        {
          id: 'lateral',
          heading: '2. Lateral-Thinking Solution Framework',
          body: 'When asked an unfamiliar question during a viva, use the "Constraint → Analog → Prototype" method:',
          bullets: [
            'Name the constraint (e.g., zero internet, low-end phone, noisy room).',
            'Borrow an analog from everyday life (e.g., offline dictionary, pocket flashcards).',
            'Propose a minimal testable improvement rather than guessing blindly.'
          ]
        }
      ],
      glossary: [
        { term: 'Rubric', definition: 'A structured scoring guide listing criteria and performance levels.' },
        { term: 'Lateral Thinking', definition: 'Solving problems through indirect, creative approaches rather than only standard step-by-step templates.' }
      ],
      keyPoints: [
        'Lead with the real-world problem before technical jargon.',
        'Admit what is a prototype limitation—examiners reward honesty and clear fallback design.',
        'Practice a 2-minute pitch plus 3 likely "what-if" questions.'
      ]
    }
  ];

  LL.QUIZZES = {
    'class-9-biology-chloroplast': {
      title: 'Class 9 Biology: Chloroplast & Photosynthesis Quiz',
      lessonId: 'class-9-biology-chloroplast',
      questions: [
        {
          question: 'Which part of the chloroplast contains chlorophyll and carries out light-dependent reactions?',
          options: ['Stroma', 'Thylakoid membranes', 'Outer membrane', 'Cell wall'],
          correctIndex: 1,
          explanation: 'Chlorophyll is embedded in the thylakoid membranes (stacked into grana), where sunlight is absorbed to split water and make ATP and NADPH.'
        },
        {
          question: 'What is a stack of coin-like thylakoid discs called?',
          options: ['Stroma', 'Granum', 'Cristae', 'Nucleoid'],
          correctIndex: 1,
          explanation: 'A stack of thylakoids is called a granum (plural: grana), which increases surface area for capturing light.'
        },
        {
          question: 'Where does the light-independent stage (Calvin Cycle) produce glucose?',
          options: ['In the stroma', 'Outside the cell', 'Inside the outer membrane only', 'In the vacuole'],
          correctIndex: 0,
          explanation: 'The stroma is the enzyme-rich fluid surrounding the grana where CO₂ is fixed into glucose using ATP and NADPH.'
        },
        {
          question: 'Which gas is released as a by-product when water molecules are split during photosynthesis?',
          options: ['Carbon dioxide', 'Nitrogen', 'Oxygen', 'Methane'],
          correctIndex: 2,
          explanation: 'Photolysis splits water (H₂O) using light energy, releasing oxygen gas (O₂) into the atmosphere.'
        },
        {
          question: 'Why do most plant leaves appear green to our eyes?',
          options: [
            'Chlorophyll absorbs only green light',
            'Chlorophyll absorbs red and blue light and reflects green light',
            'Stroma glows green in the dark',
            'Water turns green inside stems'
          ],
          correctIndex: 1,
          explanation: 'Chlorophyll absorbs red and blue wavelengths strongly for energy and reflects green wavelengths.'
        }
      ]
    },
    'ohms-law': {
      title: "Physics: Ohm's Law Practice Quiz",
      lessonId: 'ohms-law',
      questions: [
        {
          question: "According to Ohm's Law, which formula correctly relates Voltage (V), Current (I), and Resistance (R)?",
          options: ['V = I + R', 'V = I × R', 'V = I / R', 'R = V × I'],
          correctIndex: 1,
          explanation: "Ohm's Law states V = I × R at constant temperature."
        },
        {
          question: 'A 12 V battery is connected to a 6 Ω resistor. What is the current flowing through the circuit?',
          options: ['0.5 A', '2 A', '6 A', '72 A'],
          correctIndex: 1,
          explanation: 'Using I = V / R: I = 12 V / 6 Ω = 2 A.'
        },
        {
          question: 'What is the SI unit of electrical resistance?',
          options: ['Volt', 'Ampere', 'Ohm (Ω)', 'Watt'],
          correctIndex: 2,
          explanation: 'Resistance is measured in Ohms (symbol Ω).'
        },
        {
          question: 'If voltage stays constant and resistance is doubled, what happens to the current?',
          options: ['It doubles', 'It stays the same', 'It is cut in half', 'It drops to zero'],
          correctIndex: 2,
          explanation: 'Since I = V / R, current is inversely proportional to resistance.'
        }
      ]
    },
    'indus-valley-civilization': {
      title: 'History: Indus Valley Civilization Quiz',
      lessonId: 'indus-valley-civilization',
      questions: [
        {
          question: 'Which famous watertight brick structure was discovered in Mohenjo-daro?',
          options: ['The Hanging Gardens', 'The Great Bath', 'The Colosseum', 'The Lighthouse'],
          correctIndex: 1,
          explanation: 'The Great Bath in Mohenjo-daro is one of the earliest public water tanks in ancient history.'
        },
        {
          question: 'Which Indus Valley site is known for a brick basin widely interpreted as a dockyard?',
          options: ['Lothal', 'Kalibangan', 'Rakhigarhi', 'Banawali'],
          correctIndex: 0,
          explanation: 'Lothal in present-day Gujarat featured a large brick basin linked to maritime trade.'
        },
        {
          question: 'How were streets arranged in major Harappan cities?',
          options: ['Random winding paths only', 'Grid pattern intersecting at right angles', 'Concentric circles', 'Underground tunnels'],
          correctIndex: 1,
          explanation: 'Harappan cities were carefully planned on a grid layout with covered drainage channels.'
        }
      ]
    }
  };

  LL.FLASHCARDS = {
    'class-9-biology-chloroplast': {
      title: 'Chloroplast & Photosynthesis Deck',
      lessonId: 'class-9-biology-chloroplast',
      cards: [
        { front: 'What is the primary function of a chloroplast?', back: 'To perform photosynthesis—converting sunlight, water, and CO₂ into glucose and oxygen.' },
        { front: 'What is a Granum?', back: 'A stack of flattened thylakoid discs inside a chloroplast that maximises light capture.' },
        { front: 'Where does the Calvin Cycle occur?', back: 'In the stroma (the enzyme-rich fluid inside the chloroplast).' },
        { front: 'What is Photolysis?', back: 'The splitting of water molecules (H₂O) using light energy in thylakoids, releasing O₂.' },
        { front: 'Write the balanced equation for photosynthesis.', back: '6CO₂ + 6H₂O + Sunlight → C₆H₁₂O₆ + 6O₂' },
        { front: 'What connects neighbouring grana together?', back: 'Stroma lamellae (membrane bridges).' }
      ]
    },
    'ohms-law': {
      title: "Ohm's Law Essentials",
      lessonId: 'ohms-law',
      cards: [
        { front: "State Ohm's Law formula.", back: 'V = I × R (Voltage = Current × Resistance at constant temperature).' },
        { front: 'SI unit of Electric Current?', back: 'Ampere (A).' },
        { front: 'If V = 9 V and R = 3 Ω, find I.', back: 'I = V / R = 9 / 3 = 3 A.' },
        { front: 'What does a straight-line V–I graph indicate?', back: 'An ohmic conductor with constant resistance.' }
      ]
    },
    'indus-valley-civilization': {
      title: 'Indus Valley Highlights',
      lessonId: 'indus-valley-civilization',
      cards: [
        { front: 'Approximate Mature Harappan period?', back: '2600 BCE to 1900 BCE.' },
        { front: 'What material were Harappan seals commonly carved from?', back: 'Steatite (soapstone).' },
        { front: 'What was Dholavira especially famous for?', back: 'Advanced stone reservoirs and rainwater harvesting systems.' }
      ]
    },
    'viva-practice-rubrics': {
      title: 'Viva & Lateral Thinking Prompts',
      lessonId: 'viva-practice-rubrics',
      cards: [
        { front: 'How should you open a 2-minute NIRMAN LAB pitch?', back: 'State the real-world student problem in 20 seconds before explaining technical features.' },
        { front: 'What if an examiner asks: "What happens if the internet drops?"', back: 'Explain that built-in lessons, quizzes, flashcards, and local progress run offline via service worker caching and Demo Mode.' },
        { front: 'What is the Constraint → Analog → Prototype method?', back: 'Name the constraint, compare to an everyday analog, and suggest a small testable solution.' }
      ]
    }
  };

  LL.GENERATOR_FORMATS = [
    'Simple explanation',
    'Detailed notes',
    'Key points / quick revision',
    'Flashcards',
    'Multiple-choice quiz',
    'Short-answer practice questions',
    'Real-life examples',
    'Step-by-step explanation'
  ];

  LL.LEARNING_LEVELS = ['Beginner', 'Standard', 'Advanced', 'Exam revision'];

  LL.WEEKLY_SCHEDULE = [
    { day: 'Mon', num: 1, goal: 'Read Class 9 Biology: Chloroplast Structure', lessonId: 'class-9-biology-chloroplast', done: true },
    { day: 'Tue', num: 2, goal: 'Complete Chloroplast Quiz & 6 Flashcards', lessonId: 'class-9-biology-chloroplast', done: true },
    { day: 'Wed', num: 3, goal: "Review Physics: Ohm's Law worked examples", lessonId: 'ohms-law', done: false },
    { day: 'Thu', num: 4, goal: 'Explore Indus Valley Civilization urban planning', lessonId: 'indus-valley-civilization', done: false },
    { day: 'Fri', num: 5, goal: 'Study Solar Harvester Blueprint components', lessonId: 'solar-harvester-blueprint', done: false },
    { day: 'Sat', num: 6, goal: 'Practice Viva Rubrics & Lateral Thinking', lessonId: 'viva-practice-rubrics', done: false },
    { day: 'Sun', num: 7, goal: 'Weekly revision & saved notes recap', lessonId: 'class-9-biology-chloroplast', done: false }
  ];
})(window.LearnLite);
