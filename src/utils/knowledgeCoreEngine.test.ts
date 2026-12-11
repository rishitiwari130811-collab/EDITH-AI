import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCoachingUploadFile,
  classifyCoachingMaterial,
  detectUncertainPassages,
  buildStructuredCoachingKitFromSource,
  updateCoachingKitSection,
  resolveUncertainPassageInKit,
  getLocalizedSectionContent,
  compactCoachingKitForStorage,
  extractTopicWiseUnitsFromKit,
  arrangeNotesIntoNdaSyllabusCollections,
} from './knowledgeCoreEngine';

test('validateCoachingUploadFile accepts valid PDF, image, and text files and rejects unsupported or oversized files', () => {
  const validPdf = validateCoachingUploadFile({
    name: 'Trigonometry_Lecture_04.pdf',
    type: 'application/pdf',
    size: 420_000,
  });
  assert.equal(validPdf.valid, true);
  assert.equal(validPdf.kind, 'pdf');
  assert.equal(validPdf.isDuplicate, false);

  const validImg = validateCoachingUploadFile({
    name: 'Notebook_Page_1.jpg',
    type: 'image/jpeg',
    size: 1_200_000,
  });
  assert.equal(validImg.valid, true);
  assert.equal(validImg.kind, 'image');

  const oversized = validateCoachingUploadFile({
    name: 'Huge_Scan.pdf',
    type: 'application/pdf',
    size: 20 * 1024 * 1024,
  });
  assert.equal(oversized.valid, false);
  assert.ok(oversized.error?.includes('15 MB'));

  const unsupported = validateCoachingUploadFile({
    name: 'installer.exe',
    type: 'application/octet-stream',
    size: 1024,
  });
  assert.equal(unsupported.valid, false);
});

test('validateCoachingUploadFile detects probable duplicate uploads by filename and size', () => {
  const existingKit = buildStructuredCoachingKitFromSource({
    rawText: 'sin^2 theta + cos^2 theta = 1',
    files: [
      {
        id: 'f-1',
        name: 'Trig_Class_1.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 54321,
        kind: 'pdf',
        uploadedAt: new Date().toISOString(),
      },
    ],
  });

  const dupCheck = validateCoachingUploadFile(
    { name: 'Trig_Class_1.pdf', type: 'application/pdf', size: 54321 },
    [existingKit]
  );
  assert.equal(dupCheck.valid, true);
  assert.equal(dupCheck.isDuplicate, true);
  assert.equal(dupCheck.duplicateOfTitle, existingKit.title);
});

test('classifyCoachingMaterial accurately classifies Mathematics, History & Polity, and General Science notes with rationale', () => {
  const trigResult = classifyCoachingMaterial({
    rawText:
      'In right triangle ABC, sin theta = perpendicular / hypotenuse and tan theta = sin theta / cos theta. Angle of elevation is 45 degrees.',
  });
  assert.equal(trigResult.subject, 'Mathematics');
  assert.ok(trigResult.chapter.includes('Trigonometry'));
  assert.equal(trigResult.confidenceLabel, 'High Match');
  assert.ok(trigResult.rationale.length > 15);

  const polityResult = classifyCoachingMaterial({
    rawText:
      'Article 32 of the Indian Constitution provides Fundamental Rights remedies and empowers the Supreme Court to issue 5 writs including Habeas Corpus.',
  });
  assert.equal(polityResult.subject, 'History & Polity');
  assert.ok(polityResult.chapter.includes('Constitution'));
});

test('detectUncertainPassages flags [?], ???, and trailing incomplete equations without silently guessing', () => {
  const raw = [
    '1. sin^2 θ + cos^2 θ = 1',
    '2. tan(A + B) = (tan A + [?]) / (1 - tan A tan B)',
    '3. Height of tower h = d * tan =',
  ].join('\n');

  const uncertain = detectUncertainPassages(raw, 'file-99', 'page1.jpg');
  assert.equal(uncertain.length, 2);
  assert.equal(uncertain[0].resolved, false);
  assert.ok(uncertain[0].extractedSnippet.includes('[?]'));
  assert.ok(uncertain[1].issueReason.includes('incomplete formula'));
});

