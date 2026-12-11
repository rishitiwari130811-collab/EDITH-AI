import { CoachingNoteKit } from '../utils/knowledgeCoreEngine';

export const INITIAL_COACHING_KITS: CoachingNoteKit[] = [
  {
    id: 'kit-trig-01',
    title: 'Trigonometry: Right Triangles, Identities & Heights-Distances',
    coachingInstitute: 'Rewa Defence Academy — Morning Maths Batch',
    lectureDate: new Date().toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    notesLanguage: 'English',
    preferredExplanationLanguage: 'Hinglish',
    classification: {
      subject: 'Mathematics',
      chapter: 'Trigonometry: Right Triangles & Unit Circle Intuition',
      subtopics: [
        'Right-Triangle Ratios & Three Master Pythagorean Identities',
        'Heights & Distances: Teacher 1 : √3 : 2 Ratio Method',
        'Rapid Formula Synthesis & Quadrant Sign Checks',
      ],
      examProfiles: ['NDA I 2027', 'Agniveer Vayu'],
      confidenceLabel: 'High Match',
      rationale:
        'Matched classroom formulas (sin²θ + cos²θ = 1, sec²θ - tan²θ = 1, angle of elevation tan 30° = 1/√3) directly to NDA Mathematics → Trigonometry.',
      confirmedByUser: true,
    },
    layerA: {
      files: [
        {
          id: 'file-trig-nb-1',
          name: 'Coaching_Notebook_Trig_Page1_2.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 348160,
          pageCount: 2,
          kind: 'pdf',
          uploadedAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
          rawText: `Class Lecture: Trigonometry Ratios & Identities (Batch: Morning 09:30)\nPage 1:\nIn right-angled triangle ABC (right angled at B):\n- sin θ = Perpendicular (P) / Hypotenuse (H)\n- cos θ = Base (B) / Hypotenuse (H)\n- tan θ = P / B = sin θ / cos θ\nBy Pythagoras Theorem: P² + B² = H²\nDivide both sides by H² => sin²θ + cos²θ = 1\nDivide by B² => 1 + tan²θ = sec²θ  =>  sec²θ - tan²θ = 1  =>  (sec θ - tan θ)(sec θ + tan θ) = 1\n\nPage 2:\nHeights & Distances Teacher Shortcut:\n- For 45° right triangle, ratio of (P : B : H) = 1 : 1 : √2\n- For 30°–60°–90° triangle, side opposite 30° is 1, side opposite 60° is √3, hypotenuse is 2.\n- Handwritten Classroom Problem 4: If a observer moves 40m towards a tower and angle of elevation changes from 30° to 60°, height h = [?] * √3 / 2`,
        },
      ],
      extractedChunks: [
        {
          id: 'chk-trig-1',
          fileId: 'file-trig-nb-1',
          fileName: 'Coaching_Notebook_Trig_Page1_2.pdf',
          pageNumber: 1,
          heading: 'Right-Triangle Ratios & Pythagorean Identities',
          text: 'In right-angled triangle ABC (∠B = 90°): sin θ = P/H, cos θ = B/H, tan θ = P/B = sin θ / cos θ. From P² + B² = H²: (1) sin²θ + cos²θ = 1, (2) sec²θ - tan²θ = 1 ⇒ (sec θ + tan θ) = 1 / (sec θ - tan θ).',
        },
        {
          id: 'chk-trig-2',
          fileId: 'file-trig-nb-1',
          fileName: 'Coaching_Notebook_Trig_Page1_2.pdf',
          pageNumber: 2,
          heading: 'Heights & Distances Standard Triangle Ratios',
          text: 'Teacher Ratio Method: For 45°-45°-90°, P:B:H = 1:1:√2. For 30°-60°-90°, side opposite 30° = 1 unit, opposite 60° = √3 units, Hypotenuse = 2 units.',
        },
      ],
      uncertainPassages: [
        {
          id: 'unc-trig-1',
          fileId: 'file-trig-nb-1',
          fileName: 'Coaching_Notebook_Trig_Page1_2.pdf',
          pageNumber: 2,
          extractedSnippet:
            'If an observer moves 40m towards a tower and angle of elevation changes from 30° to 60°, height h = [?] * √3 / 2',
          issueReason:
            'Handwritten numerator smudge on Page 2 bottom margin ([?] likely represents distance d = 40m)',
          resolved: false,
        },
      ],
      rawCombinedText: `Class Lecture: Trigonometry Ratios & Identities (Batch: Morning 09:30)\nPage 1:\nIn right-angled triangle ABC (right angled at B):\n- sin θ = Perpendicular (P) / Hypotenuse (H)\n- cos θ = Base (B) / Hypotenuse (H)\n- tan θ = P / B = sin θ / cos θ\nBy Pythagoras Theorem: P² + B² = H²\nDivide both sides by H² => sin²θ + cos²θ = 1\nDivide by B² => 1 + tan²θ = sec²θ  =>  sec²θ - tan²θ = 1  =>  (sec θ - tan θ)(sec θ + tan θ) = 1\n\nPage 2:\nHeights & Distances Teacher Shortcut:\n- For 45° right triangle, ratio of (P : B : H) = 1 : 1 : √2\n- For 30°–60°–90° triangle, side opposite 30° is 1, side opposite 60° is √3, hypotenuse is 2.\n- Handwritten Classroom Problem 4: If a observer moves 40m towards a tower and angle of elevation changes from 30° to 60°, height h = [?] * √3 / 2`,
    },
    layerB: {
      teacherTerminologyPreserved: [
        'Perpendicular (P) / Hypotenuse (H)',
        'Pythagoras Theorem',
        'Reciprocal Pair (sec θ + tan θ)',
        'Teacher Ratio Method (1 : √3 : 2)',
        'Angle of Elevation',
      ],
      sections: [
        {
          id: 'trig-sec-1',
          kind: 'objectives',
          title: '1. Learning Objectives & Classroom Scope',
          content: `• Derive the three fundamental trigonometric ratios (sin θ, cos θ, tan θ) directly from a right-angled triangle.\n• Use the reciprocal conjugate trick (sec θ - tan θ)(sec θ + tan θ) = 1 for fast NDA algebra.\n• Solve Heights & Distances problems using the teacher's 1 : √3 : 2 unit-ratio method without long equations.`,
          contentHinglish: `• Right-angled triangle se teeno main ratios (sin θ, cos θ, tan θ) ko bina ratte samajhna.\n• NDA algebra questions ke liye (sec θ - tan θ)(sec θ + tan θ) = 1 reciprocal shortcut lagana.\n• Heights & Distances ke questions ko teacher ke 1 : √3 : 2 ratio method se 20 seconds mein solve karna.`,
          contentHindi: `• समकोण त्रिभुज से तीनों मुख्य त्रिकोणमितीय अनुपातों (sin θ, cos θ, tan θ) को समझना।\n• (sec θ - tan θ)(sec θ + tan θ) = 1 सर्वसमिका का सीधा उपयोग करना।\n• ऊँचाई और दूरी के प्रश्नों को शिक्षक की 1 : √3 : 2 अनुपात विधि से हल करना।`,
          sourcePageRef: 'Page 1–2 · Lecture Overview',
          pinned: true,
          bookmarkedFormula: false,
          reviewed: true,
        },
        {
          id: 'trig-sec-2',
          kind: 'formulas',
          title: '2. Right-Triangle Ratios & Three Master Pythagorean Identities',
          introSubtitle:
            'How the three sides of a right-angled triangle generate every trigonometric ratio and the three Pythagorean identities tested in NDA Paper I.',
          content: `Trigonometric ratios measure how the sides of a right-angled triangle scale relative to a chosen acute angle θ. Once you fix angle θ, the side directly across from it is the **Perpendicular (P)**, the adjacent leg is the **Base (B)**, and the longest side opposite the 90° angle is the **Hypotenuse (H)**.\n\n• **sin θ (Sine)**: P / H — measures the vertical height as a fraction of the slanted hypotenuse.\n• **cos θ (Cosine)**: B / H — measures the horizontal ground projection as a fraction of the hypotenuse.\n• **tan θ (Tangent)**: P / B = sin θ / cos θ — measures the slope or steepness (rise over run).\n\n### Why the Three Master Identities Hold (From P² + B² = H²)\nInstead of memorizing three separate formulas, divide Pythagoras's equation P² + B² = H² by each squared side:\n1. **Divide by H²**: sin²θ + cos²θ = 1\n2. **Divide by B²**: 1 + tan²θ = sec²θ ⇒ sec²θ - tan²θ = 1 ⇒ (sec θ - tan θ)(sec θ + tan θ) = 1\n3. **Divide by P²**: cot²θ + 1 = csc²θ ⇒ csc²θ - cot²θ = 1 ⇒ (csc θ - cot θ)(csc θ + cot θ) = 1`,
          contentHinglish: `Trigonometry ka pura base ek **Right-Angled Triangle** ke sides ke অনুपात (ratio) par tika hai. Jis acute angle θ ki baat ho rahi hai, uske theek samne wali side hamesha **Perpendicular (P)** hoti hai, neeche wali side **Base (B)**, aur 90° ke samne wali sabse lambi side **Hypotenuse (H)**.\n\n• **sin θ**: P / H — Slant distance (H) ke mukable vertical height (P) ka hissa.\n• **cos θ**: B / H — Slant distance (H) ke mukable ground base (B) ka hissa.\n• **tan θ**: P / B = sin θ / cos θ — Slope ya dhalan (Vertical rise divided by Horizontal run).\n\n### Three Master Identities (P² + B² = H² se kaise banti hain)\nTeeno identities ratne ki zaroorat nahi hai—bas Pythagoras theorem **P² + B² = H²** ko alag-alag side se divide karein:\n1. **H² se divide karne par**: sin²θ + cos²θ = 1 (Sabse fundamental relation).\n2. **B² se divide karne par**: 1 + tan²θ = sec²θ ⇒ **sec²θ - tan²θ = 1**. Kyunki a² - b² = (a - b)(a + b) hota hai, isliye **(sec θ + tan θ) = 1 / (sec θ - tan θ)**.\n3. **P² se divide karne par**: 1 + cot²θ = csc²θ ⇒ **(csc θ + cot θ) = 1 / (csc θ - cot θ)**.`,
          contentHindi: `समकोण त्रिभुज में किसी न्यून कोण θ के ठीक सामने की भुजा **लंब (P)**, संलग्न भुजा **आधार (B)** और 90° के सामने की सबसे बड़ी भुजा **कर्ण (H)** कहलाती है।\n\n• **sin θ**: लंब (P) / कर्ण (H)\n• **cos θ**: आधार (B) / कर्ण (H)\n• **tan θ**: लंब (P) / आधार (B) = sin θ / cos θ\n\n### तीन मुख्य पाइथागोरस सर्वसमिकाएँ (P² + B² = H² से व्युत्पत्ति)\n1. **H² से भाग देने पर**: sin²θ + cos²θ = 1\n2. **B² से भाग देने पर**: sec²θ - tan²θ = 1 ⇒ (sec θ + tan θ) = 1 / (sec θ - tan θ)\n3. **P² से भाग देने पर**: csc²θ - cot²θ = 1 ⇒ (csc θ + cot θ) = 1 / (csc θ - cot θ)`,
          workedExample: {
            title: 'NDA Reciprocal Conjugate Shortcut (15-Second Method)',
            problem: 'If sec θ + tan θ = 4, find the value of sec θ and sin θ (where θ is acute).',
            steps: [
              'Use the conjugate identity sec²θ - tan²θ = 1 ⇒ (sec θ - tan θ)(sec θ + tan θ) = 1.',
              'Since sec θ + tan θ = 4, its reciprocal pair is immediately sec θ - tan θ = 1/4.',
              'Add both equations: 2 sec θ = 4 + 1/4 = 17/4 ⇒ sec θ = 17/8 (so cos θ = 8/17).',
              'By the 8–15–17 Pythagorean triplet, Perpendicular P = 15, giving sin θ = 15/17.',
            ],
            takeaway:
              'Whenever sec θ + tan θ = k is given, write sec θ = (k² + 1) / (2k) and tan θ = (k² - 1) / (2k) directly.',
          },
          comparisonTable: {
            caption: 'Three Pythagorean Identities & Their Algebraic Conjugate Forms',
            headers: ['Identity Name', 'Standard Equation', 'Rearranged Exam Form', 'When to Apply in NDA'],
            rows: [
              [
                'Sine–Cosine Unity',
                'sin²θ + cos²θ = 1',
                'sin²θ = (1 - cos θ)(1 + cos θ)',
                'Converting between sin θ and cos θ or simplifying fourth-power sums',
              ],
              [
                'Secant–Tangent Pair',
                'sec²θ - tan²θ = 1',
                'sec θ - tan θ = 1 / (sec θ + tan θ)',
                'When sec θ + tan θ = k is given in algebraic elimination problems',
              ],
              [
                'Cosecant–Cotangent Pair',
                'csc²θ - cot²θ = 1',
                'csc θ - cot θ = 1 / (csc θ + cot θ)',
                'When csc θ + cot θ = k is given',
              ],
            ],
          },
          commonMistake: {
            mistake:
              'Writing tan²θ - sec²θ = 1 instead of sec²θ - tan²θ = 1, which flips the sign of the entire answer.',
            correction:
              'Remember that Hypotenuse H is always larger than Base B, so sec θ = H/B is always greater than tan θ = P/B; hence sec²θ comes first: sec²θ - tan²θ = 1.',
          },
          conciseRevisionSummary: [
            'Perpendicular (P) is always the side opposite the chosen angle θ; swap θ and P–B swap too.',
            'If sec θ + tan θ = k, then sec θ = (k² + 1)/(2k) and tan θ = (k² - 1)/(2k).',
            'Pythagorean triplets most tested in NDA: (3, 4, 5), (5, 12, 13), (8, 15, 17), and (7, 24, 25).',
          ],
          sourcePageRef: 'Page 1 · Verbatim Formulas',
          pinned: true,
          bookmarkedFormula: true,
          reviewed: true,
        },
        {
          id: 'trig-sec-3',
          kind: 'examples',
          title: '3. Heights & Distances: Teacher 1 : √3 : 2 Ratio Method',
          introSubtitle:
            'How to solve 30°–60°–90° and 45°–45°–90° tower and shadow problems by scaling unit triangles instead of solving simultaneous equations.',
          content: `Most Heights & Distances questions in NDA use only two special right triangles. Instead of writing tan 30° and tan 60° equations every time, memorize the fixed side ratios from Page 2 of your coaching notebook:\n\n• **45°–45°–90° Isosceles Right Triangle**: Side opposite 45° : Side opposite 45° : Hypotenuse = **1 : 1 : √2** (Tower height equals shadow length).\n• **30°–60°–90° Standard NDA Triangle**: Side opposite 30° : Side opposite 60° : Hypotenuse = **1 : √3 : 2** (The side opposite the larger 60° angle is √3 ≈ 1.732 times the side opposite 30°).\n• **Two-Point Approach Formula (30° to 60° Shift)**: When an observer walks distance d towards a tower and the angle of elevation rises from α to β, height h = d / (cot α - cot β). For 30° → 60°, this simplifies directly to **h = (d√3) / 2**.`,
          contentHinglish: `Heights & Distances ke 90% NDA questions sirf do special right triangles par based hote hain. Long equations likhne ke bajaye teacher ka **Unit Ratio Method** lagayein:\n\n• **45°–45°–90° Triangle**: Perpendicular : Base : Hypotenuse = **1 : 1 : √2**. Yani jab elevation angle 45° ho, toh Tower ki height aur Ground distance bilkul barabar hote hain.\n• **30°–60°–90° Triangle**: 30° ke samne wali side = **1 unit**, 60° ke samne wali side = **√3 units**, aur Hypotenuse = **2 units**.\n• **Two-Point Walk Shortcut (30° se 60°)**: Jab koi observer tower ki taraf **d** distance chalta hai aur elevation angle 30° se badhkar 60° ho jata hai, toh tower ki height seedhe **h = (d√3) / 2** hoti hai.`,
          contentHindi: `ऊँचाई और दूरी के प्रश्नों को हल करने के लिए दो मानक समकोण त्रिभुजों के अनुपात याद रखें:\n\n• **45°–45°–90° त्रिभुज**: भुजाओं का अनुपात **1 : 1 : √2** होता है (लंब और आधार बराबर होते हैं)।\n• **30°–60°–90° त्रिभुज**: 30° के सामने की भुजा = **1 इकाई**, 60° के सामने की भुजा = **√3 इकाई**, तथा कर्ण = **2 इकाई**।\n• **दो-बिंदु सूत्र (30° से 60° उन्नयन कोण)**: मीनार की ओर d दूरी चलने पर कोण 30° से 60° होने पर ऊँचाई **h = (d√3) / 2** होती है।`,
          workedExample: {
            title: 'Page 2 Classroom Problem 4 — Two-Point Tower Elevation',
            problem:
              'An observer walks 40 m straight towards a vertical flagstaff and observes the angle of elevation of its top change from 30° to 60°. Find the height of the flagstaff.',
            steps: [
              'Identify the given walk distance d = 40 m and the angle shift α = 30° to β = 60°.',
              'Apply the general two-angle relation: h = d / (cot 30° - cot 60°).',
              'Substitute cot 30° = √3 and cot 60° = 1/√3: cot 30° - cot 60° = √3 - 1/√3 = 2/√3.',
              'Therefore h = 40 / (2/√3) = (40√3) / 2 = 20√3 m (≈ 34.64 m).',
            ],
            takeaway:
              'In any 30° → 60° walk problem, the horizontal distance between the two observation points is always 2 units while the closer distance to the tower base is 1 unit (half of d = 20 m).',
          },
          conciseRevisionSummary: [
            'At 45° elevation, height h always equals horizontal base distance B.',
            'In a 30°→60° walk of distance d, closer base distance is d/2 and height is (d√3)/2.',
          ],
          sourcePageRef: 'Page 2 · Classroom Examples',
          pinned: false,
          bookmarkedFormula: true,
          reviewed: false,
        },
        {
          id: 'trig-sec-4',
          kind: 'quick_summary',
          title: '4. Rapid Formula Synthesis & Quadrant Sign Checks',
          introSubtitle:
            'Consolidating standard angle values (0° to 90°) and ASTC quadrant rules so you never lose marks to sign errors.',
          content: `Before finishing your Trigonometry revision, lock in the standard angle table and quadrant sign behaviour:\n\n• **Standard Tangent Progression**: tan 30° = 1/√3, tan 45° = 1, tan 60° = √3 (Notice each step multiplies by √3).\n• **Complementary Pairings (α + β = 90°)**: sin(90° - θ) = cos θ, tan(90° - θ) = cot θ, and sec(90° - θ) = csc θ.\n• **Product Elimination**: Whenever complementary angles appear in a product like tan 15° · tan 75°, replace tan 75° with cot 15° so tan 15° · cot 15° = 1.`,
          contentHinglish: `Revision poora karne se pehle standard values ka pattern lock karein:\n\n• **tan θ ka √3 Multiplier Pattern**: tan 30° = 1/√3 → (×√3) → tan 45° = 1 → (×√3) → tan 60° = √3. Sirf tan 30° yaad rakhne se teeno values 2 second mein mil jati hain!\n• **Complementary Angles (A + B = 90°)**: Jab do angles ka sum 90° ho, toh sin A = cos B aur **tan A · tan B = 1** hota hai (jaise tan 20° · tan 70° = 1).`,
          contentHindi: `त्वरित पुनरावृत्ति के मुख्य नियम:\n\n• **tan θ का मान क्रम**: tan 30° = 1/√3, tan 45° = 1, tan 60° = √3 (प्रत्येक चरण में √3 से गुणा होता है)।\n• **पूरक कोण नियम (A + B = 90°)**: यदि A + B = 90° हो, तो tan A · tan B = 1 तथा sin A = cos B होता है।`,
          conciseRevisionSummary: [
            'Multiply by √3 at each step: tan 30° (1/√3) → tan 45° (1) → tan 60° (√3).',
            'If A + B = 90°, then tan A · tan B = 1 and sin²A + sin²B = 1.',
          ],
          sourcePageRef: 'Page 1–2 Synthesis',
          pinned: false,
          bookmarkedFormula: false,
          reviewed: false,
        },
      ],
    },
    layerC: {
      gapsIdentified: [
        'Why dividing P² + B² = H² works (Commerce percentage share analogy)',
        'Derivation of the 30°→60° two-point tower formula h = (d√3)/2 omitted in Page 2 margin',
      ],
      supplementaryItems: [
        {
          id: 'trig-supp-1',
          gapType: 'missing_prerequisite',
          title: 'Commerce Intuition Bridge: Why sin²θ + cos²θ Always Equals 1',
          promptedBySection: 'Section 2 · Master Identities',
          whyRelevant:
            'For a Commerce student, trigonometric identities feel much more natural when viewed as normalized balance-sheet shares.',
          explanation:
            'Think of H² as Total Capital (100% or 1.00). P² is Fixed Assets and B² is Working Capital. Since P² + B² = H², dividing through by H² simply states that (Fixed Asset Share) + (Working Capital Share) = 100% (1).',
          explanationHinglish:
            'Sochiye H² aapka Total Capital (100% ya 1) hai. P² Fixed Assets hai aur B² Working Capital. Jab hum P² + B² = H² ko H² se divide karte hain, toh sin²θ + cos²θ = 1 bas yeh kehta hai ki dono shares milkar hamesha 100% (1) bante hain.',
          explanationHindi:
            'H² को कुल पूँजी (100% या 1) मानें। जब P² + B² = H² को H² से विभाजित किया जाता है, तो दोनों हिस्सों का योग सदैव 1 होता है।',
          exampleOrAnalogy:
            'Think of H² as Total Capital (100%): if sin²θ accounts for 36% (0.36) of the squared hypotenuse, cos²θ must account for the remaining 64% (0.64), so cos θ = 0.8.',
          trustBadge: 'Commerce Intuition Bridge',
        },
        {
          id: 'trig-supp-2',
          gapType: 'omitted_step',
          title: 'Missing Derivation for Page 2 Problem 4: h = d / (cot 30° - cot 60°)',
          promptedBySection: 'Page 2 · Handwritten Problem 4',
          whyRelevant:
            'The coaching notebook wrote the final shortcut h = d√3 / 2 without showing the general formula for any two angles α and β.',
          explanation:
            'For any two angles of elevation α < β separated by horizontal walk distance d: d = h(cot α - cot β) ⇒ h = d / (cot α - cot β). When α = 30° and β = 60°, cot 30° - cot 60° = √3 - 1/√3 = 2/√3, which gives h = (d√3) / 2.',
          explanationHinglish:
            'Agar exam mein 30° aur 60° ke alawa 30° aur 45° aa jaye, toh general formula yaad rakhein: h = d / (cot α - cot β). 30° aur 60° rakhne par cot 30° - cot 60° = √3 - 1/√3 = 2/√3 banta hai, jisse h = (d√3) / 2 aata hai.',
          explanationHindi:
            'किन्हीं दो उन्नयन कोणों α और β के लिए सामान्य सूत्र h = d / (cot α - cot β) है।',
          trustBadge: 'AI Supplementary Explanation',
        },
      ],
    },
    youtubeLessons: [
      {
        id: 'yt-trig-1',
        title: 'NDA Mathematics — Trigonometry Identities & Ratios from Zero (Hinglish)',
        channelHint: 'Defence Wallah / Arpit Choudhary NDA Maths',
        topicMatched: 'Right-Triangle Ratios & Pythagorean Identities',
        whyRecommended:
          'Covers the exact (sec θ + tan θ)(sec θ - tan θ) = 1 conjugate method from Page 1 of your notes.',
        language: 'Hinglish',
        searchQuery: 'NDA Mathematics Trigonometry identities sec tan shortcut Hinglish lecture',
        watchUrl:
          'https://www.youtube.com/results?search_query=NDA+Mathematics+Trigonometry+identities+sec+tan+shortcut+Hinglish+lecture',
        durationHint: '42 min concept lecture',
      },
      {
        id: 'yt-trig-2',
        title: 'Heights & Distances 1 : √3 : 2 Ratio Method — NDA & Agniveer Vayu PYQs',
        channelHint: 'UPSC NDA Maths Problem Lab',
        topicMatched: 'Angle of Elevation & Depression (1:√3:2)',
        whyRecommended:
          'Demonstrates the Page 2 30°–60°–90° unit ratio trick on 15 past NDA questions.',
        language: 'Hinglish',
        searchQuery: 'Heights and Distances NDA Maths ratio method 30 60 90 PYQ',
        watchUrl:
          'https://www.youtube.com/results?search_query=Heights+and+Distances+NDA+Maths+ratio+method+30+60+90+PYQ',
        durationHint: '30 min problem drill',
      },
    ],
    practiceQuestions: [
      {
        id: 'kit-trig-q1',
        subject: 'Mathematics',
        topic: 'Trigonometry: Right Triangles & Unit Circle Intuition',
        sourceBadge: 'User-Imported',
        text: 'If sec θ + tan θ = 4, what is the value of sec θ - tan θ according to the Page 1 identity?',
        options: ['1/4', '4', '15/4', '-1/4'],
        correctIndex: 0,
        explanation:
          'Since sec²θ - tan²θ = 1, (sec θ - tan θ)(sec θ + tan θ) = 1. Substituting sec θ + tan θ = 4 gives sec θ - tan θ = 1/4.',
        commerceAnalogy: 'Reciprocal exchange rate: if 1 USD = 4 units, then 1 unit = 1/4 USD.',
        difficulty: 'Foundation',
      },
      {
        id: 'kit-trig-q2',
        subject: 'Mathematics',
        topic: 'Trigonometry: Right Triangles & Unit Circle Intuition',
        sourceBadge: 'Verified PYQ',
        text: 'Walking 40m towards a vertical tower changes the angle of elevation of its top from 30° to 60°. What is the height of the tower?',
        options: ['20√3 m', '40√3 m', '20 m', '40/√3 m'],
        correctIndex: 0,
        explanation:
          'Using h = d / (cot 30° - cot 60°) = 40 / (√3 - 1/√3) = 40 / (2/√3) = 20√3 m.',
        commerceAnalogy: 'Two-point valuation slope difference.',
        difficulty: 'Moderate',
      },
    ],
    quizAttempts: {
      attemptedCount: 2,
      correctCount: 2,
      lastAttemptedAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    },
  },
  {
    id: 'kit-polity-02',
    title: 'Indian Constitution: Fundamental Rights & Writs (Articles 14–32)',
    coachingInstitute: 'Night Desk Self-Study + GAT Coaching Handout',
    lectureDate: new Date(Date.now() - 86400 * 1000).toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 86400 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 86400 * 1000).toISOString(),
    notesLanguage: 'English',
    preferredExplanationLanguage: 'Hinglish',
    classification: {
      subject: 'History & Polity',
      chapter: 'Constitution: Preamble, Fundamental Rights & Duties',
      subtopics: [
        'Right to Equality (Articles 14–18)',
        'Five Constitutional Writs under Article 32 & Article 226',
      ],
      examProfiles: ['NDA I 2027', 'SSC GD', 'Army Agniveer GD'],
      confidenceLabel: 'High Match',
      rationale:
        'Recognized Part III Fundamental Rights articles (Art. 14–32) and the 5 Latin Writs (Habeas Corpus, Mandamus, Prohibition, Certiorari, Quo-Warranto).',
      confirmedByUser: true,
    },
    layerA: {
      files: [
        {
          id: 'file-pol-1',
          name: 'GAT_Polity_Fundamental_Rights_Notes.txt',
          mimeType: 'text/plain',
          sizeBytes: 4120,
          pageCount: 1,
          kind: 'text',
          uploadedAt: new Date(Date.now() - 86400 * 1000).toISOString(),
          rawText: `Part III of Indian Constitution (Articles 12 to 35) — "Magna Carta of India"\n- Art 14: Equality before Law (British concept) & Equal Protection of Laws (US concept)\n- Art 15: Prohibition of discrimination on grounds only of religion, race, caste, sex or place of birth\n- Art 16: Equality of opportunity in public employment\n- Art 17: Abolition of Untouchability\n- Art 18: Abolition of Titles (except military & academic distinctions)\n- Art 21: Protection of Life and Personal Liberty (cannot be suspended even during National Emergency under Art 359 after 44th Amendment 1978, along with Art 20)\n- Art 32: Right to Constitutional Remedies ("Heart and Soul of the Constitution" — Dr. B.R. Ambedkar).\nFive Writs: 1. Habeas Corpus ("To have the body of"), 2. Mandamus ("We command"), 3. Prohibition (to stop lower court), 4. Certiorari (to quash order), 5. Quo-Warranto ("By what authority").`,
        },
      ],
      extractedChunks: [
        {
          id: 'chk-pol-1',
          fileId: 'file-pol-1',
          fileName: 'GAT_Polity_Fundamental_Rights_Notes.txt',
          pageNumber: 1,
          heading: 'Part III Fundamental Rights — Right to Equality & Writs',
          text: 'Part III (Articles 12–35) is called the Magna Carta of India. Right to Equality spans Articles 14 to 18 (Rule of Law, Non-Discrimination, Public Employment, Abolition of Untouchability, and Abolition of Titles except Military/Academic). Articles 20 and 21 cannot be suspended even during a National Emergency (44th Amendment Act, 1978).',
        },
      ],
      uncertainPassages: [],
      rawCombinedText: `Part III of Indian Constitution (Articles 12 to 35) — "Magna Carta of India"\n- Art 14: Equality before Law (British concept) & Equal Protection of Laws (US concept)\n- Art 15: Prohibition of discrimination on grounds only of religion, race, caste, sex or place of birth\n- Art 16: Equality of opportunity in public employment\n- Art 17: Abolition of Untouchability\n- Art 18: Abolition of Titles (except military & academic distinctions)\n- Art 21: Protection of Life and Personal Liberty (cannot be suspended even during National Emergency under Art 359 after 44th Amendment 1978, along with Art 20)\n- Art 32: Right to Constitutional Remedies ("Heart and Soul of the Constitution" — Dr. B.R. Ambedkar).\nFive Writs: 1. Habeas Corpus ("To have the body of"), 2. Mandamus ("We command"), 3. Prohibition (to stop lower court), 4. Certiorari (to quash order), 5. Quo-Warranto ("By what authority").`,
    },
    layerB: {
      teacherTerminologyPreserved: [
        'Magna Carta of India (Part III)',
        'Equality before Law (UK) vs Equal Protection of Laws (USA)',
        'Military & Academic Distinctions (Art. 18)',
        '44th Amendment Act 1978 (Art. 20 & 21)',
        'Five Constitutional Writs (Art. 32 & Art. 226)',
      ],
      sections: [
        {
          id: 'pol-sec-1',
          kind: 'facts_comparison',
          title: '1. Right to Equality (Articles 14–18)',
          introSubtitle:
            'The foundational cluster of Part III (the Magna Carta of India) that abolishes arbitrary privilege, social untouchability, and hereditary titles while establishing the Rule of Law.',
          content: `Part III of the Indian Constitution (Articles 12–35) is described as the *Magna Carta of India* because it guarantees justiciable Fundamental Rights to citizens and persons. Its first pillar is the **Right to Equality (Articles 14–18)**, which ensures that law, public spaces, state employment, and civic dignity belong equally to everyone.\n\n• **Article 14 — Rule of Law & Equal Treatment**: The State shall not deny to any person *Equality before the Law* (British origin: absence of special privilege; no person is above the law) or the *Equal Protection of the Laws* (US origin: equal treatment under equal circumstances).\n• **Article 15 — Prohibition of Discrimination**: Bars the State from discriminating against any citizen on grounds *only* of religion, race, caste, sex, or place of birth, while empowering the State to make affirmative provisions for women, children, and socially or educationally backward classes.\n• **Article 16 — Equality of Opportunity in Public Employment**: Guarantees equal eligibility for offices under the State, subject to constitutional reservation for backward classes not adequately represented.\n• **Article 17 — Abolition of Untouchability**: Abolishes untouchability in every form and makes its practice a punishable offence by law.\n• **Article 18 — Abolition of Titles**: Prohibits the State from conferring hereditary or aristocratic titles (such as *Maharaja* or *Rai Bahadur*), **except Military and Academic distinctions** (such as *Param Vir Chakra*, *Field Marshal*, or *Doctorate*).`,
          contentHinglish: `Indian Constitution ke **Part III (Articles 12–35)** ko *Magna Carta of India* kaha jata hai kyunki yeh citizens ko court-enforceable Fundamental Rights deta hai. Iska sabse pehla स्तंभ (pillar) **Right to Equality (Articles 14–18)** hai, jo samaj aur kanoon mein kisi bhi tarah ke unfair privilege ko khatam karta hai.\n\n• **Article 14 — Rule of Law (Kanoon ke samne samanta)**: Ismein do concepts jude hain—*Equality before Law* (UK se liya gaya negative concept: koi bhi vyakti kanoon se upar nahi hai) aur *Equal Protection of Laws* (USA se liya gaya positive concept: ek jaisi परिस्थिति mein sabke saath ek jaisa kanoon lagoo hoga).\n• **Article 15 — Social Non-Discrimination**: State kisi bhi citizen ke saath *sirf* religion, race, caste, sex, ya place of birth ke aadhar par bhedbhav nahi karega. Exception: Women, children, aur backward classes ki upliftment ke liye special provisions banaye ja sakte hain.\n• **Article 16 — Public Employment mein Barabari**: Sarkari naukriyon (State employment) mein sabhi citizens ko barabar mauka milega, jahan unrepresented backward classes ke liye reservation valid exception hai.\n• **Article 17 — Abolition of Untouchability**: Untouchability (chhua-chhoot) ko poori tarah khatam karta hai aur isey saza-yogya apradh banata hai.\n• **Article 18 — Abolition of Titles**: State kisi ko *Raja*, *Maharaja*, ya *Rai Bahadur* jaise hereditary titles nahi dega—lekin **Military aur Academic distinctions** (jaise *Param Vir Chakra*, *Major*, *General*, ya *Dr.*) poori tarah allowed hain!`,
          contentHindi: `भारतीय संविधान के **भाग III (अनुच्छेद 12–35)** को *भारत का मैग्ना कार्टा* कहा जाता है। इसका प्रथम स्तंभ **समानता का अधिकार (अनुच्छेद 14–18)** है, जो विधि के शासन और सामाजिक समानता को स्थापित करता है।\n\n• **अनुच्छेद 14 — विधि के समक्ष समानता**: इसमें *विधि के समक्ष समता* (ब्रिटेन से प्रेरित: कोई भी व्यक्ति कानून से ऊपर नहीं है) और *विधियों का समान संरक्षण* (अमेरिका से प्रेरित: समान परिस्थितियों में समान व्यवहार) दोनों शामिल हैं।\n• **अनुच्छेद 15 — भेदभाव का प्रतिषेध**: राज्य केवल धर्म, मूलवंश, जाति, लिंग या जन्मस्थान के आधार पर भेदभाव नहीं करेगा (महिलाओं, बच्चों और पिछड़े वर्गों के लिए विशेष प्रावधान अपवाद हैं)।\n• **अनुच्छेद 16 — लोक नियोजन में अवसर की क्षमता**: सरकारी पदों पर सभी नागरिकों को समान अवसर।\n• **अनुच्छेद 17 — अस्पृश्यता का अंत**: छुआछूत का पूर्ण उन्मूलन और किसी भी रूप में इसके आचरण पर दंडनीय रोक।\n• **अनुच्छेद 18 — उपाधियों का अंत**: राज्य **सैन्य और विद्या संबंधी सम्मान** (Military & Academic distinctions) के सिवाय कोई भी वंशानुगत उपाधि प्रदान नहीं करेगा।`,
          depthVariants: {
            Hinglish: {
              quick_revision: `### 60-Second Rapid Recall: Right to Equality (Articles 14–18)\n• **Article 14**: Rule of Law — *Equality before Law* (UK) + *Equal Protection of Laws* (USA).\n• **Article 15**: No discrimination on 5 grounds (*Religion, Race, Caste, Sex, Place of Birth*).\n• **Article 16**: Equal opportunity in public sector employment.\n• **Article 17**: Complete abolition of Untouchability (absolute right).\n• **Article 18**: Abolition of hereditary titles; **Military & Academic** ranks/awards are explicitly permitted.`,
              basics_first: `### Zero-Prerequisite Foundation: Right to Equality Ki Zaroorat Kyun Padi?\n1947 se pehle British rule mein kanoon sabke liye barabar nahi tha—raja-maharajaon ko *Rai Bahadur* jaise titles milte the, samaj mein chhua-chhoot (untouchability) thi, aur aam nagrikon ko barabar adhikar nahi the.\n\nIsliye Constitution makers ne **Articles 14 se 18** banaya taaki:\n1. **Kanoon sabke liye ek ho (Art. 14)**.\n2. **Public places aur colleges mein bhedbhav na ho (Art. 15)**.\n3. **Sarkari naukri mein merit aur zarooratmand ko mauka mile (Art. 16)**.\n4. **Chhua-chhoot hamesha ke liye khatam ho (Art. 17)**.\n5. **Sirf mehnat se kamaye gaye Military aur Academic ranks rahein, khandani titles nahi (Art. 18)**.`,
              deep: `### Deep Constitutional Analysis: Articles 14–18\n**1. Why Article 14 Uses Both British and American Phrases**\n*Equality before Law* (A.V. Dicey's British Rule of Law) is a **negative concept**—it strikes down special privileges so an officer and an ordinary citizen face the same law. However, treating an underprivileged child and a billionaire identically can itself be unfair. Therefore, Article 14 adds *Equal Protection of Laws* (14th Amendment of the US Constitution), a **positive concept** that allows reasonable classification (e.g., progressive income tax slabs or affirmative action).\n\n**2. Why "Only" is the Most Important Word in Article 15(1)**\nArticle 15 prohibits discrimination on grounds *only* of religion, race, caste, sex, or place of birth. This means classification based on physical fitness standards (such as NDA medical/running standards) or educational qualifications is completely valid.\n\n**3. Judicial Interpretation of Article 18 (Balaji Raghavan Case, 1996)**\nThe Supreme Court ruled that *Bharat Ratna*, *Padma Vibhushan*, *Padma Bhushan*, and *Padma Shri* are **National Honours, not hereditary titles** under Article 18(1), provided awardees do not attach them as prefixes or suffixes to their names.`,
              exam_focus: `### High-Yield UPSC NDA & GAT Exam Focus: Articles 14–18\n• **Trap 1 (Person vs Citizen)**: **Article 14** applies to *any person* (both Indian citizens and foreigners), whereas **Articles 15 and 16** apply **only to Indian citizens**! (Verified UPSC NDA PYQ).\n• **Trap 2 (Residence in Art. 15 vs Art. 16)**: Article 15 lists 5 grounds (*religion, race, caste, sex, place of birth* — **not** residence). Parliament can prescribe *residence* for certain state employment under Article 16(3).\n• **Trap 3 (Article 18 Honours)**: Military decorations (*Param Vir Chakra*, *Ashoka Chakra*) and academic degrees (*PhD*, *MBBS*) are valid exceptions under Article 18(1).`,
            },
            English: {
              quick_revision: `### 60-Second Rapid Recall: Right to Equality (Articles 14–18)\n• **Article 14**: Rule of Law — *Equality before Law* (UK) + *Equal Protection of Laws* (USA).\n• **Article 15**: Prohibition of discrimination on 5 grounds (*Religion, Race, Caste, Sex, Place of Birth*).\n• **Article 16**: Equality of opportunity in public employment.\n• **Article 17**: Abolition of Untouchability in all forms.\n• **Article 18**: Abolition of hereditary titles; **Military & Academic** distinctions are permitted.`,
              basics_first: `### Foundation First: Why Articles 14–18 Exist\nBefore Independence, colonial law recognized hereditary titles (*Maharaja*, *Knighthood*), social untouchability excluded millions from public wells and roads, and access to state office was unequal.\n\nThe **Right to Equality (Articles 14–18)** systematically dismantles each layer of inequality:\n1. **Legal Equality (Art. 14)**: Everyone stands equal before the courts.\n2. **Social Equality (Art. 15)**: No exclusion from shops, wells, roads, or state-funded institutions.\n3. **Civic Employment Equality (Art. 16)**: Open competition for public posts with targeted representation.\n4. **Human Dignity (Art. 17)**: Untouchability outlawed as a crime.\n5. **Merit Over Aristocracy (Art. 18)**: Only earned military and academic distinctions are recognized.`,
              deep: `### Deep Constitutional Analysis: Articles 14–18\n• **Doctrine of Reasonable Classification (Art. 14)**: While Article 14 forbids *class legislation*, it permits *reasonable classification* founded on an **intelligible differentia** that bears a rational nexus to the object sought to be achieved.\n• **Citizen-Exclusive vs Universal Scope**: Article 14 protects *all persons* (citizens, foreigners, and legal corporations), whereas Articles 15 and 16 are restricted exclusively to **citizens of India**.\n• **Supreme Court on National Awards (Art. 18)**: In *Balaji Raghavan v. Union of India (1996)*, the Supreme Court upheld the validity of the *Bharat Ratna* and *Padma* awards as constitutional recognitions of merit under Article 18, provided they are never used as prefixes or suffixes to the recipient's name.`,
              exam_focus: `### High-Yield UPSC NDA & GAT Exam Focus: Articles 14–18\n• **Trap 1 (Citizens Only)**: Articles **15, 16, 19, 29, and 30** are available **only to Indian citizens**; Article 14 is available to both citizens and foreigners.\n• **Trap 2 (Grounds in Article 15)**: There are strictly **five** prohibited grounds in Article 15(1): religion, race, caste, sex, or place of birth (*residence* is not one of the five).\n• **Trap 3 (Article 18 Exceptions)**: Military ranks (*Lieutenant*, *Brigadier*, *Param Vir Chakra*) and academic honours are explicitly exempted under Article 18(1).`,
            },
          },
          workedExample: {
            title: 'Constitutional Case Application — Military Ranks & National Awards under Article 18',
            problem:
              'In an NDA GAT statement question: "Statement I: Conferring the Param Vir Chakra on an Army Officer or the Bharat Ratna on a scientist violates Article 18. Statement II: Using Bharat Ratna as a title prefix before one’s name on official letterheads is prohibited." Which statement is correct?',
            steps: [
              'Check Article 18(1): The State is prohibited from conferring any title "not being a military or academic distinction." Therefore, the Param Vir Chakra (a military distinction) is explicitly protected.',
              'Recall Balaji Raghavan v. Union of India (1996): The Supreme Court held that Bharat Ratna and Padma awards are decorations of merit, not aristocratic "titles" under Article 18(1). Hence Statement I is false.',
              'However, the Court ruled that national awards must not be used as prefixes or suffixes to the awardee’s name. Hence Statement II is true.',
            ],
            takeaway:
              'Military ranks, gallantry medals, academic degrees, and Padma/Bharat Ratna honours (without name prefixes) are 100% constitutional under Article 18.',
          },
          comparisonTable: {
            caption: 'Article 14 Dual Pillars: Equality Before Law vs Equal Protection of Laws',
            headers: ['Feature', 'Equality Before Law', 'Equal Protection of Laws'],
            rows: [
              ['Constitutional Origin', 'British Common Law (A.V. Dicey)', 'US Constitution (14th Amendment)'],
              ['Conceptual Nature', 'Negative concept (denies special privilege)', 'Positive concept (affirms equal treatment)'],
              [
                'Core Meaning',
                'No individual—whatever their rank—is above the ordinary law of the land.',
                'Like should be treated alike; equals must be taxed or governed equally under similar circumstances.',
              ],
              [
                'Exam Application',
                'Strikes down arbitrary state immunity or aristocratic exemptions.',
                'Justifies progressive taxation and protective affirmative action for vulnerable groups.',
              ],
            ],
          },
          commonMistake: {
            mistake:
              'Assuming that all Fundamental Rights in Articles 14–18 apply to foreigners, or mixing Emergency suspension rules (Articles 20 & 21) inside Right to Equality questions.',
            correction:
              'Only Article 14 (and Articles 20–28) protects both citizens and foreigners; Articles 15 and 16 protect ONLY Indian citizens. Emergency non-suspendability belongs to Articles 20 & 21 (Right to Freedom), not Articles 14–18.',
          },
          relatedProvisions: [
            'Articles 20 & 21 (Right to Freedom cluster): Under the 44th Constitutional Amendment Act (1978), Articles 20 and 21 cannot be suspended even during a National Emergency under Article 359 (kept separate from Articles 14–18).',
            'Articles 15, 16, 19, 29 & 30: The five Fundamental Rights available exclusively to citizens of India.',
          ],
          conciseRevisionSummary: [
            'Sequence 14 to 18: Law (14) → Social Access (15) → Public Jobs (16) → Untouchability Ban (17) → Titles Ban (18).',
            'Article 14 applies to all persons; Articles 15 & 16 apply exclusively to Indian citizens.',
            'Article 18 allows Military & Academic distinctions; national honours cannot be used as name prefixes.',
          ],
          interactiveCheck: {
            question:
              'Which Article of the Indian Constitution abolishes hereditary titles while explicitly allowing Defence Officers to hold military ranks and gallantry distinctions?',
            options: ['Article 18', 'Article 14', 'Article 17', 'Article 21'],
            correctIndex: 0,
            explanation:
              'Article 18(1) states: "No title, not being a military or academic distinction, shall be conferred by the State."',
          },
          sourcePageRef: 'Page 1 · Articles 14–18',
          pinned: true,
          bookmarkedFormula: false,
          reviewed: true,
        },
        {
          id: 'pol-sec-2',
          kind: 'terminology',
          title: '2. Five Constitutional Writs (Article 32 SC & Article 226 HC)',
          introSubtitle:
            'How the Supreme Court (Article 32) and High Courts (Article 226) enforce Fundamental Rights through five judicial remedies.',
          content: `A right without a remedy is a paper promise. That is why **Dr. B.R. Ambedkar** called **Article 32** (Right to Constitutional Remedies) the *"very heart and soul of the Constitution."* Whenever a citizen's Fundamental Rights are violated, the Supreme Court (under Article 32) and High Courts (under Article 226) can issue five prerogative writs:\n\n1. **Habeas Corpus** (*"To have the body of"*): Directs a state authority or private person who has detained someone to produce the detainee before the court and justify the legality of the detention.\n2. **Mandamus** (*"We command"*): Issued by a court to a public official, public body, or lower tribunal commanding them to perform a mandatory statutory duty that they have refused or failed to perform.\n3. **Prohibition** (*"To forbid"*): Issued by a higher court to a lower court or quasi-judicial tribunal to **prevent** it from exceeding its jurisdiction while proceedings are still pending (*Prevention*).\n4. **Certiorari** (*"To be certified"*): Issued by a higher court to a lower court or tribunal to **quash** an order already passed without jurisdiction or in violation of natural justice (*Cure*).\n5. **Quo-Warranto** (*"By what authority or warrant"*): Inquiries into the legality of a person's claim to a substantive public office, preventing illegal usurpation.`,
          contentHinglish: `Agar Fundamental Rights violate hon aur court जाने ka rasta na ho, toh rights sirf kagaz par reh jayenge. Isliye **Dr. B.R. Ambedkar** ne **Article 32** (Right to Constitutional Remedies) ko *"Heart and Soul of the Constitution"* kaha tha. Supreme Court (**Article 32**) aur High Courts (**Article 226**) paanch tarah ke Writs jari karte hain:\n\n1. **Habeas Corpus** (*"To have the body of"*): Illegal detention (गैर-कानूनी हिरासत) ke khilaf jari hota hai. Khas baat: Yeh **Public authority aur Private individual dono** ke khilaf jari ho sakta hai.\n2. **Mandamus** (*"We command"*): Jab koi sarkari officer ya public body apni mandatory legal duty perform karne se mana kare, tab court unhe duty nibhaane ka order deta hai (Private person ya President/Governor par लागू nahi hota).\n3. **Prohibition** (*"To forbid" — Rokna*): Higher court kisi lower court ko apni jurisdiction (adhikar-kshetra) se bahar jaane se **faisla aane se pehle** rokta hai (*Prevention is better than cure*).\n4. **Certiorari** (*"To be certified" — Radd karna*): Jab lower court jurisdiction ke bahar jaakar galat order pass kar chuka ho, toh higher court us order ko **quash (radd)** karta hai (*Cure*).\n5. **Quo-Warranto** (*"By what authority"*): Kisi public office par baithe vyakti se puchta hai ki woh kis legal qualification/authority se us post par baitha hai.`,
          contentHindi: `डॉ. बी.आर. अम्बेडकर ने **अनुच्छेद 32** (संवैधानिक उपचारों का अधिकार) को *"संविधान की आत्मा और हृदय"* कहा है। मूल अधिकारों के प्रवर्तन के लिए सर्वोच्च न्यायालय (**अनुच्छेद 32**) और उच्च न्यायालय (**अनुच्छेद 226**) पाँच प्रकार की रिट जारी करते हैं:\n\n1. **बंदी प्रत्यक्षीकरण (Habeas Corpus)**: अवैध हिरासत के विरुद्ध (सार्वजनिक और निजी दोनों व्यक्तियों के विरुद्ध जारी हो सकती है)।\n2. **परमादेश (Mandamus — "हम आदेश देते हैं")**: किसी सार्वजनिक अधिकारी को उसके वैधानिक कर्तव्य के पालन का आदेश।\n3. **प्रतिषेध (Prohibition)**: उच्च न्यायालय द्वारा निचली अदालत को अपने अधिकार क्षेत्र से बाहर जाने से **रोकने** के लिए (निर्णय से पूर्व)।\n4. **उत्प्रेषण (Certiorari)**: निचली अदालत द्वारा अधिकार क्षेत्र से बाहर पारित आदेश को **निरस्त (Quash)** करने के लिए।\n5. **अधिकार-पृच्छा (Quo-Warranto — "किस अधिकार से")**: किसी सार्वजनिक पद पर अवैध कब्जे की वैधता की जाँच।`,
          comparisonTable: {
            caption: 'Supreme Court (Article 32) vs High Court (Article 226) Writ Jurisdiction',
            headers: ['Dimension', 'Supreme Court (Article 32)', 'High Court (Article 226)'],
            rows: [
              [
                'Constitutional Status',
                'Itself a Fundamental Right (Part III); SC cannot refuse to entertain a bona fide petition.',
                'Constitutional discretionary power (Part VI), not a Fundamental Right.',
              ],
              [
                'Subject-Matter Scope',
                'Narrower: Issued ONLY for enforcement of Fundamental Rights.',
                'Wider: Issued for Fundamental Rights AND for "any other ordinary legal right."',
              ],
              [
                'Territorial Reach',
                'Pan-India (across the entire territory of India).',
                'Within its state territorial jurisdiction (or where the cause of action arises).',
              ],
            ],
          },
          commonMistake: {
            mistake:
              'Thinking the Supreme Court has a wider subject-matter writ jurisdiction than High Courts.',
            correction:
              'High Courts (Art. 226) have a WIDER subject-matter writ jurisdiction because they can issue writs for both Fundamental Rights and ordinary legal rights, whereas the Supreme Court (Art. 32) can issue writs ONLY for Fundamental Rights.',
          },
          conciseRevisionSummary: [
            'Habeas Corpus is the only writ available against both public authorities and private individuals.',
            'Prohibition = Prevention (before final order); Certiorari = Cure (quashes order after it is passed).',
            'High Court (Art. 226) writ scope by subject matter is wider than Supreme Court (Art. 32).',
          ],
          sourcePageRef: 'Page 1 · Five Writs',
          pinned: false,
          bookmarkedFormula: false,
          reviewed: false,
        },
      ],
    },
    layerC: {
      gapsIdentified: [
        'Difference between Supreme Court Writ Jurisdiction (Art. 32) and High Court Writ Jurisdiction (Art. 226) frequently asked in UPSC NDA GAT',
      ],
      supplementaryItems: [
        {
          id: 'pol-supp-1',
          gapType: 'exam_insight',
          title: 'High-Frequency NDA Trap: Article 32 (Supreme Court) vs Article 226 (High Court)',
          promptedBySection: 'Section 2 · Five Writs',
          whyRelevant:
            'UPSC NDA frequently asks which court has wider writ jurisdiction (the answer surprises many students).',
          explanation:
            '• **Supreme Court (Article 32)** can issue writs **only** for the enforcement of Fundamental Rights, and cannot refuse to exercise it (because Art. 32 is itself a Fundamental Right).\n• **High Courts (Article 226)** can issue writs for Fundamental Rights **AND** for any other ordinary legal right — so a High Court’s writ scope by subject matter is **wider** than the Supreme Court’s!',
          explanationHinglish:
            'NDA GAT ka classic trap question: Kiska Writ Jurisdiction subject-matter mein zyada wide hai? Answer hai High Court (Art. 226)! Kyunki Supreme Court (Art. 32) sirf Fundamental Rights ke liye writ jari kar sakta hai, jabki High Court Fundamental Rights aur Ordinary Legal Rights dono ke liye writ jari kar sakta hai.',
          explanationHindi:
            'उच्च न्यायालय (अनुच्छेद 226) का रिट क्षेत्राधिकार सर्वोच्च न्यायालय (अनुच्छेद 32) से अधिक व्यापक है क्योंकि उच्च न्यायालय मूल अधिकारों के साथ-साथ अन्य कानूनी अधिकारों के लिए भी रिट जारी कर सकता है।',
          exampleOrAnalogy:
            'Audit Parallel: Think of Article 14–18 as the statutory charter of equal shareholder rights, and Article 32 as the mandatory enforcement clause that voids any board resolution violating that charter.',
          trustBadge: 'AI Supplementary Explanation',
        },
      ],
    },
    youtubeLessons: [
      {
        id: 'yt-pol-1',
        title: 'Fundamental Rights (Articles 12–35) & 5 Writs — NDA GAT & CDS Polity Lecture',
        channelHint: 'UPSC Defence Polity Lectures',
        topicMatched: 'Fundamental Rights & 5 Writs',
        whyRecommended: 'Explains Articles 14–32 and the 5 Latin Writs with memory hooks in Hinglish.',
        language: 'Hinglish',
        searchQuery: 'Fundamental Rights Articles 12 to 35 and 5 Writs NDA GAT Polity Hinglish',
        watchUrl:
          'https://www.youtube.com/results?search_query=Fundamental+Rights+Articles+12+to+35+and+5+Writs+NDA+GAT+Polity+Hinglish',
        durationHint: '38 min lecture',
      },
    ],
    practiceQuestions: [
      {
        id: 'kit-pol-q1',
        subject: 'History & Polity',
        topic: 'Constitution: Preamble, Fundamental Rights & Duties',
        sourceBadge: 'Verified PYQ',
        text: 'Which two Fundamental Rights cannot be suspended even during a National Emergency after the 44th Constitutional Amendment Act, 1978?',
        options: [
          'Articles 20 and 21',
          'Articles 14 and 19',
          'Articles 19 and 21',
          'Articles 25 and 32',
        ],
        correctIndex: 0,
        explanation:
          'The 44th Amendment Act (1978) amended Article 359 so that Articles 20 (protection in respect of conviction for offences) and 21 (protection of life and personal liberty) can never be suspended.',
        commerceAnalogy: 'Non-negotiable statutory solvency clauses that remain active even in bankruptcy.',
        difficulty: 'Officer Standard',
      },
    ],
    quizAttempts: {
      attemptedCount: 1,
      correctCount: 1,
      lastAttemptedAt: new Date(Date.now() - 86400 * 1000).toISOString(),
    },
  },
  {
    id: 'kit-bio-01',
    title: 'Biology: Cell Organelles, Cell Division (Mitosis/Meiosis) & Plant-Human Systems',
    coachingInstitute: 'Rewa Defence Academy — GAT Biology Uploaded Class Notes',
    lectureDate: new Date().toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 1800 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 900 * 1000).toISOString(),
    notesLanguage: 'English',
    preferredExplanationLanguage: 'Hinglish',
    classification: {
      subject: 'Biology',
      chapter: 'Cell Biology: Organelles, Cell Division & Plant-Human Systems',
      subtopics: [
        'Cell Structure & Organelles (Mitochondria, Plastids, Ribosomes & Lysosomes)',
        'Cell Division: Mitosis (Equational) vs Meiosis (Reductional) & DNA/RNA',
        'Plant Vascular Tissues (Xylem vs Phloem) & Essential Vitamins/Deficiency Diseases',
      ],
      examProfiles: ['NDA I 2027', 'SSC GD', 'Army Agniveer GD'],
      confidenceLabel: 'High Match',
      rationale:
        'Classified uploaded Biology coaching notes covering Cell Organelles (Mitochondria, Chloroplast, Lysosomes, 70S/80S Ribosomes), Mitosis vs Meiosis, Xylem-Phloem transport, and Vitamin Deficiency diseases.',
      confirmedByUser: true,
    },
    layerA: {
      files: [
        {
          id: 'file-bio-nb-1',
          name: 'Uploaded_Biology_Class_Notes_Cell_And_Physiology.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 412800,
          pageCount: 3,
          kind: 'pdf',
          uploadedAt: new Date(Date.now() - 1800 * 1000).toISOString(),
          rawText: `Coaching Class Notes: NDA GAT Biology — Cell Biology & Human/Plant Systems\nPage 1: Cell Theory & Organelles\n- Cell discovered by Robert Hooke (1665, cork — dead cell wall); First living cell observed by Anton van Leeuwenhoek.\n- Cell Theory: Schleiden & Schwann (1838-39); Rudolf Virchow (1855) added "Omnis cellula-e-cellula" (new cells arise from pre-existing cells).\n- Mitochondria: "Powerhouse of the Cell" — generates ATP (Adenosine Triphosphate) on inner membrane folds called Cristae.\n- Plastids (Chloroplast): "Kitchen of the Plant Cell" — contains Chlorophyll (Magnesium Mg²⁺ central atom).\n- Semi-Autonomous Organelles: ONLY Mitochondria & Plastids (Chloroplast) have their own circular DNA + 70S Ribosomes!\n- Lysosomes: "Suicidal Bags of the Cell" — contain hydrolytic digestive enzymes active at acidic pH.\n- Ribosomes: "Protein Factory" — Non-membrane bound! Prokaryotes have 70S; Eukaryotes have 80S.\n\nPage 2: Cell Division (Mitosis vs Meiosis) & Nucleic Acids\n- Mitosis (Equational Division): Occurs in Somatic (body) cells for growth & tissue repair. 1 Diploid (2n) parent cell -> 2 identical Diploid (2n) daughter cells.\n- Meiosis (Reductional Division): Occurs in Germ (reproductive) cells to form gametes. 1 Diploid (2n) cell -> 4 Haploid (n) cells. Crossing Over (genetic recombination) happens in Pachytene sub-stage of Prophase-I.\n- DNA bases: Adenine (A) = Thymine (T), Guanine (G) ≡ Cytosine (C). In RNA, Uracil (U) replaces Thymine (T).\n\nPage 3: Plant Vascular Tissues & Human Vitamin Deficiencies\n- Xylem: Transports Water & Minerals from roots to leaves (Unidirectional upward flow; Transpiration pull).\n- Phloem: Translocates Food (Sucrose) from leaves to all plant parts (Bidirectional source-to-sink flow).\n- Fat-Soluble Vitamins: K, E, D, A (stored in Liver). Water-Soluble Vitamins: Vitamin B-complex & Vitamin C.\n- Deficiencies: Vit A (Retinol) -> Night Blindness; Vit B1 (Thiamine) -> Beriberi; Vit C (Ascorbic Acid) -> Scurvy; Vit D (Calciferol) -> Rickets; Vit K -> Non-clotting of blood.`,
        },
      ],
      extractedChunks: [
        {
          id: 'chk-bio-1',
          fileId: 'file-bio-nb-1',
          fileName: 'Uploaded_Biology_Class_Notes_Cell_And_Physiology.pdf',
          pageNumber: 1,
          heading: 'Cell Theory, Semi-Autonomous Organelles & Ribosomes',
          text: 'Cell discovered by Robert Hooke (1665); living cell by Leeuwenhoek. Virchow: Omnis cellula-e-cellula. Mitochondria (Powerhouse, ATP on Cristae) & Chloroplasts (Mg²⁺ in chlorophyll) are semi-autonomous with circular DNA + 70S ribosomes. Lysosomes = Suicidal bags (hydrolytic enzymes). Ribosomes = non-membrane protein factories (70S in prokaryotes, 80S in eukaryotes).',
        },
        {
          id: 'chk-bio-2',
          fileId: 'file-bio-nb-1',
          fileName: 'Uploaded_Biology_Class_Notes_Cell_And_Physiology.pdf',
          pageNumber: 2,
          heading: 'Mitosis vs Meiosis & DNA/RNA Base Pairing',
          text: 'Mitosis (Equational, somatic cells, 2n → 2n, 2 daughter cells). Meiosis (Reductional, germ cells, 2n → n, 4 haploid gametes; Crossing Over in Pachytene of Prophase-I). DNA has A=T, G≡C; RNA has Uracil (U) instead of Thymine.',
        },
        {
          id: 'chk-bio-3',
          fileId: 'file-bio-nb-1',
          fileName: 'Uploaded_Biology_Class_Notes_Cell_And_Physiology.pdf',
          pageNumber: 3,
          heading: 'Xylem vs Phloem & Vitamin Deficiency Chart',
          text: 'Xylem conducts water & minerals upward (unidirectional). Phloem translocates sucrose food bidirectionally. Water-soluble vitamins: B, C. Fat-soluble: A, D, E, K. Vit A = Night blindness, Vit B1 = Beriberi, Vit C = Scurvy, Vit D = Rickets, Vit K = Blood clotting.',
        },
      ],
      uncertainPassages: [],
      rawCombinedText: `Coaching Class Notes: NDA GAT Biology — Cell Biology & Human/Plant Systems\nPage 1: Cell Theory & Organelles\n- Cell discovered by Robert Hooke (1665, cork — dead cell wall); First living cell observed by Anton van Leeuwenhoek.\n- Cell Theory: Schleiden & Schwann (1838-39); Rudolf Virchow (1855) added "Omnis cellula-e-cellula" (new cells arise from pre-existing cells).\n- Mitochondria: "Powerhouse of the Cell" — generates ATP (Adenosine Triphosphate) on inner membrane folds called Cristae.\n- Plastids (Chloroplast): "Kitchen of the Plant Cell" — contains Chlorophyll (Magnesium Mg²⁺ central atom).\n- Semi-Autonomous Organelles: ONLY Mitochondria & Plastids (Chloroplast) have their own circular DNA + 70S Ribosomes!\n- Lysosomes: "Suicidal Bags of the Cell" — contain hydrolytic digestive enzymes active at acidic pH.\n- Ribosomes: "Protein Factory" — Non-membrane bound! Prokaryotes have 70S; Eukaryotes have 80S.\n\nPage 2: Cell Division (Mitosis vs Meiosis) & Nucleic Acids\n- Mitosis (Equational Division): Occurs in Somatic (body) cells for growth & tissue repair. 1 Diploid (2n) parent cell -> 2 identical Diploid (2n) daughter cells.\n- Meiosis (Reductional Division): Occurs in Germ (reproductive) cells to form gametes. 1 Diploid (2n) cell -> 4 Haploid (n) cells. Crossing Over (genetic recombination) happens in Pachytene sub-stage of Prophase-I.\n- DNA bases: Adenine (A) = Thymine (T), Guanine (G) ≡ Cytosine (C). In RNA, Uracil (U) replaces Thymine (T).\n\nPage 3: Plant Vascular Tissues & Human Vitamin Deficiencies\n- Xylem: Transports Water & Minerals from roots to leaves (Unidirectional upward flow; Transpiration pull).\n- Phloem: Translocates Food (Sucrose) from leaves to all plant parts (Bidirectional source-to-sink flow).\n- Fat-Soluble Vitamins: K, E, D, A (stored in Liver). Water-Soluble Vitamins: Vitamin B-complex & Vitamin C.\n- Deficiencies: Vit A (Retinol) -> Night Blindness; Vit B1 (Thiamine) -> Beriberi; Vit C (Ascorbic Acid) -> Scurvy; Vit D (Calciferol) -> Rickets; Vit K -> Non-clotting of blood.`,
    },
    layerB: {
      teacherTerminologyPreserved: [
        'Omnis cellula-e-cellula (Virchow)',
        'Semi-Autonomous Organelles (DNA + 70S Ribosomes)',
        'Cristae & ATP (Adenosine Triphosphate)',
        'Pachytene Crossing Over (Prophase-I)',
        'Xylem (Unidirectional) vs Phloem (Bidirectional)',
      ],
      sections: [
        {
          id: 'bio-sec-1',
          kind: 'concepts',
          title: '1. Cell Structure & Organelles (Mitochondria, Plastids, Ribosomes & Lysosomes)',
          introSubtitle:
            'Understanding the cell as a self-sustaining living unit: how each organelle specializes in energy production, protein synthesis, or cellular defense.',
          content: `Every living organism is built from **Cells**—the structural and functional units of life. While **Robert Hooke (1665)** first observed dead cork cell walls, **Anton van Leeuwenhoek** discovered the first living cell, and **Rudolf Virchow (1855)** completed Cell Theory with the famous principle *Omnis cellula-e-cellula* (every new cell arises from a pre-existing cell).\n\n• **Mitochondria (Powerhouse of the Cell)**: Double-membrane organelle whose inner membrane folds into **Cristae** to maximize surface area for aerobic respiration, producing **ATP (Adenosine Triphosphate)**—the energy currency of the cell.\n• **Plastids / Chloroplasts (Kitchen of the Plant Cell)**: Double-membrane plant organelles that capture solar energy during photosynthesis using **Chlorophyll**, which contains **Magnesium (Mg²⁺)** as its central metal ion.\n• **Why Mitochondria & Chloroplasts are Semi-Autonomous**: Outside the nucleus, **only Mitochondria and Plastids** possess their own **circular DNA** and **70S Ribosomes**, allowing them to synthesize part of their own proteins independently.\n• **Lysosomes (Suicidal Bags)**: Single-membrane sacs rich in powerful **hydrolytic enzymes** (formed by the Golgi apparatus and ER) that digest worn-out organelles or foreign pathogens; if a cell is severely damaged, lysosomes burst and digest the cell itself.\n• **Ribosomes (Protein Factories)**: The **only non-membrane-bound organelle** present in both Prokaryotes (**70S**) and Eukaryotes (**80S**).`,
          contentHinglish: `Har living organism ki basic structural aur functional unit **Cell** hai. **Robert Hooke (1665)** ne cork mein dead cell wall dekhi thi, **Anton van Leeuwenhoek** ne pehla living cell dekha, aur **Rudolf Virchow (1855)** ne *Omnis cellula-e-cellula* ka rule diya—yani har naya cell pehle se maujood cell ke division se hi banta hai.\n\n• **Mitochondria (Powerhouse of the Cell)**: Double-membrane organelle jiski andar wali membrane par finger-like folds (**Cristae**) hote hain. Yahan aerobic respiration se **ATP (Adenosine Triphosphate)** banta hai.\n• **Chloroplast (Kitchen of the Plant Cell)**: Sirf plant cells mein milta hai. Iske **Chlorophyll** pigment ke center mein **Magnesium (Mg²⁺)** ion hota hai (NDA PYQ!).\n• **Semi-Autonomous Organelles (Sabse Important NDA Fact)**: Nucleus ke bahar pure cell mein **sirf Mitochondria aur Plastids (Chloroplast)** ke paas **khud ka Circular DNA aur 70S Ribosomes** hote hain!\n• **Lysosomes (Suicidal Bags of the Cell)**: Single-membrane thailiyan jinmein **hydrolytic digestive enzymes** bhare hote hain. Jab cell damage ho jata hai, toh yeh phat kar pure cell ko digest kar lete hain.\n• **Ribosomes (Protein Factory)**: Yeh **bina kisi membrane** (non-membrane bound) ke hote hain, isliye Prokaryotic (**70S**) aur Eukaryotic (**80S**) dono cells mein paye jate hain.`,
          contentHindi: `प्रत्येक जीव की संरचनात्मक और कार्यात्मक इकाई **कोशिका (Cell)** है। **रॉबर्ट हुक (1665)** ने मृत कॉर्क में कोशिका की खोज की, **ल्यूवेनहॉक** ने प्रथम जीवित कोशिका देखी, और **रुडोल्फ विरचो (1855)** ने *Omnis cellula-e-cellula* (नई कोशिका की उत्पत्ति पूर्ववर्ती कोशिका से होती है) का सिद्धांत दिया।\n\n• **माइटोकॉन्ड्रिया (कोशिका का पावरहाउस)**: दोहरी झिल्ली वाला अंगक जिसकी आंतरिक झिल्ली (**क्रिस्टी / Cristae**) पर **ATP** ऊर्जा का निर्माण होता है।\n• **हरितलवक / क्लोरोप्लास्ट (कोशिका का रसोईघर)**: पादप कोशिकाओं में प्रकाश-संश्लेषण करता है; इसके क्लोरोफिल में **मैग्नीशियम (Mg²⁺)** धातु पाई जाती है।\n• **अर्ध-स्वायत्त अंगक (Semi-Autonomous)**: केंद्रक के अलावा **केवल माइटोकॉन्ड्रिया और लवक (Plastids)** में अपना स्वयं का **DNA और 70S राइबोसोम** होता है।\n• **लाइसोसोम (आत्मघाती थैली)**: इनमें जल-अपघटनी एंजाइम (Hydrolytic enzymes) होते हैं।\n• **राइबोसोम (प्रोटीन की फैक्ट्री)**: यह **झिल्ली-रहित (Non-membrane bound)** अंगक है जो प्रोकैरियोटिक (70S) और यूकैरियोटिक (80S) दोनों में मिलता है।`,
          workedExample: {
            title: 'UPSC NDA GAT Statement Verification — Organelle Membranes & DNA',
            problem:
              'Consider the following statements: (1) Both Mitochondria and Lysosomes contain their own DNA. (2) Ribosomes are present in both bacterial cells and human liver cells because they lack a surrounding membrane. Which statement(s) is/are correct?',
            steps: [
              'Check Statement 1: Only Mitochondria and Plastids (Chloroplasts) contain extranuclear DNA. Lysosomes are single-membrane vesicles containing hydrolytic enzymes and have NO DNA. Hence Statement 1 is false.',
              'Check Statement 2: Bacterial cells (prokaryotes) lack membrane-bound organelles, but since Ribosomes are non-membrane-bound (70S in bacteria, 80S in human eukaryotes), they exist in both. Hence Statement 2 is true.',
            ],
            takeaway:
              'Memorize the 2-1-0 Membrane Rule: Double membrane = Nucleus, Mitochondria, Chloroplast; Single membrane = Lysosome, Vacuole, ER, Golgi; Zero membrane = Ribosome, Centrosome, Nucleolus.',
          },
          comparisonTable: {
            caption: 'Organelle Membrane Count, DNA Presence & Core Exam Identity',
            headers: ['Organelle', 'Membrane Layer', 'Own DNA & Ribosomes?', 'Primary Function & Exam Tag'],
            rows: [
              [
                'Mitochondria',
                'Double Membrane (Inner folds = Cristae)',
                'Yes (Circular DNA + 70S)',
                'Aerobic respiration & ATP synthesis (Powerhouse)',
              ],
              [
                'Chloroplast (Plastid)',
                'Double Membrane (Thylakoids + Stroma)',
                'Yes (Circular DNA + 70S)',
                'Photosynthesis in plants; contains Mg²⁺ in Chlorophyll',
              ],
              [
                'Lysosome',
                'Single Membrane',
                'No',
                'Intracellular digestion via acidic hydrolytic enzymes (Suicidal Bag)',
              ],
              [
                'Ribosome',
                'Zero (Non-Membrane Bound)',
                'Composed of rRNA + Protein',
                'Polypeptide/Protein synthesis (70S Prokaryote, 80S Eukaryote)',
              ],
            ],
          },
          commonMistake: {
            mistake:
              'Marking Iron (Fe²⁺) as the central metal atom in plant Chlorophyll or assuming Eukaryotes only have 80S ribosomes.',
            correction:
              'Iron (Fe²⁺) is the central metal in human Hemoglobin, whereas Magnesium (Mg²⁺) is the central metal in plant Chlorophyll! Also, Eukaryotes have 80S ribosomes in their cytoplasm AND 70S ribosomes inside their Mitochondria and Chloroplasts.',
          },
          conciseRevisionSummary: [
            '2-1-0 Membrane Rule: Double (Mitochondria, Plastids, Nucleus) · Single (Lysosome, Golgi, ER) · Zero (Ribosome).',
            'Only Mitochondria and Chloroplasts have extranuclear DNA + 70S ribosomes.',
            'Chlorophyll center = Magnesium (Mg²⁺); Hemoglobin center = Iron (Fe²⁺); Vitamin B12 center = Cobalt (Co).',
          ],
          interactiveCheck: {
            question:
              'Besides the Nucleus, which two cell organelles in a plant cell possess their own genetic material (DNA) and 70S ribosomes?',
            options: [
              'Mitochondria and Chloroplasts (Plastids)',
              'Mitochondria and Lysosomes',
              'Golgi Apparatus and Endoplasmic Reticulum',
              'Ribosomes and Vacuoles',
            ],
            correctIndex: 0,
            explanation:
              'Mitochondria and Plastids (Chloroplasts) are semi-autonomous organelles containing their own circular DNA and 70S ribosomes.',
          },
          sourcePageRef: 'Page 1 · Cell Organelles',
          pinned: true,
          bookmarkedFormula: false,
          reviewed: true,
        },
        {
          id: 'bio-sec-2',
          kind: 'facts_comparison',
          title: '2. Cell Division: Mitosis (Equational) vs Meiosis (Reductional) & DNA/RNA',
          introSubtitle:
            'How body cells duplicate identically for growth (Mitosis) while reproductive cells halve their chromosomes and shuffle genes (Meiosis).',
          content: `Living organisms grow and reproduce through two distinct modes of cell division recorded on Page 2 of your coaching notes:\n\n• **Mitosis (Equational Division)**: Takes place in **Somatic (body) cells** for tissue growth, healing, and regeneration. One diploid (**2n = 46** in humans) parent cell divides once to form **2 genetically identical diploid (2n)** daughter cells.\n• **Meiosis (Reductional Division)**: Takes place only in **Germ (reproductive) cells** to produce gametes (sperm and ovum). One diploid (**2n**) cell undergoes two sequential divisions (Meiosis-I and Meiosis-II) to yield **4 genetically distinct haploid (n = 23)** gametes.\n• **Crossing Over in Pachytene**: During **Prophase-I (Pachytene sub-stage)** of Meiosis-I, non-sister chromatids of homologous chromosomes exchange genetic segments, creating genetic variation in offspring.\n• **DNA vs RNA Base Pairing**: DNA is double-stranded with **Adenine = Thymine (2 H-bonds)** and **Guanine ≡ Cytosine (3 H-bonds)**. In RNA, **Uracil (U)** replaces Thymine.`,
          contentHinglish: `Cell division do tarah ka hota hai, aur NDA GAT mein har saal inke difference par question aata hai:\n\n• **Mitosis (Equational Division — Barabar Bantwara)**: Yeh hamare **Somatic (body) cells** mein chot bharne (wound repair) aur growth ke liye hota hai. Ismein **1 Diploid (2n = 46)** parent cell se **2 identical Diploid (2n = 46)** daughter cells bante hain.\n• **Meiosis (Reductional Division — Aadha Bantwara)**: Yeh sirf **Germ (reproductive) cells** mein gametes (sperm/egg) banane ke liye hota hai. Ismein **1 Diploid (2n)** cell se **4 Haploid (n = 23)** daughter cells bante hain.\n• **Crossing Over Kahan Hota Hai?**: Meiosis-I ke **Prophase-I ki Pachytene sub-stage** mein homologous chromosomes ke beech genes exchange hote hain (*Crossing Over*), jiski wajah se bhai-behen ek jaise nahi dikhte!\n• **DNA vs RNA**: DNA mein **A = T** (double bond) aur **G ≡ C** (triple bond) hota hai; **RNA mein Thymine (T) ki jagah Uracil (U)** hota hai.`,
          contentHindi: `कोशिका विभाजन के दो मुख्य प्रकार हैं:\n\n• **समसूत्री विभाजन (Mitosis — Equational Division)**: यह **कायिक कोशिकाओं (Somatic cells)** में शारीरिक वृद्धि और घाव भरने के लिए होता है। इसमें 1 द्विगुणित (2n) कोशिका से **2 समान द्विगुणित (2n)** पुत्री कोशिकाएँ बनती हैं।\n• **अर्धसूत्री विभाजन (Meiosis — Reductional Division)**: यह **जनन कोशिकाओं (Germ cells)** में युग्मक (Gametes) निर्माण के लिए होता है। इसमें 1 द्विगुणित (2n) कोशिका से **4 अगुणित (n)** कोशिकाएँ बनती हैं।\n• **जीन विनिमय (Crossing Over)**: अर्धसूत्री विभाजन-I की **पूर्वावस्था-I (Prophase-I) की पैकीटीन (Pachytene)** उप-अवस्था में होता है।`,
          comparisonTable: {
            caption: 'Mitosis vs Meiosis: Complete Exam Comparison Matrix',
            headers: ['Parameter', 'Mitosis (Equational Division)', 'Meiosis (Reductional Division)'],
            rows: [
              ['Where It Occurs', 'Somatic (body) cells & meristematic tissues', 'Reproductive germ cells (testes, ovaries, anthers)'],
              ['Chromosome Number', 'Remains constant: Diploid (2n) → Diploid (2n)', 'Halved: Diploid (2n) → Haploid (n)'],
              ['Daughter Cells Formed', '2 genetically identical daughter cells', '4 genetically distinct haploid gametes'],
              ['Crossing Over', 'Absent (no genetic recombination)', 'Present in Pachytene of Prophase-I'],
            ],
          },
          conciseRevisionSummary: [
            'Mitosis = Somatic cells, 2n → 2n, 2 identical cells (growth & wound healing).',
            'Meiosis = Germ cells, 2n → n, 4 haploid gametes; Crossing Over occurs in Pachytene (Prophase-I).',
            'DNA has Thymine (A=T, G≡C); RNA replaces Thymine with Uracil (A=U).',
          ],
          sourcePageRef: 'Page 2 · Mitosis vs Meiosis',
          pinned: false,
          bookmarkedFormula: false,
          reviewed: true,
        },
        {
          id: 'bio-sec-3',
          kind: 'facts_comparison',
          title: '3. Plant Vascular Tissues (Xylem vs Phloem) & Essential Vitamins/Deficiency Diseases',
          introSubtitle:
            'How plants transport water and food through complex permanent tissues, and how human vitamin deficiencies manifest clinically.',
          content: `Page 3 of your coaching notes connects two guaranteed NDA GAT scoring areas—Plant Vascular Bundles and Human Nutritional Deficiencies:\n\n• **Xylem (Water-Conducting Tissue)**: Transports **water and dissolved minerals** from roots upward to stems and leaves. Because roots only absorb water from soil, flow in Xylem is strictly **unidirectional (upward)**, driven by root pressure and transpiration pull.\n• **Phloem (Food-Translocating Tissue)**: Translocates synthesized **organic food (sucrose)** from green leaves (source) to storage organs and growing buds (sink). Because food moves both up to buds and down to roots, Phloem transport is **bidirectional**.\n• **Vitamin Solubility Rule**:\n  - **Fat-Soluble Vitamins (K, E, D, A — Trick: "KEDA")**: Stored in the liver and adipose tissue.\n  - **Water-Soluble Vitamins (B-Complex & Vitamin C)**: Must be supplied regularly in diet (except Vitamin B12, which is stored in the liver); **Vitamin C is rapidly destroyed by heat/cooking**.\n• **High-Yield Deficiency Chart**:\n  - **Vitamin A (Retinol)** → Night Blindness (*Nyctalopia*) & Xerophthalmia.\n  - **Vitamin B1 (Thiamine)** → Beriberi (nerve & heart weakness).\n  - **Vitamin C (Ascorbic Acid)** → Scurvy (spongy, bleeding gums).\n  - **Vitamin D (Calciferol)** → Rickets (children) & Osteomalacia (adults).\n  - **Vitamin K (Phylloquinone)** → Impaired blood coagulation (prolonged bleeding).`,
          contentHinglish: `Page 3 mein do sabse high-scoring NDA Biology topics hain—Plant Vascular Tissues aur Vitamins:\n\n• **Xylem vs Phloem (Desi Memory Trick)**:\n  - **Xylem ("Jaa-ylem" = Jal / Water)**: Roots se paani aur minerals ko पत्तियों tak upar le jata hai. Iska flow hamesha **Unidirectional (sirf neeche se upar)** hota hai.\n  - **Phloem ("Phal-oem" = Phal / Food)**: Leaves mein bane food (**Sucrose**) ko roots aur buds dono taraf bhejta hai—isliye iska flow **Bidirectional (dono dishaon mein)** hota hai.\n• **Fat-Soluble vs Water-Soluble ("KEDA" Trick)**:\n  - Pani mein *KEDA* nahi ghulta, fat mein ghulta hai! Yani **Vitamins K, E, D, A Fat-Soluble** hain, aur bache hue **Vitamin B aur C Water-Soluble** hain.\n• **Chemical Names & Deficiency Diseases**:\n  - **Vit A (Retinol)** → Night Blindness (Rataundhi)\n  - **Vit B1 (Thiamine)** → Beriberi\n  - **Vit C (Ascorbic Acid)** → Scurvy (Masudon se khoon aana; garm karne par nasht ho jata hai)\n  - **Vit D (Calciferol)** → Rickets (Haddiyan kamzor hona)\n  - **Vit K (Phylloquinone)** → Blood clotting (khoon ka thakka) jamne mein zaroori.`,
          contentHindi: `पादप संवहन ऊतक और मानव विटामिन की कमी से होने वाले रोग:\n\n• **जाइलम (Xylem — जल संवहन)**: जड़ों से जल और खनिज लवणों को पत्तियों तक पहुँचाता है। इसका प्रवाह सदैव **एकदिशीय (Unidirectional — नीचे से ऊपर)** होता है।\n• **फ्लोएम (Phloem — भोजन संवहन)**: पत्तियों में निर्मित भोजन (**सुक्रोज**) को पौधे के सभी भागों में पहुँचाता है। इसका प्रवाह **द्विदिशीय (Bidirectional)** होता है।\n• **विटामिन घुलनशीलता**:\n  - **वसा में घुलनशील (Fat-Soluble)**: विटामिन **A, D, E, K**।\n  - **जल में घुलनशील (Water-Soluble)**: विटामिन **B एवं C**।\n• **प्रमुख कमी से होने वाले रोग**: विटामिन A → रतौंधी, विटामिन B1 → बेरी-बेरी, विटामिन C → स्कर्वी, विटामिन D → रिकेट्स, विटामिन K → रक्त का थक्का न जमना।`,
          comparisonTable: {
            caption: 'Xylem vs Phloem & Essential Vitamin Deficiency Reference',
            headers: ['Tissue / Vitamin', 'Chemical Name / Conducted Material', 'Direction / Solubility & Exam Disease'],
            rows: [
              ['Xylem', 'Water & Inorganic Minerals', 'Unidirectional (Roots → Leaves); mostly dead cells except Xylem Parenchyma'],
              ['Phloem', 'Organic Food (Sucrose)', 'Bidirectional (Leaves ↔ Roots/Buds); mostly living cells except Phloem Fibres'],
              ['Vitamin A & D', 'Retinol (A) · Calciferol (D)', 'Fat-Soluble: Night Blindness (A) · Rickets/Osteomalacia (D)'],
              ['Vitamin B1 & C', 'Thiamine (B1) · Ascorbic Acid (C)', 'Water-Soluble: Beriberi (B1) · Scurvy & Bleeding Gums (C)'],
            ],
          },
          conciseRevisionSummary: [
            'Xylem = Water (Unidirectional upward); Phloem = Food/Sucrose (Bidirectional).',
            'Fat-soluble vitamins = K, E, D, A ("KEDA"); Water-soluble = B & C.',
            'Vitamin C (Ascorbic Acid) prevents Scurvy, aids collagen synthesis, and is destroyed by cooking heat.',
          ],
          sourcePageRef: 'Page 3 · Xylem-Phloem & Vitamins',
          pinned: false,
          bookmarkedFormula: false,
          reviewed: false,
        },
      ],
    },
    layerC: {
      gapsIdentified: [
        'Commerce enterprise analogy for cell organelles so non-science cadets retain functions effortlessly',
        'Exception in Xylem and Phloem living vs dead component cells frequently asked in UPSC NDA',
      ],
      supplementaryItems: [
        {
          id: 'bio-supp-1',
          gapType: 'missing_prerequisite',
          title: 'Commerce Corporate Analogy: The Cell as a Self-Sustaining Enterprise',
          promptedBySection: 'Section 1 · Cell Organelles',
          whyRelevant:
            'For a Commerce student, mapping biological organelles to corporate departments makes recall instant during the exam.',
          explanation:
            '• **Nucleus = Board of Directors** (holds the master blueprint DNA).\n• **Mitochondria = Power Plant / Treasury** (mints spendable currency ATP).\n• **Ribosomes = Assembly Line Workers** (manufacture protein products).\n• **Golgi Apparatus = Packaging & Logistics Hub** (labels and dispatches proteins).\n• **Lysosomes = Internal Audit & Waste Disposal** (liquidates damaged assets).',
          explanationHinglish:
            'Cell ko ek Company ki tarah samjhein: **Nucleus** = CEO Office (DNA blueprint), **Mitochondria** = Power Grid jo ATP currency chhapta hai, **Ribosomes** = Factory Workers jo protein banate hain, **Golgi Body** = Courier & Packaging department, aur **Lysosomes** = Security & Waste liquidation team!',
          explanationHindi:
            'कोशिका को एक कंपनी की तरह समझें: केंद्रक = मुख्यालय, माइटोकॉन्ड्रिया = ऊर्जा संयंत्र (ATP), राइबोसोम = उत्पादन इकाई, और लाइसोसोम = सफाई एवं सुरक्षा विभाग।',
          exampleOrAnalogy:
            'ATP is literally the liquid cash of the cell: glucose is like a fixed deposit that must first be liquidated inside Mitochondria into ATP before any cellular machine can spend it.',
          trustBadge: 'Commerce Intuition Bridge',
        },
        {
          id: 'bio-supp-2',
          gapType: 'exam_insight',
          title: 'NDA High-Yield Exception: Living vs Dead Elements in Xylem & Phloem',
          promptedBySection: 'Section 3 · Plant Vascular Tissues',
          whyRelevant:
            'UPSC NDA asks which component of Xylem is living and which component of Phloem is dead.',
          explanation:
            '• Out of the 4 elements of **Xylem** (Tracheids, Vessels, Xylem Fibres, Xylem Parenchyma), **only Xylem Parenchyma is living**; the other three are dead and lignified.\n• Out of the 4 elements of **Phloem** (Sieve Tubes, Companion Cells, Phloem Parenchyma, Phloem Fibres), **only Phloem Fibres (Bast fibres) are dead**; the other three are living.',
          explanationHinglish:
            'NDA Trap Alert: **Xylem** ke 4 parts mein se **sirf Xylem Parenchyma living hota hai** (baaki 3 dead hote hain). Ulta **Phloem** ke 4 parts mein se **sirf Phloem Fibres dead hote hain** (baaki 3 living hote hain)!',
          explanationHindi:
            'जाइलम के चार घटकों में केवल जाइलम पैरेन्काइमा जीवित होता है, जबकि फ्लोएम के चार घटकों में केवल फ्लोएम तंतु (Phloem fibres) मृत होते हैं।',
          trustBadge: 'AI Supplementary Explanation',
        },
      ],
    },
    youtubeLessons: [
      {
        id: 'yt-bio-1',
        title: 'NDA GAT Biology — Cell Organelles, Mitosis vs Meiosis & PYQs (Hinglish)',
        channelHint: 'Defence Wallah / NDA GAT Science',
        topicMatched: 'Cell Structure, Organelles & Cell Division',
        whyRecommended:
          'Covers Mitochondria, Chloroplasts, Lysosomes, and Pachytene Crossing Over with past NDA questions.',
        language: 'Hinglish',
        searchQuery: 'NDA GAT Biology Cell Organelles Mitosis Meiosis One Shot Hinglish PYQ',
        watchUrl:
          'https://www.youtube.com/results?search_query=NDA+GAT+Biology+Cell+Organelles+Mitosis+Meiosis+One+Shot+Hinglish+PYQ',
        durationHint: '45 min concept + PYQ lecture',
      },
      {
        id: 'yt-bio-2',
        title: 'Plant Tissues (Xylem vs Phloem) & Vitamins Deficiency Tricks for NDA',
        channelHint: 'UPSC NDA Science Lab',
        topicMatched: 'Xylem, Phloem & Human Vitamins',
        whyRecommended:
          'Explains Xylem-Phloem transport and the KEDA vitamin chart from Page 3 of your uploaded Bio notes.',
        language: 'Hinglish',
        searchQuery: 'Xylem Phloem Plant Tissues and Vitamins NDA Biology Hinglish',
        watchUrl:
          'https://www.youtube.com/results?search_query=Xylem+Phloem+Plant+Tissues+and+Vitamins+NDA+Biology+Hinglish',
        durationHint: '30 min lecture',
      },
    ],
    practiceQuestions: [
      {
        id: 'kit-bio-q1',
        subject: 'Biology',
        topic: 'Cell Biology: Organelles, Cell Division & Plant-Human Systems',
        sourceBadge: 'Verified PYQ',
        text: 'Which of the following pairs of cell organelles contains both its own DNA and 70S ribosomes?',
        options: [
          'Mitochondria and Plastids (Chloroplasts)',
          'Golgi Body and Endoplasmic Reticulum',
          'Lysosomes and Vacuoles',
          'Ribosomes and Centrosomes',
        ],
        correctIndex: 0,
        explanation:
          'Mitochondria and Plastids (Chloroplasts) are semi-autonomous organelles that possess their own circular DNA and 70S ribosomes.',
        commerceAnalogy: 'Independent subsidiary branches with their own local charter and payroll.',
        difficulty: 'Foundation',
      },
      {
        id: 'kit-bio-q2',
        subject: 'Biology',
        topic: 'Cell Biology: Organelles, Cell Division & Plant-Human Systems',
        sourceBadge: 'Verified PYQ',
        text: 'In plants, Xylem is responsible for the transport of ____, whereas Phloem is responsible for the translocation of ____.',
        options: [
          'Water & minerals (unidirectional); Food/sucrose (bidirectional)',
          'Food/sucrose (bidirectional); Water & minerals (unidirectional)',
          'Amino acids only; Oxygen only',
          'Water (bidirectional); Minerals (unidirectional)',
        ],
        correctIndex: 0,
        explanation:
          'Xylem conducts water and dissolved minerals upward from roots to leaves (unidirectional), while Phloem translocates sucrose bidirectionally.',
        commerceAnalogy: 'Raw material inbound pipeline vs finished goods distribution network.',
        difficulty: 'Foundation',
      },
    ],
    quizAttempts: {
      attemptedCount: 2,
      correctCount: 2,
      lastAttemptedAt: new Date(Date.now() - 900 * 1000).toISOString(),
    },
  },
  {
    id: 'kit-phy-01',
    title: 'Physics: Newtonian Mechanics, Ray Optics & Current Electricity',
    coachingInstitute: 'Rewa Defence Academy — GAT Physics Batch',
    lectureDate: new Date().toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 7200 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
    notesLanguage: 'English',
    preferredExplanationLanguage: 'Hinglish',
    classification: {
      subject: 'Physics',
      chapter: 'Newtonian Mechanics, Ray Optics & Current Electricity',
      subtopics: [
        "Newton's Three Laws of Motion, Impulse & Conservation of Linear Momentum",
        'Ray Optics: Total Internal Reflection, Mirror-Lens Formulas & Human Eye Defects',
        "Ohm's Law, Series-Parallel Resistors & Electrical Power",
      ],
      examProfiles: ['NDA I 2027', 'Agniveer Vayu', 'Army Agniveer GD'],
      confidenceLabel: 'High Match',
      rationale:
        "Matched Newton's Laws (F = dp/dt, Impulse J = Δp), Total Internal Reflection, Myopia/Hypermetropia lens corrections, and Ohm's Law (V = IR) to NDA GAT Physics.",
      confirmedByUser: true,
    },
    layerA: {
      files: [
        {
          id: 'file-phy-nb-1',
          name: 'Coaching_GAT_Physics_Mechanics_Optics_Electricity.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 389120,
          pageCount: 3,
          kind: 'pdf',
          uploadedAt: new Date(Date.now() - 7200 * 1000).toISOString(),
          rawText: `Coaching Lecture: NDA GAT Physics (Mechanics, Optics & Electricity)\nPage 1: Laws of Motion & Linear Momentum\n- 1st Law (Law of Inertia): Body continues in rest or uniform motion unless acted upon by external force. Mass is the measure of inertia.\n- 2nd Law: F = dp/dt = m·a (where Momentum p = m·v, SI unit kg·m/s). Impulse J = F · Δt = Δp (Why a cricketer pulls hands back while catching a fast ball: increases Δt to reduce impact force F).\n- 3rd Law & Conservation of Linear Momentum: Recoil of a Gun: M_gun · V_recoil + m_bullet · v_bullet = 0 => V_recoil = -(m · v) / M.\n\nPage 2: Ray Optics & Human Eye Defects\n- Mirror Formula: 1/v + 1/u = 1/f; Lens Formula: 1/v - 1/u = 1/f. Power of Lens P = 1 / f(in metres) Dioptre (D).\n- Total Internal Reflection (TIR): Light must travel from Denser to Rarer medium AND Angle of Incidence i > Critical Angle c. Applications: Sparkling of Diamond (n=2.42, c=24.4°), Optical Fibres, Mirage.\n- Human Eye (Least distance of distinct vision = 25 cm): Myopia (Short-sightedness, image forms before retina) -> Corrected by Concave Lens (-ve power). Hypermetropia (Far-sightedness, image forms behind retina) -> Corrected by Convex Lens (+ve power).\n\nPage 3: Current Electricity & Ohm's Law\n- Ohm's Law: V = I · R. Resistance R = ρ · L / A (directly proportional to length L, inversely to area A).\n- Series Combination: R_eq = R1 + R2 (current I same). Parallel Combination: 1/R_eq = 1/R1 + 1/R2 (voltage V same).\n- Electrical Power P = V·I = I²·R = V²/R. Commercial unit of energy: 1 kWh = 1 Unit = 3.6 × 10⁶ Joules.`,
        },
      ],
      extractedChunks: [
        {
          id: 'chk-phy-1',
          fileId: 'file-phy-nb-1',
          fileName: 'Coaching_GAT_Physics_Mechanics_Optics_Electricity.pdf',
          pageNumber: 1,
          heading: "Newton's Laws, Impulse & Recoil of Gun",
          text: '1st Law = Law of Inertia (mass measures inertia). 2nd Law: F = dp/dt = ma; Impulse J = F·Δt = Δp. Conservation of Momentum in gun recoil: V = -(m·v)/M.',
        },
        {
          id: 'chk-phy-2',
          fileId: 'file-phy-nb-1',
          fileName: 'Coaching_GAT_Physics_Mechanics_Optics_Electricity.pdf',
          pageNumber: 2,
          heading: 'Total Internal Reflection & Eye Defects (Myopia vs Hypermetropia)',
          text: 'Mirror: 1/v + 1/u = 1/f; Lens: 1/v - 1/u = 1/f; Power P = 1/f(m). TIR requires Denser → Rarer medium and i > ic (Diamond, Optical Fibre, Mirage). Myopia corrected by Concave lens (-D); Hypermetropia by Convex lens (+D).',
        },
        {
          id: 'chk-phy-3',
          fileId: 'file-phy-nb-1',
          fileName: 'Coaching_GAT_Physics_Mechanics_Optics_Electricity.pdf',
          pageNumber: 3,
          heading: "Ohm's Law, Stretching a Wire & Commercial Energy Unit",
          text: 'V = IR, R = ρL/A. If wire is stretched to n times length, new resistance R′ = n²R. Series: Req = R1 + R2; Parallel: 1/Req = 1/R1 + 1/R2. 1 kWh = 3.6 × 10⁶ J.',
        },
      ],
      uncertainPassages: [],
      rawCombinedText: `Coaching Lecture: NDA GAT Physics (Mechanics, Optics & Electricity)\nPage 1: Laws of Motion & Linear Momentum\n- 1st Law (Law of Inertia): Body continues in rest or uniform motion unless acted upon by external force. Mass is the measure of inertia.\n- 2nd Law: F = dp/dt = m·a (where Momentum p = m·v, SI unit kg·m/s). Impulse J = F · Δt = Δp (Why a cricketer pulls hands back while catching a fast ball: increases Δt to reduce impact force F).\n- 3rd Law & Conservation of Linear Momentum: Recoil of a Gun: M_gun · V_recoil + m_bullet · v_bullet = 0 => V_recoil = -(m · v) / M.\n\nPage 2: Ray Optics & Human Eye Defects\n- Mirror Formula: 1/v + 1/u = 1/f; Lens Formula: 1/v - 1/u = 1/f. Power of Lens P = 1 / f(in metres) Dioptre (D).\n- Total Internal Reflection (TIR): Light must travel from Denser to Rarer medium AND Angle of Incidence i > Critical Angle c. Applications: Sparkling of Diamond (n=2.42, c=24.4°), Optical Fibres, Mirage.\n- Human Eye (Least distance of distinct vision = 25 cm): Myopia (Short-sightedness, image forms before retina) -> Corrected by Concave Lens (-ve power). Hypermetropia (Far-sightedness, image forms behind retina) -> Corrected by Convex Lens (+ve power).\n\nPage 3: Current Electricity & Ohm's Law\n- Ohm's Law: V = I · R. Resistance R = ρ · L / A (directly proportional to length L, inversely to area A).\n- Series Combination: R_eq = R1 + R2 (current I same). Parallel Combination: 1/R_eq = 1/R1 + 1/R2 (voltage V same).\n- Electrical Power P = V·I = I²·R = V²/R. Commercial unit of energy: 1 kWh = 1 Unit = 3.6 × 10⁶ Joules.`,
    },
    layerB: {
      teacherTerminologyPreserved: [
        'Impulse (J = F · Δt = Δp)',
        'Gun Recoil Velocity V = -(m·v)/M',
        'Total Internal Reflection (Denser to Rarer, i > ic)',
        'Myopia (Concave, -D) vs Hypermetropia (Convex, +D)',
        '1 kWh = 3.6 × 10⁶ Joules',
      ],
      sections: [
        {
          id: 'phy-sec-1',
          kind: 'formulas',
          title: "1. Newton's Three Laws of Motion, Impulse & Conservation of Linear Momentum",
          introSubtitle:
            'How mass resists change in velocity (Inertia), how force alters momentum over time (Impulse), and why total momentum stays constant in isolated collisions and gun recoil.',
          content: `Classical mechanics rests on **Newton's Three Laws of Motion**, which govern everything from a fielder catching a cricket ball to rocket propulsion:\n\n• **First Law (Law of Inertia)**: Every body remains in its state of rest or uniform straight-line motion unless compelled by a net external force. **Mass** is the quantitative measure of inertia.\n• **Second Law (Momentum & Impulse)**: The rate of change of linear momentum **p = m·v** is directly proportional to the applied force: **F = dp/dt = m·a**.\n  - **Impulse (J = F · Δt = Δp)**: For a fixed change in momentum Δp, increasing the impact time Δt proportionally reduces the peak force F. That is why a cricketer draws their hands backward while catching a fast ball.\n• **Third Law & Conservation of Linear Momentum**: When net external force on a system is zero, total linear momentum remains constant (**p_initial = p_final**). When a rifle of mass M fires a bullet of mass m at velocity v, the rifle recoils backward with velocity **V = -(m · v) / M**.`,
          contentHinglish: `Mechanics ke saare NDA questions **Newton's Three Laws** aur **Momentum** ke aas-paas ghoomte hain:\n\n• **First Law (Law of Inertia)**: Koi bhi object apni rest ya uniform motion ki state tab tak nahi badalta jab tak us par bahari force na lage. Kisi body ka **Mass** hi uske Inertia ka measure hota hai.\n• **Second Law (F = ma aur Impulse)**: Force momentum (**p = m·v**) ke badalne ki rate hai: **F = Δp / Δt = m·a**.\n  - **Impulse (J = F · Δt = Δp)**: Cricketer catch lete waqt haath peeche kyun kheenchta hai? Kyunki momentum change (Δp) fix hai—haath peeche kheenchnay se time (**Δt**) badh jata hai, jisse haath par lagne wala chot ka Force (**F = Δp / Δt**) bahut kam ho jata hai!\n• **Conservation of Linear Momentum (Gun Recoil)**: Jab bahari force zero ho, toh total momentum constant rehta hai. Bandook (mass M) se goli (mass m, speed v) chalne par bandook peeche jhatka marti hai: **Recoil Speed V = (m · v) / M**.`,
          contentHindi: `न्यूटन के गति के नियम और रेखीय संवेग संरक्षण:\n\n• **प्रथम नियम (जड़त्व का नियम)**: बाह्य बल के अभाव में वस्तु अपनी विराम या एकसमान गति की अवस्था बनाए रखती है। **द्रव्यमान (Mass)** जड़त्व की माप है।\n• **द्वितीय नियम एवं आवेग (Impulse)**: संवेग परिवर्तन की दर लगाए गए बल के समानुपाती होती है (**F = Δp / Δt = ma**)। खिलाड़ी कैच लेते समय हाथ पीछे खींचता है ताकि समय (Δt) बढ़ जाए और हाथ पर बल (F) कम लगे।\n• **संवेग संरक्षण (बंदूक का प्रतिक्षेप वेग)**: बाह्य बल शून्य होने पर कुल संवेग संरक्षित रहता है: **V = -(m · v) / M**।`,
          workedExample: {
            title: 'NDA Physics Numerical — Rifle Recoil Velocity',
            problem:
              'A rifle of mass 4 kg fires a bullet of mass 50 g with an initial velocity of 320 m/s. Calculate the backward recoil velocity of the rifle.',
            steps: [
              'Convert bullet mass into SI units: m = 50 g = 0.05 kg; rifle mass M = 4 kg; bullet speed v = 320 m/s.',
              'Before firing, both rifle and bullet are at rest, so total initial momentum = 0.',
              'By Conservation of Linear Momentum: M·V + m·v = 0 ⇒ 4·V + (0.05 × 320) = 0.',
              '4·V + 16 = 0 ⇒ V = -16 / 4 = -4 m/s (4 m/s backward).',
            ],
            takeaway:
              'Always convert gram (g) into kilogram (kg) by dividing by 1000 before applying V = (m·v)/M.',
          },
          conciseRevisionSummary: [
            'Mass is the sole measure of translational inertia (independent of velocity).',
            'Impulse J = F · Δt = Change in Momentum (Δp); SI unit is N·s or kg·m/s.',
            'Kinetic Energy and Momentum relation: KE = p² / (2m) ⇒ if momentum doubles, KE becomes 4 times!',
          ],
          sourcePageRef: 'Page 1 · Mechanics & Momentum',
          pinned: true,
          bookmarkedFormula: true,
          reviewed: true,
        },
        {
          id: 'phy-sec-2',
          kind: 'facts_comparison',
          title: '2. Ray Optics: Total Internal Reflection, Mirror-Lens Formulas & Human Eye Defects',
          introSubtitle:
            'Mastering optical sign conventions, the two mandatory conditions for Total Internal Reflection (TIR), and lens prescriptions for Myopia and Hypermetropia.',
          content: `Ray Optics accounts for 5–7 questions in every NDA GAT paper. Focus on three core pillars from Page 2 of your notes:\n\n• **Mirror vs Lens Formula & Power**:\n  - **Spherical Mirror**: 1/v + 1/u = 1/f\n  - **Spherical Lens**: 1/v - 1/u = 1/f\n  - **Optical Power (P)**: P = 1 / f (in metres) = 100 / f (in cm), measured in **Dioptre (D)**. Convex (converging) lens has **positive (+D)** power; Concave (diverging) lens has **negative (-D)** power.\n• **Total Internal Reflection (TIR)**: Complete reflection of light back into the same medium occurs ONLY when two conditions are met simultaneously:\n  1. Light must travel from an **optically denser medium to an optically rarer medium** (e.g., glass/water to air).\n  2. The angle of incidence in the denser medium must exceed the **Critical Angle (i > ic)**.\n  - *Examples*: Brilliance of Diamond (n = 2.42, ic = 24.4°), Optical Fibre communication, and desert Mirage.\n• **Human Eye Vision Defects (Least distance of distinct vision = 25 cm)**:\n  - **Myopia (Short-sightedness)**: Nearby objects are clear, distant objects are blurry because the image forms **in front of the retina** (eyeball too long). Corrected by a **Concave (diverging) Lens (-D)**.\n  - **Hypermetropia (Far-sightedness)**: Distant objects are clear, nearby reading is blurry because the image forms **behind the retina** (eyeball too short). Corrected by a **Convex (converging) Lens (+D)**.`,
          contentHinglish: `Ray Optics se NDA GAT mein har baar 5–7 direct questions aate hain:\n\n• **Mirror vs Lens Formula**:\n  - **Mirror**: 1/v + 1/u = 1/f (plus sign)\n  - **Lens**: 1/v - 1/u = 1/f (minus sign)\n  - **Power of Lens**: P = 100 / f (cm mein), unit **Dioptre (D)**. **Convex Lens = Positive (+D)** aur **Concave Lens = Negative (-D)**.\n• **Total Internal Reflection (TIR) ki 2 Mandatory Conditions**:\n  1. Light hamesha **Denser medium se Rarer medium** mein jaani chahiye (jaise Diamond ya Water se Air mein).\n  2. Angle of Incidence **Critical Angle se bada (i > ic)** hona chahiye.\n  - *Examples*: Diamond ka chamakna, Optical Fibre cables, aur garmiyon mein sadak par Mirage dikhna.\n• **Myopia vs Hypermetropia (Kabhi Na Bhoolne Wali Trick)**:\n  - **Myopia (Near-sightedness)**: Paas ka saaf dikhta hai, door ka dhundhla—kyunki image **Retina se pehle (aage)** ban jati hai. Correction: **Concave Lens (-D)**.\n  - **Hypermetropia (Far-sightedness)**: Door ka saaf dikhta hai, paas ka dhundhla—image **Retina ke peeche** banti hai. Correction: **Convex Lens (+D)**.`,
          contentHindi: `किरण प्रकाशिकी और मानव नेत्र दोष:\n\n• **दर्पण एवं लेंस सूत्र**: दर्पण सूत्र: 1/v + 1/u = 1/f; लेंस सूत्र: 1/v - 1/u = 1/f। लेंस की क्षमता P = 1/f (मीटर में), मात्रक **डायोप्टर (D)**।\n• **पूर्ण आंतरिक परावर्तन (TIR)**: (1) प्रकाश **सघन माध्यम से विरल माध्यम** में जाए, तथा (2) आपतन कोण का मान **क्रांतिक कोण से अधिक (i > ic)** हो। उदाहरण: हीरे का चमकना, प्रकाशिक तंतु (Optical Fibre), मृगमरीचिका।\n• **दृष्टि दोष**:\n  - **निकट दृष्टि दोष (Myopia)**: प्रतिबिंब रेटिना से पहले बनता है → निवारण: **अवतल लेंस (Concave Lens, -D)**।\n  - **दूर दृष्टि दोष (Hypermetropia)**: प्रतिबिंब रेटिना के पीछे बनता है → निवारण: **उत्तल लेंस (Convex Lens, +D)**।`,
          comparisonTable: {
            caption: 'Human Eye Defects & Corrective Lenses (NDA GAT High-Yield Table)',
            headers: ['Eye Defect', 'What Is Clear vs Blurry', 'Where Image Forms', 'Corrective Lens & Power Sign'],
            rows: [
              [
                'Myopia (Short-Sightedness)',
                'Near clear · Distant blurry',
                'In front of the Retina (eyeball elongated)',
                'Concave (Diverging) Lens · Negative (-D)',
              ],
              [
                'Hypermetropia (Far-Sightedness)',
                'Distant clear · Near (<25 cm) blurry',
                'Behind the Retina (eyeball shortened)',
                'Convex (Converging) Lens · Positive (+D)',
              ],
              [
                'Presbyopia (Age-Related)',
                'Weakening of ciliary muscles with age',
                'Reduced accommodation power',
                'Bifocal Lens (Upper Concave, Lower Convex)',
              ],
              [
                'Astigmatism',
                'Uneven corneal curvature (horizontal vs vertical)',
                'Multiple focal lines on retina',
                'Cylindrical Lens',
              ],
            ],
          },
          commonMistake: {
            mistake:
              'Selecting "Rarer to Denser medium" for Total Internal Reflection or confusing Myopia with Convex lens.',
            correction:
              'TIR occurs ONLY when light attempts to pass from an optically DENSER medium to a RARER medium at i > ic. For Myopia (short word = short-sighted), use Concave lens (-D).',
          },
          conciseRevisionSummary: [
            'Least distance of distinct vision for a normal human eye = 25 cm; far point = Infinity.',
            'TIR requires: (1) Denser → Rarer medium, and (2) Angle of incidence i > Critical Angle ic.',
            'Myopia → Before Retina → Concave Lens (-D); Hypermetropia → Behind Retina → Convex Lens (+D).',
          ],
          sourcePageRef: 'Page 2 · Ray Optics & Eye',
          pinned: false,
          bookmarkedFormula: true,
          reviewed: true,
        },
        {
          id: 'phy-sec-3',
          kind: 'formulas',
          title: "3. Ohm's Law, Series-Parallel Resistors & Electrical Power",
          introSubtitle:
            'How voltage, current, wire geometry, and resistor networks govern household circuits and commercial energy consumption.',
          content: `Page 3 of your Physics notes covers current electricity and domestic circuits:\n\n• **Ohm's Law & Resistivity**: At constant temperature, potential difference is proportional to current (**V = I · R**). The resistance of a conductor is **R = ρ · L / A**, where resistivity ρ depends **only on the material and temperature** (not on length or area).\n• **Wire Stretching Rule (Volume Constant)**: If a metallic wire of resistance R is stretched to **n times** its original length, its cross-sectional area becomes A/n, so its new resistance becomes **R′ = n² · R**.\n• **Series vs Parallel Circuits**:\n  - **Series**: R_eq = R₁ + R₂ + ... (Current I is identical through each resistor; used in fuse wires).\n  - **Parallel**: 1/R_eq = 1/R₁ + 1/R₂ + ... (Voltage V is identical across each appliance; **all household appliances are connected in parallel**).\n• **Electrical Power & Commercial Unit**: Power **P = V·I = I²·R = V²/R** (in Watts). Commercial electrical energy is measured in **kilowatt-hour (kWh)**: **1 kWh = 1 Unit = 3.6 × 10⁶ Joules**.`,
          contentHinglish: `Current Electricity ke sabse zyada puche jane wale formulas:\n\n• **Ohm's Law & Wire Resistance**: **V = I · R** aur **R = ρ · (L / A)**. Dhyan rahe: **Resistivity (ρ)** sirf wire ke material aur temperature par depend karti hai, wire ko lamba ya patla karne se ρ nahi badalta!\n• **Wire Stretching Shortcut (R′ = n²R)**: Agar kisi wire ko kheench kar (stretch karke) uski length **n guna** kar di jaye, toh uska naya resistance **n² guna (R′ = n²R)** ho jata hai (jaise length double karne par resistance 4 guna!).\n• **Household Wiring**: Ghar ke saare appliances **Parallel combination** mein lagaye jate hain taaki har appliance ko barabar **220V** voltage mile aur ek switch band karne par baaki chalte rahein. **Fuse wire** hamesha live wire ke saath **Series** mein lagta hai (high resistance, low melting point).\n• **1 Unit Bijli (1 kWh)**: **1 kWh = 3.6 × 10⁶ Joules** (yeh Energy ki unit hai, Power ki nahi!).`,
          contentHindi: `ओम का नियम, प्रतिरोधों का संयोजन और विद्युत शक्ति:\n\n• **ओम का नियम एवं प्रतिरोध**: **V = I · R** तथा **R = ρ · (L / A)**। तार को खींचकर लंबाई n गुना करने पर नया प्रतिरोध **R′ = n²R** हो जाता है।\n• **घरेलू परिपथ**: घरों के सभी उपकरण **समांतर क्रम (Parallel)** में जोड़े जाते हैं ताकि सभी को समान वोल्टेज (220V) मिले।\n• **व्यावसायिक ऊर्जा मात्रक**: **1 kWh (1 यूनिट) = 3.6 × 10⁶ जूल**।`,
          workedExample: {
            title: 'NDA Wire-Stretching & Lens Power Numerical',
            problem:
              'A copper wire of resistance 5 Ω is uniformly stretched until its length becomes triple (3 times) its original length. What is its new resistance?',
            steps: [
              'When a wire is stretched without adding mass, its volume V = A · L remains constant.',
              'Increasing length to L′ = 3L decreases cross-sectional area to A′ = A/3.',
              'Therefore R′ = ρ(L′/A′) = n² · R = (3)² × 5 Ω = 9 × 5 = 45 Ω.',
            ],
            takeaway:
              'Contrast "stretched to n times length" (R′ = n²R) with "another wire of same cross-section and n times length" (R′ = nR).',
          },
          conciseRevisionSummary: [
            'Stretching a wire to n times its length makes resistance R′ = n²R, while resistivity ρ stays unchanged.',
            'Domestic appliances are wired in Parallel (same 220V); safety fuse is wired in Series (low melting point, Pb-Sn alloy).',
            '1 kWh (1 commercial unit of electrical energy) = 3.6 × 10⁶ Joules.',
          ],
          sourcePageRef: 'Page 3 · Electricity & Ohm Law',
          pinned: false,
          bookmarkedFormula: true,
          reviewed: false,
        },
      ],
    },
    layerC: {
      gapsIdentified: [
        'Difference between stretching an existing wire (R′ = n²R) vs cutting a wire into equal parts',
        'Why Fuse wire uses Lead-Tin alloy (high resistance + low melting point)',
      ],
      supplementaryItems: [
        {
          id: 'phy-supp-1',
          gapType: 'common_misconception',
          title: 'NDA Trap: kWh (Kilowatt-Hour) is a Unit of Energy, NOT Power',
          promptedBySection: 'Section 3 · Electrical Power',
          whyRelevant:
            'Because "watt" appears inside "kilowatt-hour", many candidates mistakenly mark Power instead of Electrical Energy.',
          explanation:
            'Power = Energy / Time, so **Energy = Power × Time**. Multiplying 1 kilowatt (1000 J/s) by 1 hour (3600 s) gives **1 kWh = 1000 × 3600 = 3.6 × 10⁶ Joules of Electrical Energy**.',
          explanationHinglish:
            'Naam mein "Kilowatt" dekh kar jaldi mein Power tick mat karna! **Kilowatt (kW)** Power ki unit hai, lekin **Kilowatt-hour (kWh = Power × Time)** **Electrical Energy** ki unit hai (3.6 × 10⁶ Joules).',
          explanationHindi:
            'किलोवाट-घंटा (kWh) **विद्युत ऊर्जा** का मात्रक है (शक्ति का नहीं), और इसका मान 3.6 × 10⁶ जूल होता है।',
          trustBadge: 'AI Supplementary Explanation',
        },
      ],
    },
    youtubeLessons: [
      {
        id: 'yt-phy-1',
        title: 'NDA GAT Physics — Laws of Motion, Ray Optics & Current Electricity PYQs',
        channelHint: 'Defence Wallah / NDA Physics',
        topicMatched: 'Mechanics, Ray Optics & Electricity',
        whyRecommended:
          'Covers Newton laws, Total Internal Reflection, Myopia/Hypermetropia, and R′ = n²R numericals.',
        language: 'Hinglish',
        searchQuery: 'NDA GAT Physics Mechanics Ray Optics Electricity One Shot PYQ Hinglish',
        watchUrl:
          'https://www.youtube.com/results?search_query=NDA+GAT+Physics+Mechanics+Ray+Optics+Electricity+One+Shot+PYQ+Hinglish',
        durationHint: '50 min concept + PYQ class',
      },
    ],
    practiceQuestions: [
      {
        id: 'kit-phy-q1',
        subject: 'Physics',
        topic: 'Newtonian Mechanics, Ray Optics & Current Electricity',
        sourceBadge: 'Verified PYQ',
        text: 'Which lens is used to correct Myopia (short-sightedness) in the human eye?',
        options: [
          'Concave lens (diverging lens of negative power)',
          'Convex lens (converging lens of positive power)',
          'Plain glass slab',
          'Opaque prism',
        ],
        correctIndex: 0,
        explanation:
          'In Myopia, the image of distant objects forms in front of the retina. A diverging Concave lens (-D) diverges incoming rays so they focus accurately on the retina.',
        commerceAnalogy: 'Adjusting an over-projected cash-flow forecast back to the target horizon.',
        difficulty: 'Foundation',
      },
    ],
    quizAttempts: {
      attemptedCount: 1,
      correctCount: 1,
      lastAttemptedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
    },
  },
  {
    id: 'kit-chem-01',
    title: 'Chemistry: Redox Reactions, Acids-Bases-Salts & Carbon Allotropes',
    coachingInstitute: 'Rewa Defence Academy — GAT Chemistry Batch',
    lectureDate: new Date().toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 5400 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2400 * 1000).toISOString(),
    notesLanguage: 'English',
    preferredExplanationLanguage: 'Hinglish',
    classification: {
      subject: 'Chemistry',
      chapter: 'Redox Reactions, Acids-Bases-Salts & Carbon Allotropes',
      subtopics: [
        'Oxidation-Reduction (Redox), Electron Transfer & Oxidizing/Reducing Agents',
        'Acids, Bases, pH Scale & Industrial Salts (Baking Soda, Washing Soda, Plaster of Paris)',
        'Allotropes of Carbon (Diamond sp³ vs Graphite sp²) & Isotopes/Isobars',
      ],
      examProfiles: ['NDA I 2027', 'SSC GD', 'Agniveer Vayu'],
      confidenceLabel: 'High Match',
      rationale:
        'Matched OIL RIG redox rules, industrial salt formulas (NaHCO₃, Na₂CO₃·10H₂O, CaSO₄·½H₂O), and Diamond/Graphite hybridization to NDA GAT Chemistry.',
      confirmedByUser: true,
    },
    layerA: {
      files: [
        {
          id: 'file-chem-nb-1',
          name: 'Coaching_GAT_Chemistry_Redox_Salts_Carbon.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 364000,
          pageCount: 3,
          kind: 'pdf',
          uploadedAt: new Date(Date.now() - 5400 * 1000).toISOString(),
          rawText: `Coaching Lecture: NDA GAT Chemistry — Redox, Acids-Bases-Salts & Carbon\nPage 1: Oxidation & Reduction (Redox)\n- OIL RIG Rule: Oxidation Is Loss of electrons (increase in Oxidation Number); Reduction Is Gain of electrons (decrease in Oxidation Number).\n- Oxidizing Agent (Oxidant): Substance that oxidizes others and itself gets REDUCED.\n- Reducing Agent (Reductant): Substance that reduces others and itself gets OXIDIZED.\n- Corrosion & Rusting of Iron: Hydrated Ferric Oxide (Fe₂O₃ · xH₂O). Rusting increases the weight of iron! Galvanization coats iron with Zinc (Zn).\n\nPage 2: Acids, Bases, pH & Everyday Industrial Salts\n- pH Scale (0 to 14): pH < 7 Acidic, pH = 7 Neutral, pH > 7 Basic. Human blood pH = 7.35–7.45 (slightly basic). Acid rain pH < 5.6.\n- Natural Acids: Vinegar -> Acetic Acid; Ant/Nettle sting -> Formic (Methanoic) Acid; Curd -> Lactic Acid; Tamarind/Grapes -> Tartaric Acid; Tomato/Spinach -> Oxalic Acid.\n- Industrial Salts:\n  1. Baking Soda: Sodium Bicarbonate (NaHCO₃)\n  2. Washing Soda: Sodium Carbonate Decahydrate (Na₂CO₃ · 10H₂O) — removes permanent hardness of water\n  3. Bleaching Powder: Calcium Oxychloride (CaOCl₂)\n  4. Plaster of Paris (POP): Calcium Sulphate Hemihydrate (CaSO₄ · ½H₂O), made by heating Gypsum (CaSO₄ · 2H₂O) at 373 K.\n\nPage 3: Allotropes of Carbon & Atomic Species\n- Diamond: sp³ hybridization, 3D tetrahedral network, hardest natural substance, bad conductor of electricity (no free electrons), high refractive index (2.42).\n- Graphite: sp² hybridization, hexagonal layered structure, GOOD conductor of electricity (1 free delocalized electron per carbon), used as dry lubricant.\n- Isotopes: Same Atomic Number (Z, protons) but different Mass Number (A) — e.g., ¹H₁, ¹H₂, ¹H₃.\n- Isobars: Same Mass Number (A) but different Atomic Number (Z) — e.g., ¹⁸Ar₄₀ and ²⁰Ca₄₀.`,
        },
      ],
      extractedChunks: [
        {
          id: 'chk-chem-1',
          fileId: 'file-chem-nb-1',
          fileName: 'Coaching_GAT_Chemistry_Redox_Salts_Carbon.pdf',
          pageNumber: 1,
          heading: 'Redox Reactions (OIL RIG), Rusting & Galvanization',
          text: 'Oxidation = Loss of electrons (increase in oxidation state). Reduction = Gain of electrons (decrease in oxidation state). Rusting of iron forms Fe₂O₃·xH₂O and increases iron weight; prevented by Zinc galvanization.',
        },
        {
          id: 'chk-chem-2',
          fileId: 'file-chem-nb-1',
          fileName: 'Coaching_GAT_Chemistry_Redox_Salts_Carbon.pdf',
          pageNumber: 2,
          heading: 'Organic Acids & Industrial Salt Formulas',
          text: 'Ant sting = Methanoic (Formic) acid; Tomato = Oxalic acid. Baking Soda = NaHCO₃; Washing Soda = Na₂CO₃·10H₂O; Bleaching Powder = CaOCl₂; Plaster of Paris = CaSO₄·½H₂O (from Gypsum CaSO₄·2H₂O at 373 K).',
        },
        {
          id: 'chk-chem-3',
          fileId: 'file-chem-nb-1',
          fileName: 'Coaching_GAT_Chemistry_Redox_Salts_Carbon.pdf',
          pageNumber: 3,
          heading: 'Diamond (sp³) vs Graphite (sp²) & Isotopes/Isobars',
          text: 'Diamond = sp³ tetrahedral, electrical insulator, hardest. Graphite = sp² hexagonal layers, good electrical conductor (free electron), dry lubricant. Isotopes = same Z, different A; Isobars = same A, different Z.',
        },
      ],
      uncertainPassages: [],
      rawCombinedText: `Coaching Lecture: NDA GAT Chemistry — Redox, Acids-Bases-Salts & Carbon\nPage 1: Oxidation & Reduction (Redox)\n- OIL RIG Rule: Oxidation Is Loss of electrons (increase in Oxidation Number); Reduction Is Gain of electrons (decrease in Oxidation Number).\n- Oxidizing Agent (Oxidant): Substance that oxidizes others and itself gets REDUCED.\n- Reducing Agent (Reductant): Substance that reduces others and itself gets OXIDIZED.\n- Corrosion & Rusting of Iron: Hydrated Ferric Oxide (Fe₂O₃ · xH₂O). Rusting increases the weight of iron! Galvanization coats iron with Zinc (Zn).\n\nPage 2: Acids, Bases, pH & Everyday Industrial Salts\n- pH Scale (0 to 14): pH < 7 Acidic, pH = 7 Neutral, pH > 7 Basic. Human blood pH = 7.35–7.45 (slightly basic). Acid rain pH < 5.6.\n- Natural Acids: Vinegar -> Acetic Acid; Ant/Nettle sting -> Formic (Methanoic) Acid; Curd -> Lactic Acid; Tamarind/Grapes -> Tartaric Acid; Tomato/Spinach -> Oxalic Acid.\n- Industrial Salts:\n  1. Baking Soda: Sodium Bicarbonate (NaHCO₃)\n  2. Washing Soda: Sodium Carbonate Decahydrate (Na₂CO₃ · 10H₂O) — removes permanent hardness of water\n  3. Bleaching Powder: Calcium Oxychloride (CaOCl₂)\n  4. Plaster of Paris (POP): Calcium Sulphate Hemihydrate (CaSO₄ · ½H₂O), made by heating Gypsum (CaSO₄ · 2H₂O) at 373 K.\n\nPage 3: Allotropes of Carbon & Atomic Species\n- Diamond: sp³ hybridization, 3D tetrahedral network, hardest natural substance, bad conductor of electricity (no free electrons), high refractive index (2.42).\n- Graphite: sp² hybridization, hexagonal layered structure, GOOD conductor of electricity (1 free delocalized electron per carbon), used as dry lubricant.\n- Isotopes: Same Atomic Number (Z, protons) but different Mass Number (A) — e.g., ¹H₁, ¹H₂, ¹H₃.\n- Isobars: Same Mass Number (A) but different Atomic Number (Z) — e.g., ¹⁸Ar₄₀ and ²⁰Ca₄₀.`,
    },
    layerB: {
      teacherTerminologyPreserved: [
        'OIL RIG (Oxidation Is Loss, Reduction Is Gain)',
        'Rusting Formula (Fe₂O₃ · xH₂O) & Zinc Galvanization',
        'Plaster of Paris (CaSO₄ · ½H₂O) vs Gypsum (CaSO₄ · 2H₂O)',
        'Diamond (sp³) vs Graphite (sp²)',
        'Isotopes (Same Z) vs Isobars (Same A)',
      ],
      sections: [
        {
          id: 'chem-sec-1',
          kind: 'concepts',
          title: '1. Oxidation-Reduction (Redox), Electron Transfer & Oxidizing/Reducing Agents',
          introSubtitle:
            'Tracking electron transfer and oxidation numbers so you never confuse Oxidizing Agents with Reducing Agents in NDA Chemistry.',
          content: `Every **Redox Reaction** involves simultaneous electron loss and electron gain. The simplest way to lock in the electronic definition from Page 1 of your notes is the **OIL RIG** rule:\n\n• **Oxidation (OIL — Oxidation Is Loss)**: Loss of electrons by a species, accompanied by an **increase in Oxidation Number** (or addition of oxygen / removal of hydrogen).\n• **Reduction (RIG — Reduction Is Gain)**: Gain of electrons by a species, accompanied by a **decrease in Oxidation Number** (or addition of hydrogen / removal of oxygen).\n• **Oxidizing Agent vs Reducing Agent**:\n  - **Oxidizing Agent (Oxidant)**: Accepts electrons and **itself gets reduced**.\n  - **Reducing Agent (Reductant)**: Donates electrons and **itself gets oxidized**.\n• **Rusting of Iron & Galvanization**: When iron reacts with moist air (O₂ + H₂O), it forms reddish-brown **Hydrated Ferric Oxide (Fe₂O₃ · xH₂O)**. Because oxygen and water molecules chemically bind to the iron, **rusting always increases the weight of an iron nail**! Coating iron with a sacrificial layer of **Zinc (Zn)** is called **Galvanization**.`,
          contentHinglish: `NDA GAT Chemistry mein **Redox Reaction** ke questions ko 100% sahi karne ka mantra hai **OIL RIG**:\n\n• **Oxidation (OIL = Oxidation Is Loss of Electrons)**: Jab koi atom electrons lose karta hai aur uska **Oxidation Number badhta (+ve hota)** hai.\n• **Reduction (RIG = Reduction Is Gain of Electrons)**: Jab koi atom electrons gain karta hai aur uska **Oxidation Number ghat-ta** hai.\n• **Agent Pehchanne ka Ulta Rule**:\n  - Jis substance ka khud **Reduction** hota hai, woh doosre ko oxidize karta hai—isliye woh **Oxidizing Agent** kehlata hai.\n  - Jis substance ka khud **Oxidation** hota hai, woh **Reducing Agent** kehlata hai.\n• **Lohe par Jung Lagna (Rusting of Iron — Classic NDA PYQ)**:\n  - Rust ka chemical formula **Fe₂O₃ · xH₂O (Hydrated Ferric Oxide)** hai.\n  - **Exam Trap**: Lohe par jung lagne se lohe ka **wazan (weight) hamesha BADHTA hai** (kyunki hawa se Oxygen aur moisture jud jate hain)! Bachane ke liye **Zinc (Zn)** ki parath chadhane ko **Galvanization** kehte hain.`,
          contentHindi: `ऑक्सीकरण-अपचयन (Redox) अभिक्रियाएँ और संक्षारण:\n\n• **ऑक्सीकरण (Oxidation)**: इलेक्ट्रॉनों का त्याग तथा ऑक्सीकरण संख्या में वृद्धि।\n• **अपचयन (Reduction)**: इलेक्ट्रॉनों का ग्रहण तथा ऑक्सीकरण संख्या में कमी।\n• **ऑक्सीकारक एवं अपचायक**: जिस पदार्थ का स्वयं अपचयन होता है वह **ऑक्सीकारक (Oxidizing Agent)** कहलाता है, और जिसका स्वयं ऑक्सीकरण होता है वह **अपचायक (Reducing Agent)** कहलाता है।\n• **लोहे पर जंग लगना (Fe₂O₃ · xH₂O)**: जंग लगने पर लोहे का **भार बढ़ता है**। लोहे को जंग से बचाने के लिए **जिंक (Zn)** की परत चढ़ाने को **यशदलेपन (Galvanization)** कहते हैं।`,
          workedExample: {
            title: 'NDA GAT Redox Identification — ZnO + C → Zn + CO',
            problem:
              'In the metallurgical reaction ZnO + C → Zn + CO, identify which substance is oxidized, which is reduced, and which acts as the reducing agent.',
            steps: [
              'Track Carbon (C): Oxidation state of C increases from 0 (in elemental C) to +2 (in CO) by gaining oxygen. Hence Carbon (C) is OXIDIZED.',
              'Track Zinc Oxide (ZnO): Oxidation state of Zn decreases from +2 (in ZnO) to 0 (in Zn) by losing oxygen. Hence ZnO is REDUCED.',
              'Since Carbon (C) causes the reduction of ZnO (and itself gets oxidized), Carbon (C) is the REDUCING AGENT.',
            ],
            takeaway:
              'The species that gets oxidized is always the Reducing Agent; the species that gets reduced is always the Oxidizing Agent.',
          },
          conciseRevisionSummary: [
            'OIL RIG: Oxidation = Loss of e⁻ (Oxidation state ↑); Reduction = Gain of e⁻ (Oxidation state ↓).',
            'Rusting of iron (Fe₂O₃·xH₂O) is a redox process that INCREASES the weight of the iron object.',
            'Galvanization protects iron using a sacrificial coating of Zinc (Zn).',
          ],
          sourcePageRef: 'Page 1 · Redox & Corrosion',
          pinned: true,
          bookmarkedFormula: false,
          reviewed: true,
        },
        {
          id: 'chem-sec-2',
          kind: 'facts_comparison',
          title: '2. Acids, Bases, pH Scale & Industrial Salts (Baking Soda, Washing Soda, POP)',
          introSubtitle:
            'Natural organic acids, pH benchmarks, and the four industrial sodium/calcium salts tested in almost every NDA GAT paper.',
          content: `Page 2 of your Chemistry notes compiles the highest-frequency formula and matching questions in NDA GAT:\n\n• **Natural Organic Acids**:\n  - **Ant / Bee / Nettle Sting**: Methanoic Acid (*Formic Acid*, HCOOH) — relieved by rubbing mild base like Baking Soda.\n  - **Vinegar**: Acetic Acid (Ethanoic Acid) · **Curd / Sour Milk**: Lactic Acid.\n  - **Tomato & Spinach**: Oxalic Acid (used to remove rust/ink stains from clothes!) · **Tamarind & Grapes**: Tartaric Acid.\n• **Four Essential Industrial Salts & Waters of Crystallization**:\n  1. **Baking Soda (Sodium Hydrogen Carbonate / Sodium Bicarbonate, NaHCO₃)**: Mild non-corrosive base used in antacids, fire extinguishers (soda-acid), and baking powder (mixed with tartaric acid).\n  2. **Washing Soda (Sodium Carbonate Decahydrate, Na₂CO₃ · 10H₂O)**: Contains **10 molecules** of water of crystallization; used in glass/soap manufacture and **removing permanent hardness of water**.\n  3. **Bleaching Powder (Calcium Oxychloride, CaOCl₂)**: Prepared by passing chlorine gas over dry slaked lime Ca(OH)₂.\n  4. **Plaster of Paris (Calcium Sulphate Hemihydrate, CaSO₄ · ½H₂O)**: Prepared by heating **Gypsum (CaSO₄ · 2H₂O)** carefully at **373 K (100°C)**.`,
          contentHinglish: `Page 2 ke Industrial Salts aur Organic Acids se har NDA exam mein 2–3 seedhe questions aate hain:\n\n• **Natural Acids (Must Memorize)**:\n  - **Chinti (Ant) ya Nettle डंक**: **Methanoic Acid (Formic Acid)**\n  - **Tomato / Spinach (Palak)**: **Oxalic Acid** (kapdon se jung/ink ke daग hatane mein bhi kaam aata hai!)\n  - **Imli (Tamarind) & Grapes**: **Tartaric Acid** · **Dahi (Curd)**: **Lactic Acid**\n• **Char Sabse Important Salts (Water molecules dhyan se dekhein)**:\n  1. **Baking Soda (Khane ka Soda)**: **NaHCO₃** (Sodium Bicarbonate) — पेट की acidity (antacid) aur soda-acid fire extinguisher mein use hota hai.\n  2. **Washing Soda (Dhone ka Soda)**: **Na₂CO₃ · 10H₂O** (10 water molecules!) — Paani ki **Permanent Hardness** hatane ke kaam aata hai.\n  3. **Bleaching Powder**: **CaOCl₂** — Dry slaked lime Ca(OH)₂ par Cl₂ gas pass karke banta hai.\n  4. **Plaster of Paris (POP)**: **CaSO₄ · ½H₂O** — **Gypsum (CaSO₄ · 2H₂O)** ko **373 K (100°C)** par garm karne se banta hai.`,
          contentHindi: `प्राकृतिक अम्ल एवं प्रमुख औद्योगिक लवण:\n\n• **प्राकृतिक अम्ल**: चींटी का डंक → **मेथेनोइक (फॉर्मिक) अम्ल**; टमाटर/पालक → **ऑक्सैलिक अम्ल**; इमली → **टार्टरिक अम्ल**; दही → **लैक्टिक अम्ल**।\n• **प्रमुख लवण और उनके सूत्र**:\n  1. **बेकिंग सोडा (खाने का सोडा)**: सोडियम बाइकार्बोनेट (**NaHCO₃**)\n  2. **धोने का सोडा (Washing Soda)**: सोडियम कार्बोनेट डेकाहाइड्रेट (**Na₂CO₃ · 10H₂O**) — जल की स्थायी कठोरता दूर करता है।\n  3. **विरंजक चूर्ण (Bleaching Powder)**: कैल्शियम ऑक्सीक्लोराइड (**CaOCl₂**)\n  4. **प्लास्टर ऑफ पेरिस (POP)**: कैल्शियम सल्फेट हेमीहाइड्रेट (**CaSO₄ · ½H₂O**) — जिप्सम (**CaSO₄ · 2H₂O**) को 373 K पर गर्म करके बनाया जाता है।`,
          comparisonTable: {
            caption: 'NDA GAT Industrial Salts: Common Name, Formula & Primary Application',
            headers: ['Common Name', 'Chemical Name', 'Exact Formula', 'Key NDA Exam Application'],
            rows: [
              ['Baking Soda', 'Sodium Hydrogen Carbonate', 'NaHCO₃', 'Antacid, soda-acid fire extinguisher, baking powder'],
              ['Washing Soda', 'Sodium Carbonate Decahydrate', 'Na₂CO₃ · 10H₂O', 'Removes permanent hardness of water; glass & soap industry'],
              ['Bleaching Powder', 'Calcium Oxychloride', 'CaOCl₂', 'Disinfecting drinking water; bleaching cotton & wood pulp'],
              ['Plaster of Paris', 'Calcium Sulphate Hemihydrate', 'CaSO₄ · ½H₂O', 'Setting fractured bones; made from Gypsum (CaSO₄·2H₂O) at 373 K'],
            ],
          },
          conciseRevisionSummary: [
            'Washing Soda (Na₂CO₃·10H₂O) removes permanent hardness of water; Blue Vitriol is CuSO₄·5H₂O.',
            'Heating Gypsum (CaSO₄·2H₂O) at 373 K yields Plaster of Paris (CaSO₄·½H₂O).',
            'Oxalic acid (found in tomatoes/spinach) is used to remove rust and ink stains from fabric.',
          ],
          sourcePageRef: 'Page 2 · Acids, pH & Salts',
          pinned: false,
          bookmarkedFormula: true,
          reviewed: true,
        },
        {
          id: 'chem-sec-3',
          kind: 'facts_comparison',
          title: '3. Allotropes of Carbon (Diamond sp³ vs Graphite sp²) & Isotopes/Isobars',
          introSubtitle:
            'Why Diamond is the hardest electrical insulator while Graphite—made of the exact same carbon atoms—is a soft lubricant and good conductor.',
          content: `Page 3 of your notes explains how bonding geometry transforms identical Carbon (Z = 6) atoms into radically different materials:\n\n• **Diamond (sp³ Hybridization)**: Each carbon atom is covalently bonded to **4 other carbon atoms** in a rigid **3D tetrahedral network** (bond angle 109.5°). Because all 4 valence electrons are locked in strong sigma covalent bonds, Diamond is the **hardest natural substance** and a **non-conductor of electricity** (though an excellent conductor of thermal heat!).\n• **Graphite (sp² Hybridization)**: Each carbon atom is bonded to only **3 other carbon atoms** in flat **hexagonal layers** held together by weak van der Waals forces. The **4th valence electron is free (delocalized)** between layers, making Graphite a **good conductor of electricity** and a smooth **high-temperature dry lubricant**.\n• **Isotopes vs Isobars**:\n  - **Isotopes**: Atoms of the same element with the **same Atomic Number (Z, protons)** but **different Mass Numbers (A, neutrons)** — e.g., Protium (¹H₁), Deuterium (¹H₂), Tritium (¹H₃).\n  - **Isobars**: Atoms of different elements with the **same Mass Number (A)** but **different Atomic Numbers (Z)** — e.g., Argon (¹⁸Ar₄₀) and Calcium (²⁰Ca₄₀).`,
          contentHinglish: `Diamond aur Graphite dono 100% pure Carbon hain, phir bhi unki properties bilkul opposite kyun hain?\n\n• **Diamond (sp³ Tetrahedral)**: Har Carbon atom **4 doosre Carbon atoms** se strong 3D tetrahedral network mein juda hota hai. Koi bhi free electron nahi बचता, isliye Diamond **duniya ka hardest natural substance** hai aur **electricity conduct NAHI karta**.\n• **Graphite (sp² Hexagonal Layers)**: Har Carbon atom sirf **3 Carbon atoms** se hexagonal sheet mein juda hota hai. Chautha (**4th**) electron free ghoomta hai—isiliye Graphite **non-metal hote hue bhi Electricity ka Good Conductor** hai! Layers ek-doosre par slide karti hain, isliye yeh **Dry Lubricant** aur pencil lead mein use hota hai.\n• **Isotopes vs Isobars Trick**:\n  - **Isotopes (Same "P" = Same Protons / Atomic Number Z)**: Jaise ¹H₁, ¹H₂, ¹H₃.\n  - **Isobars (Same Mass / Weight A)**: Jaise ¹⁸Ar₄₀ aur ²⁰Ca₄₀.`,
          contentHindi: `कार्बन के अपररूप (हीरा एवं ग्रेफाइट) तथा समस्थानिक/समभारिक:\n\n• **हीरा (Diamond — sp³ संकरण)**: प्रत्येक कार्बन परमाणु 4 अन्य कार्बन परमाणुओं से त्रिविमीय चतुष्फलकीय जाल में जुड़ा होता है। कोई मुक्त इलेक्ट्रॉन न होने के कारण यह **विद्युत का कुचालक** और सबसे कठोर पदार्थ है।\n• **ग्रेफाइट (Graphite — sp² संकरण)**: प्रत्येक कार्बन 3 अन्य कार्बन से षट्कोणीय परतों में जुड़ा होता है। चौथा मुक्त इलेक्ट्रॉन होने के कारण यह **विद्युत का सुचालक** और शुष्क स्नेहक (Lubricant) है।\n• **समस्थानिक (Isotopes)**: समान परमाणु क्रमांक (Z), भिन्न द्रव्यमान संख्या (A)। **समभारिक (Isobars)**: समान द्रव्यमान संख्या (A), भिन्न परमाणु क्रमांक (Z)।`,
          comparisonTable: {
            caption: 'Diamond vs Graphite: Structural & Electrical Comparison',
            headers: ['Property', 'Diamond', 'Graphite'],
            rows: [
              ['Hybridization & Geometry', 'sp³ · 3D Rigid Tetrahedral (4 C-C bonds)', 'sp² · Planar Hexagonal Layers (3 C-C bonds)'],
              ['Free Valence Electrons', 'Zero (all 4 electrons locked in covalent bonds)', '1 free delocalized π-electron per Carbon atom'],
              ['Electrical Conductivity', 'Insulator (Bad conductor of electricity)', 'Good conductor of electricity'],
              ['Hardness & Mechanical Use', 'Hardest natural substance (cutting/drilling)', 'Soft & slippery (dry lubricant, pencil lead, electrodes)'],
            ],
          },
          conciseRevisionSummary: [
            'Diamond = sp³, 4 bonds, 0 free electrons (hardest insulator); Graphite = sp², 3 bonds, 1 free electron (soft conductor).',
            'Isotopes have the same Atomic Number (protons Z); Isobars have the same Mass Number (nucleons A).',
          ],
          sourcePageRef: 'Page 3 · Carbon Allotropes',
          pinned: false,
          bookmarkedFormula: false,
          reviewed: false,
        },
      ],
    },
    layerC: {
      gapsIdentified: [
        'Double-entry accounting analogy for Oxidation-Reduction electron conservation',
        'Why Plaster of Paris must be stored in moisture-proof containers (sets back into Gypsum)',
      ],
      supplementaryItems: [
        {
          id: 'chem-supp-1',
          gapType: 'missing_prerequisite',
          title: 'Commerce Double-Entry Analogy: Redox as Electron Debit & Credit',
          promptedBySection: 'Section 1 · Redox Reactions',
          whyRelevant:
            'Makes Oxidation Number balancing and Oxidizing/Reducing agent identification effortless.',
          explanation:
            'In double-entry bookkeeping, every rupee debited from one account must be credited to another. In a Redox reaction, electrons are the currency: the **Reducing Agent is the Lender/Payer** (loses electrons → gets oxidized), and the **Oxidizing Agent is the Receiver** (gains electrons → gets reduced).',
          explanationHinglish:
            'Redox bilkul Commerce ki Double-Entry Accounting jaisa hai: Electron ek currency hai! Jo atom electron देता hai (Loss = Oxidation) woh **Donor/Reducing Agent** hai, aur jo electron लेता hai (Gain = Reduction) woh **Receiver/Oxidizing Agent** hai.',
          explanationHindi:
            'रेडॉक्स अभिक्रिया दोहरी लेखा प्रणाली (Double-entry system) के समान है जहाँ त्यागे गए इलेक्ट्रॉनों की संख्या ग्रहण किए गए इलेक्ट्रॉनों के बराबर होती है।',
          exampleOrAnalogy:
            'Total electrons lost in Oxidation must always equal total electrons gained in Reduction.',
          trustBadge: 'Commerce Intuition Bridge',
        },
      ],
    },
    youtubeLessons: [
      {
        id: 'yt-chem-1',
        title: 'NDA GAT Chemistry — Redox, Acids-Bases-Salts & Carbon Allotropes One Shot',
        channelHint: 'Defence Wallah / NDA Chemistry',
        topicMatched: 'Redox, Salts & Carbon Allotropes',
        whyRecommended:
          'Covers OIL RIG, Plaster of Paris vs Gypsum, Washing Soda, and Diamond vs Graphite PYQs.',
        language: 'Hinglish',
        searchQuery: 'NDA GAT Chemistry Redox Reactions Acids Bases Salts Carbon Allotropes PYQ',
        watchUrl:
          'https://www.youtube.com/results?search_query=NDA+GAT+Chemistry+Redox+Reactions+Acids+Bases+Salts+Carbon+Allotropes+PYQ',
        durationHint: '45 min lecture',
      },
    ],
    practiceQuestions: [
      {
        id: 'kit-chem-q1',
        subject: 'Chemistry',
        topic: 'Redox Reactions, Acids-Bases-Salts & Carbon Allotropes',
        sourceBadge: 'Verified PYQ',
        text: 'Why is Graphite a good conductor of electricity whereas Diamond is an electrical insulator?',
        options: [
          'Graphite is sp² hybridized with one free delocalized valence electron per carbon atom, whereas all four valence electrons in Diamond (sp³) are locked in covalent bonds',
          'Diamond contains metallic impurities whereas Graphite is ionic',
          'Graphite has a 3D tetrahedral network whereas Diamond has flat layers',
          'None of the above',
        ],
        correctIndex: 0,
        explanation:
          'In Graphite (sp²), each carbon bonds to 3 others in hexagonal sheets, leaving the 4th valence electron free to conduct electricity.',
        commerceAnalogy: 'Liquid cash reserves (free electrons in Graphite) vs 100% locked fixed assets (Diamond).',
        difficulty: 'Foundation',
      },
    ],
    quizAttempts: {
      attemptedCount: 1,
      correctCount: 1,
      lastAttemptedAt: new Date(Date.now() - 2400 * 1000).toISOString(),
    },
  },
];

