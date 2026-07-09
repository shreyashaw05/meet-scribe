import { jsPDF } from 'jspdf';
import { MeetingNotes } from '../lib/ai/types';
import { STTTranscriptSegment } from '../lib/stt/types';

interface MeetingData {
  title: string;
  date: string;
  duration: string;
  notes: MeetingNotes | null;
  transcript: STTTranscriptSegment[];
}

export function exportToPDF(meeting: MeetingData) {
  const doc = new jsPDF();
  let y = 20;
  const pageHeight = doc.internal.pageSize.height;
  const margin = 20;
  const contentWidth = 170; // 210 - (20 * 2)

  // Helper: check page bounds and auto-add new page
  const checkPageOverflow = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Determine final meeting title
  const finalTitle = meeting.notes?.title || meeting.title;

  // 1. Header Block
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(79, 70, 229); // Indigo color
  doc.text('MeetScribe Session Notes', margin, y);
  y += 12;

  // Metadata Subheader
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(113, 113, 122); // Zinc text
  doc.text(`Session: ${finalTitle}`, margin, y);
  y += 6;
  doc.text(`Date: ${meeting.date}   |   Duration: ${meeting.duration}`, margin, y);
  y += 6;

  // Keywords line
  if (meeting.notes?.keywords && meeting.notes.keywords.length > 0) {
    doc.text(`Keywords: ${meeting.notes.keywords.join(', ')}`, margin, y);
    y += 6;
  }
  y += 4;

  // Divider Line
  doc.setDrawColor(228, 228, 231);
  doc.line(margin, y, margin + contentWidth, y);
  y += 10;

  // 2. Summary
  if (meeting.notes?.summary) {
    checkPageOverflow(30);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(24, 24, 27);
    doc.text('Summary', margin, y);
    y += 8;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(63, 63, 70);
    const lines = doc.splitTextToSize(meeting.notes.summary, contentWidth);
    doc.text(lines, margin, y);
    y += (lines.length * 5) + 10;
  }

  // 3. Discussion Highlights
  if (meeting.notes?.discussionHighlights && meeting.notes.discussionHighlights.length > 0) {
    checkPageOverflow(30);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(24, 24, 27);
    doc.text('Discussion Highlights', margin, y);
    y += 8;

    meeting.notes.discussionHighlights.forEach((hl) => {
      // Print Topic subheader
      checkPageOverflow(15);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(79, 70, 229); // Indigo subheader for topic
      doc.text(hl.topic, margin, y);
      y += 5;

      // Print bullet points
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(63, 63, 70);
      hl.points.forEach((pt) => {
        const text = `•  ${pt}`;
        const lines = doc.splitTextToSize(text, contentWidth);
        checkPageOverflow(lines.length * 5);
        doc.text(lines, margin, y);
        y += (lines.length * 5) + 1;
      });
      y += 4; // Spacing between topics
    });
    y += 6;
  }

  // 4. Decisions
  if (meeting.notes?.decisions && meeting.notes.decisions.length > 0) {
    checkPageOverflow(25);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(24, 24, 27);
    doc.text('Key Decisions', margin, y);
    y += 8;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(63, 63, 70);
    meeting.notes.decisions.forEach((dec) => {
      const text = `•  ${dec}`;
      const lines = doc.splitTextToSize(text, contentWidth);
      checkPageOverflow(lines.length * 5);
      doc.text(lines, margin, y);
      y += (lines.length * 5) + 1;
    });
    y += 10;
  }

  // 5. Action Items
  if (meeting.notes?.actionItems && meeting.notes.actionItems.length > 0) {
    checkPageOverflow(30);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(24, 24, 27);
    doc.text('Action Items', margin, y);
    y += 8;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(63, 63, 70);
    meeting.notes.actionItems.forEach((item) => {
      const assignee = item.assignee || 'Unassigned';
      const dueDate = item.dueDate ? ` (Due: ${item.dueDate})` : '';
      const text = `[ ]  ${item.task} [Assignee: ${assignee}${dueDate}]`;
      const lines = doc.splitTextToSize(text, contentWidth);
      checkPageOverflow(lines.length * 5);
      doc.text(lines, margin, y);
      y += (lines.length * 5) + 1.5;
    });
    y += 10;
  }

  // 6. Risks & Blockers
  if (meeting.notes?.risks && meeting.notes.risks.length > 0) {
    checkPageOverflow(25);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(24, 24, 27);
    doc.text('Blockers & Risks', margin, y);
    y += 8;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(63, 63, 70);
    meeting.notes.risks.forEach((risk) => {
      const text = `•  ${risk}`;
      const lines = doc.splitTextToSize(text, contentWidth);
      checkPageOverflow(lines.length * 5);
      doc.text(lines, margin, y);
      y += (lines.length * 5) + 1;
    });
    y += 10;
  }

  // 7. Next Steps
  if (meeting.notes?.nextSteps && meeting.notes.nextSteps.length > 0) {
    checkPageOverflow(25);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(24, 24, 27);
    doc.text('Next Steps', margin, y);
    y += 8;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(63, 63, 70);
    meeting.notes.nextSteps.forEach((step) => {
      const text = `•  ${step}`;
      const lines = doc.splitTextToSize(text, contentWidth);
      checkPageOverflow(lines.length * 5);
      doc.text(lines, margin, y);
      y += (lines.length * 5) + 1;
    });
    y += 10;
  }

  // 8. Transcript Log
  if (meeting.transcript && meeting.transcript.length > 0) {
    checkPageOverflow(30);
    doc.setDrawColor(228, 228, 231);
    doc.line(margin, y, margin + contentWidth, y);
    y += 10;

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(24, 24, 27);
    doc.text('Transcript Log', margin, y);
    y += 8;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(82, 82, 91); // Zinc color
    
    meeting.transcript.forEach((seg) => {
      const label = `[${seg.timestamp}] ${seg.speaker}: `;
      const text = seg.text;
      
      const fullText = label + text;
      const lines = doc.splitTextToSize(fullText, contentWidth);
      
      checkPageOverflow(lines.length * 4.5);
      doc.text(lines, margin, y);
      y += (lines.length * 4.5) + 1.5;
    });
  }

  const filename = `${finalTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_notes.pdf`;
  doc.save(filename);
}