test('Three-Layer Content Trust System preserves Layer A source when Layer B sections are edited or localized', () => {
  const originalRaw =
    'Lecture 4: Quadratic Equations\nDiscriminant D = b^2 - 4ac.\nIf D >= 0, real roots exist: x = (-b +/- [?]) / 2a';
  const kit = buildStructuredCoachingKitFromSource({
    title: 'Quadratic Equations Coaching Class',
    rawText: originalRaw,
    files: [],
    preferredExplanationLanguage: 'Hinglish',
  });

  // Verify all 3 layers exist
  assert.equal(kit.layerA.rawCombinedText, originalRaw);
  assert.equal(kit.layerA.uncertainPassages.length, 1);
  assert.ok(kit.layerB.sections.length >= 3);
  assert.ok(kit.layerC.supplementaryItems.length >= 2);
  assert.ok(kit.youtubeLessons.length >= 3);
  assert.ok(kit.practiceQuestions.length >= 2);

  // Edit a single section in Layer B and verify Layer A original text is untouched
  const targetSectionId = kit.layerB.sections[0].id;
  const editedKit = updateCoachingKitSection(kit, targetSectionId, {
    content: 'Updated custom student note for section 1.',
    pinned: true,
    reviewed: true,
  });

  assert.equal(editedKit.layerB.sections[0].content, 'Updated custom student note for section 1.');
  assert.equal(editedKit.layerB.sections[0].reviewed, true);
  assert.equal(editedKit.layerA.rawCombinedText, originalRaw);

  // Resolve uncertain OCR passage in Layer A
  const passageId = editedKit.layerA.uncertainPassages[0].id;
  const resolvedKit = resolveUncertainPassageInKit(
    editedKit,
    passageId,
    'If D >= 0, real roots exist: x = (-b +/- sqrt(b^2 - 4ac)) / 2a'
  );
  assert.equal(resolvedKit.layerA.uncertainPassages[0].resolved, true);
  assert.ok(
    resolvedKit.layerA.uncertainPassages[0].userCorrectedText?.includes('sqrt(b^2 - 4ac)')
  );

  // Localization helper returns Hinglish or Hindi when requested
  const sec2 = resolvedKit.layerB.sections[1];
  const hinglishText = getLocalizedSectionContent(sec2, 'Hinglish');
  const hindiText = getLocalizedSectionContent(sec2, 'Hindi');
  assert.ok(hinglishText.includes('Hinglish'));
  assert.ok(hindiText.includes('हिंदी'));
});

test('compactCoachingKitForStorage strips multi-MB base64Data and oversized dataUrls to prevent localStorage QuotaExceededError', () => {
  const hugeBase64 = 'A'.repeat(4_000_000); // 4 MB simulated payload
  const hugeDataUrl = `data:image/jpeg;base64,${hugeBase64}`;
  const compactThumb = 'data:image/jpeg;base64,small_thumb_payload';

  const kit = buildStructuredCoachingKitFromSource({
    title: 'High-Res Photo Upload Test',
    rawText: 'sin(2A) = 2 sin A cos A',
    files: [
      {
        id: 'f-huge',
        name: 'Camera_Photo_1.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 3_500_000,
        kind: 'image',
        base64Data: hugeBase64,
        dataUrl: hugeDataUrl,
        uploadedAt: new Date().toISOString(),
      },
      {
        id: 'f-thumb',
        name: 'Camera_Photo_2.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 1_200_000,
        kind: 'image',
        base64Data: hugeBase64,
        dataUrl: compactThumb,
        uploadedAt: new Date().toISOString(),
      },
    ],
  });

  const compacted = compactCoachingKitForStorage(kit);
  assert.equal(compacted.layerA.files[0].base64Data, undefined);
  assert.equal(compacted.layerA.files[0].dataUrl, undefined);
  assert.equal(compacted.layerA.files[1].base64Data, undefined);
  assert.equal(compacted.layerA.files[1].dataUrl, compactThumb);
  assert.ok(JSON.stringify(compacted).length < 50_000);
});

