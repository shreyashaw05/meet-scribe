import { MeetingNotes } from '../lib/ai/types';
import { STTTranscriptSegment } from '../lib/stt/types';

interface MeetingData {
  title: string;
  date: string;
  duration: string;
  notes: MeetingNotes | null;
  transcript: STTTranscriptSegment[];
}

export function convertToMarkdown(meeting: MeetingData): string {
  // Use AI-generated title if available, otherwise fallback to session title
  const finalTitle = meeting.notes?.title || meeting.title;

  let md = `# ${finalTitle}\n\n`;
  md += `* **Date:** ${meeting.date}\n`;
  md += `* **Duration:** ${meeting.duration}\n`;

  if (meeting.notes) {
    const { summary, discussionHighlights, decisions, actionItems, risks, nextSteps, keywords } = meeting.notes;

    if (keywords && keywords.length > 0) {
      md += `* **Keywords:** ${keywords.map(k => `\`${k}\``).join(', ')}\n`;
    }
    md += `\n`;

    md += `## Executive Summary\n\n${summary}\n\n`;

    if (discussionHighlights && discussionHighlights.length > 0) {
      md += `## Discussion Highlights\n\n`;
      discussionHighlights.forEach((highlight) => {
        md += `### ${highlight.topic}\n`;
        highlight.points.forEach((pt) => {
          md += `- ${pt}\n`;
        });
        md += `\n`;
      });
    }

    if (decisions && decisions.length > 0) {
      md += `## Key Decisions\n\n`;
      decisions.forEach((dec) => {
        md += `- ${dec}\n`;
      });
      md += `\n`;
    }

    if (actionItems && actionItems.length > 0) {
      md += `## Action Items\n\n`;
      md += `| Action Item | Assignee | Due Date |\n`;
      md += `| :--- | :--- | :--- |\n`;
      actionItems.forEach((item) => {
        const assignee = item.assignee || 'Unassigned';
        const dueDate = item.dueDate || 'N/A';
        md += `| ${item.task} | **${assignee}** | ${dueDate} |\n`;
      });
      md += `\n`;
    }

    if (risks && risks.length > 0) {
      md += `## Blockers & Risks\n\n`;
      risks.forEach((risk) => {
        md += `- ${risk}\n`;
      });
      md += `\n`;
    }

    if (nextSteps && nextSteps.length > 0) {
      md += `## Next Steps\n\n`;
      nextSteps.forEach((step) => {
        md += `- ${step}\n`;
      });
      md += `\n`;
    }
  } else {
    md += `\n*Note: AI Meeting Notes were not generated for this session.*\n\n`;
  }

  if (meeting.transcript && meeting.transcript.length > 0) {
    md += `## Meeting Transcript\n\n`;
    meeting.transcript.forEach((seg) => {
      md += `**[${seg.timestamp}] ${seg.speaker}:** ${seg.text}\n\n`;
    });
  }

  return md;
}
