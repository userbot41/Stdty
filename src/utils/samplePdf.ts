/**
 * Generates a valid, multi-page sample PDF in memory so users can test
 * stdty's real PDF-to-webpage conversion pipeline with one click.
 */
function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function buildPageStream(commands: string[]): string {
  return commands.join('\n');
}

export function createSampleNotesPdfFile(): File {
  const page1Stream = buildPageStream([
    'BT',
    '/F1 24 Tf',
    '72 730 Td',
    `(${escapePdfText('Cognitive Psychology: Memory & Learning')}) Tj`,
    '/F1 11 Tf',
    '0 -28 Td',
    `(${escapePdfText('Course Notes - Week 4 Summary')}) Tj`,
    '/F1 17 Tf',
    '0 -36 Td',
    `(${escapePdfText('1. The Three Stages of Memory')}) Tj`,
    '/F1 11 Tf',
    '0 -22 Td',
    `(${escapePdfText('Human memory is commonly modeled as three interconnected stages that transform')}) Tj`,
    '0 -16 Td',
    `(${escapePdfText('fleeting sensory input into durable long-term knowledge.')}) Tj`,
    '0 -24 Td',
    `(${escapePdfText('- Sensory Memory: Holds raw visual and auditory impressions for under 2 seconds.')}) Tj`,
    '0 -18 Td',
    `(${escapePdfText('- Working Memory: Actively manipulates 4 to 7 chunks of information in real time.')}) Tj`,
    '0 -18 Td',
    `(${escapePdfText('- Long-Term Memory: Stores semantic facts, episodic events, and motor skills.')}) Tj`,
    '0 -28 Td',
    `(${escapePdfText('Definition: Consolidation is the neural process by which fragile short-term')}) Tj`,
    '0 -16 Td',
    `(${escapePdfText('memories stabilize into durable cortical networks during sleep and rest.')}) Tj`,
    '/F1 14 Tf',
    '0 -32 Td',
    `(${escapePdfText('Encoding Strategies')}) Tj`,
    '/F1 11 Tf',
    '0 -20 Td',
    `(${escapePdfText('1. Elaborative rehearsal connects new concepts to existing mental schemas.')}) Tj`,
    '0 -18 Td',
    `(${escapePdfText('2. Dual coding pairs verbal explanations with visual diagrams.')}) Tj`,
    '0 -18 Td',
    `(${escapePdfText('3. Chunking groups individual items into meaningful higher-order units.')}) Tj`,
    'ET',
  ]);

  const page2Stream = buildPageStream([
    'BT',
    '/F1 17 Tf',
    '72 730 Td',
    `(${escapePdfText('2. Retrieval Practice & Spaced Repetition')}) Tj`,
    '/F1 11 Tf',
    '0 -24 Td',
    `(${escapePdfText('Passive rereading creates an illusion of competence because familiar text feels')}) Tj`,
    '0 -16 Td',
    `(${escapePdfText('easy to process. Active recall forces the brain to reconstruct pathways.')}) Tj`,
    '0 -26 Td',
    `(${escapePdfText('Key Takeaway: Testing yourself before you feel ready strengthens recall far')}) Tj`,
    '0 -16 Td',
    `(${escapePdfText('more effectively than highlighting or copying notes verbatim.')}) Tj`,
    '/F1 14 Tf',
    '0 -32 Td',
    `(${escapePdfText('Recommended Review Intervals')}) Tj`,
    '/F1 11 Tf',
    '0 -20 Td',
    `(${escapePdfText('- Day 1: Initial active recall session immediately after lecture.')}) Tj`,
    '0 -18 Td',
    `(${escapePdfText('- Day 3: Second retrieval pass focusing on missed concepts.')}) Tj`,
    '0 -18 Td',
    `(${escapePdfText('- Day 7: Mixed practice across related topics (interleaving).')}) Tj`,
    '0 -18 Td',
    `(${escapePdfText('- Day 21: Final spaced check to lock in long-term retention.')}) Tj`,
    'ET',
  ]);

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 7 0 R >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `6 0 obj\n<< /Length ${page1Stream.length} >>\nstream\n${page1Stream}\nendstream\nendobj\n`,
    `7 0 obj\n<< /Length ${page2Stream.length} >>\nstream\n${page2Stream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new File([pdf], 'cognitive-psychology-notes.pdf', {
    type: 'application/pdf',
  });
}