test('arrangeNotesIntoNdaSyllabusCollections identifies subjects and arranges notes separately topic-wise with EDITH simplified notes and original PDF page photos', () => {
  const mathKit = buildStructuredCoachingKitFromSource({
    rawText: 'sin theta = perpendicular / hypotenuse. tan theta = sin theta / cos theta.',
    files: [
      {
        id: 'f-math-pdf',
        name: 'NDA_Trig_Handout.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 120_000,
        kind: 'pdf',
        pagePhotos: [
          {
            pageNumber: 1,
            pagePhotoDataUrl: 'data:image/jpeg;base64,pdf_page_1_photo',
            extractedText: 'sin theta = perpendicular / hypotenuse',
          },
        ],
        uploadedAt: new Date().toISOString(),
      },
    ],
  });

  const polityKit = buildStructuredCoachingKitFromSource({
    rawText: 'Article 32 of the Constitution empowers the Supreme Court to issue writs for Fundamental Rights.',
    files: [],
  });

  const collections = arrangeNotesIntoNdaSyllabusCollections([mathKit, polityKit]);
  assert.equal(collections.length, 7);

  const mathCol = collections.find((c) => c.subject === 'Mathematics')!;
  const polityCol = collections.find((c) => c.subject === 'History & Polity')!;

  assert.equal(mathCol.totalKitsCount, 1);
  assert.ok(mathCol.topicGroups.length >= 2);
  assert.equal(mathCol.topicGroups[0].units[0].originalPhotoDataUrl, 'data:image/jpeg;base64,pdf_page_1_photo');
  assert.ok(mathCol.topicGroups[0].units[0].edithSimplifiedNotes.Hinglish.length > 10);

  assert.equal(polityCol.totalKitsCount, 1);
  assert.ok(polityCol.topicGroups.length >= 2);
  const polityUnits = extractTopicWiseUnitsFromKit(polityKit);
  assert.ok(polityUnits[0].originalPhotoDataUrl.startsWith('data:image/svg+xml;utf8,'));
});

import {
  normalizeMathNotation,
  stripRawFormattingArtifacts,
  parseInlineFormatting,
  parseAcademicMarkdownToBlocks,
  enforceTopicBoundariesOnContent,
  deduplicateKeyPointsAgainstProse,
} from './academicNoteRenderer';
import { INITIAL_COACHING_KITS } from '../data/initialCoachingKits';
import { reclassifyAndUpgradeSavedKits } from './knowledgeCoreEngine';

test('parseInlineFormatting and stripRawFormattingArtifacts eliminate literal ** and * Markdown syntax', () => {
  const regressionLine =
    '• **Part III (Articles 12–35)**: Isey *Magna Carta of India* kaha jata hai, aur **Military aur Academic** ranks allowed hain!';

  const spans = parseInlineFormatting(regressionLine);
  const combinedRenderedText = spans.map((s) => s.text).join('');

  assert.equal(combinedRenderedText.includes('**'), false);
  assert.equal(combinedRenderedText.includes('*Magna'), false);
  assert.ok(spans.some((s) => s.type === 'bold' && s.text === 'Part III (Articles 12–35)'));
  assert.ok(spans.some((s) => s.type === 'italic' && s.text === 'Magna Carta of India'));
  assert.ok(spans.some((s) => s.type === 'bold' && s.text === 'Military aur Academic'));

  const stripped = stripRawFormattingArtifacts('### **Heading** with <b>HTML</b> and *italics*');
  assert.equal(stripped, 'Heading with HTML and italics');
});

test('normalizeMathNotation converts LaTeX macros (\\sin, \\frac, \\sqrt, \\theta, ^2) into readable Unicode math', () => {
  const rawFormula =
    '$$1 + \\tan^2\\theta = \\sec^2\\theta \\implies h = \\frac{d\\sqrt{3}}{2}$$ at $30^\\circ$';
  const normalized = normalizeMathNotation(rawFormula);

  assert.equal(normalized.includes('\\frac'), false);
  assert.equal(normalized.includes('\\sqrt'), false);
  assert.equal(normalized.includes('\\theta'), false);
  assert.equal(normalized.includes('$$'), false);
  assert.ok(normalized.includes('tan² θ'));
  assert.ok(normalized.includes('sec² θ'));
  assert.ok(normalized.includes('⇒'));
  assert.ok(normalized.includes('√3'));
  assert.ok(normalized.includes('30°'));
});

test('enforceTopicBoundariesOnContent separates out-of-range Articles 20 & 21 from Right to Equality (Articles 14–18)', () => {
  const mixedText = [
    '• **Part III (Articles 12–35)**: Isey *Magna Carta of India* kaha jata hai.',
    '• **Article 14**: *Equality before Law* (UK) + *Equal Protection of Laws* (USA).',
    '• **Article 18**: Titles ka abolition, lekin **Military aur Academic** ranks allowed hain!',
    '• **Articles 20 & 21**: **44th Amendment (1978)** ke baad National Emergency mein bhi suspend nahi kiye ja sakte.',
  ].join('\n');

  const boundary = enforceTopicBoundariesOnContent(
    'Right to Equality (Articles 14–18)',
    mixedText
  );

  // Articles 20 & 21 must NOT remain in the focused content for Articles 14–18
  assert.equal(boundary.focusedContent.includes('Articles 20 & 21'), false);
  assert.ok(boundary.focusedContent.includes('Article 14'));
  assert.ok(boundary.focusedContent.includes('Article 18'));
  // And must be preserved in separatedRelatedNotes
  assert.equal(boundary.separatedRelatedNotes.length, 1);
  assert.ok(boundary.separatedRelatedNotes[0].includes('Articles 20 & 21'));
});

test('deduplicateKeyPointsAgainstProse prevents repeating main explanation bullets in the revision summary', () => {
  const mainProse =
    '• **Part III (Articles 12–35)**: Known as the *Magna Carta of India*.\n• **Article 14**: Combines *Equality before Law* (UK) and *Equal Protection of Laws* (USA).';
  const candidates = [
    '**Part III (Articles 12–35)**: Known as the *Magna Carta of India*.',
    '**Article 14**: Combines *Equality before Law* (UK) and *Equal Protection of Laws* (USA).',
    'Sequence 14 to 18: Law (14) → Social Access (15) → Public Jobs (16) → Untouchability Ban (17) → Titles Ban (18).',
  ];

  const deduped = deduplicateKeyPointsAgainstProse(mainProse, candidates);
  assert.equal(deduped.length, 1);
  assert.ok(deduped[0].startsWith('Sequence 14 to 18:'));
});

test('Regression Benchmark: Right to Equality (Articles 14–18) unit in INITIAL_COACHING_KITS has rich blocks, comparison table, worked example, separated related provisions, and all 6 teaching depth modes', () => {
  const polityKit = INITIAL_COACHING_KITS.find((k) => k.id === 'kit-polity-02')!;
  const units = extractTopicWiseUnitsFromKit(polityKit);
  const equalityUnit = units.find((u) => u.topicTitle.includes('Right to Equality'))!;

  assert.ok(equalityUnit);
  // 1. Main body does not mix Articles 20 & 21 into Articles 14–18
  assert.equal(equalityUnit.edithSimplifiedNotes.Hinglish.includes('Articles 20 & 21'), false);
  // 2. Related provisions cleanly hold the Articles 20 & 21 emergency rule
  assert.ok(equalityUnit.relatedProvisions.some((r) => r.includes('Articles 20 & 21')));
  // 3. Parse blocks and verify zero literal ** in rendered spans
  const blocks = parseAcademicMarkdownToBlocks(equalityUnit.edithSimplifiedNotes.Hinglish);
  assert.ok(blocks.length >= 2);
  const defBlock = blocks.find((b) => b.type === 'definitions');
  assert.ok(defBlock && defBlock.type === 'definitions' && defBlock.items.length >= 5);
  // 4. All 6 teaching depth modes exist and are non-empty
  for (const mode of [
    'quick_revision',
    'standard',
    'deep',
    'basics_first',
    'exam_focus',
    'interactive',
  ] as const) {
    assert.ok(equalityUnit.depthVariants.Hinglish[mode].length > 40);
    assert.ok(equalityUnit.depthVariants.English[mode].length > 40);
  }
  // 5. Worked example, comparison table, common mistake, and deduplicated summary are populated
  assert.ok(equalityUnit.comparisonTable && equalityUnit.comparisonTable.rows.length >= 3);
  assert.ok(equalityUnit.workedExample && equalityUnit.workedExample.steps.length >= 3);
  assert.ok(equalityUnit.commonMistake && equalityUnit.commonMistake.correction.length > 20);
  assert.ok(equalityUnit.conciseRevisionSummary.length >= 2);
});

test('Physics, Chemistry, and Biology NDA Subject Collections have full digital-textbook kits and accurately classify uploaded Bio/Phy/Chem notes', () => {
  // 1. Verify INITIAL_COACHING_KITS has dedicated Biology, Physics, and Chemistry kits
  const collections = arrangeNotesIntoNdaSyllabusCollections(INITIAL_COACHING_KITS);
  const bioCol = collections.find((c) => c.subject === 'Biology')!;
  const phyCol = collections.find((c) => c.subject === 'Physics')!;
  const chemCol = collections.find((c) => c.subject === 'Chemistry')!;

  assert.ok(bioCol && bioCol.totalKitsCount >= 1 && bioCol.totalTopicsCount >= 3);
  assert.ok(phyCol && phyCol.totalKitsCount >= 1 && phyCol.totalTopicsCount >= 3);
  assert.ok(chemCol && chemCol.totalKitsCount >= 1 && chemCol.totalTopicsCount >= 3);

  // 2. Verify underscore/hyphenated filename and text classification for Biology, Physics, and Chemistry
  const bioProposal = classifyCoachingMaterial({
    fileName: 'bio_notes_page1.jpg',
    rawText: 'Uploaded image class material: bio_notes_page1.jpg',
  });
  assert.equal(bioProposal.subject, 'Biology');

  const phyProposal = classifyCoachingMaterial({
    fileName: 'physics_optics_notes.pdf',
    rawText: 'Total internal reflection and myopia concave lens',
  });
  assert.equal(phyProposal.subject, 'Physics');

  const chemProposal = classifyCoachingMaterial({
    fileName: 'chem_redox_salts.pdf',
    rawText: 'Oxidation reduction baking soda plaster of paris',
  });
  assert.equal(chemProposal.subject, 'Chemistry');

  // 3. Verify reclassifyAndUpgradeSavedKits migrates a previously misclassified Biology upload while preserving Layer A photos
  const legacyMisclassifiedUpload = buildStructuredCoachingKitFromSource({
    id: 'kit-user-upload-1',
    title: 'Mathematics — Class Session Notes (2026-10-29)',
    rawText: 'Uploaded image class material: Screenshot_20261029.jpg',
    files: [
      {
        id: 'f-user-bio',
        name: 'Screenshot_20261029.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 95_000,
        kind: 'image',
        dataUrl: 'data:image/jpeg;base64,user_bio_photo',
        uploadedAt: new Date().toISOString(),
      },
    ],
  });

  const upgradedList = reclassifyAndUpgradeSavedKits([legacyMisclassifiedUpload]);
  assert.equal(upgradedList[0].classification.subject, 'Biology');
  assert.equal(upgradedList[0].layerA.files[0].dataUrl, 'data:image/jpeg;base64,user_bio_photo');
  const upgradedUnits = extractTopicWiseUnitsFromKit(upgradedList[0]);
  assert.ok(upgradedUnits[0].edithSimplifiedNotes.Hinglish.includes('Mitochondria'));
  assert.equal(upgradedUnits[0].originalPhotoDataUrl, 'data:image/jpeg;base64,user_bio_photo');
});




