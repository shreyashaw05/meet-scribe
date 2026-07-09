import { AIProvider, MeetingNotes } from './types';

export class MockAIProvider implements AIProvider {
  async generateNotes(transcript: string): Promise<MeetingNotes> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const hasTasks = transcript.toLowerCase().includes('todo') || transcript.toLowerCase().includes('task');
    const hasDecisions = transcript.toLowerCase().includes('decide') || transcript.toLowerCase().includes('agree');

    return {
      title: "Sprint Sync & Extension Planning Session",
      summary: "During this session, the team finalized the client-side audio mixing flow for the Chrome sidebar extension. We addressed permissions constraints, designed a non-blocking permissions check, and structured the notes extraction pipeline.",
      discussionHighlights: [
        {
          topic: "Sidebar Microphone Capture Restrictions",
          points: [
            "Discussed Chrome's security limitation preventing permission infobars inside sidepanels.",
            "Agreed to request microphone permission gracefully and fallback to tab-only capture if denied.",
            "Noted that calling getUserMedia outside of a sidebar context resolves the blocking behavior."
          ]
        },
        {
          topic: "Web Audio Stream Merging Pipeline",
          points: [
            "Reviewed the AudioContext node architecture.",
            "Confirmed that tab media tracks and physical microphone inputs are mixed into a single MediaStream Destination.",
            "Verified that the mixed stream is fed directly to the Speech-to-Text WebSocket handler."
          ]
        }
      ],
      decisions: hasDecisions ? [
        "Use modern getDisplayMedia API instead of tabCapture options.",
        "Implement Gemini structured outputs (JSON schema) for meeting notes."
      ] : [
        "Finalized Side Panel recording structure."
      ],
      actionItems: hasTasks ? [
        { task: "Refactor useMeetingRecorder.ts to include the new meeting schema", assignee: "Ankit", dueDate: "Today" },
        { task: "Add discussionHighlights and risks cards to the React dashboard", assignee: "Developer", dueDate: "Tomorrow" }
      ] : [
        { task: "Test audio capture on YouTube and Google Meet tabs", assignee: "Unassigned", dueDate: "" }
      ],
      risks: [
        "Speech recognition accuracy degrades if multiple participants speak simultaneously without headsets.",
        "Chrome's getDisplayMedia dialog might not show a 'Share audio' checkbox on macOS under specific circumstances."
      ],
      nextSteps: [
        "Conduct user acceptance tests on meeting log exports (Markdown and PDF).",
        "Deploy beta version v0.1.0 to Chrome Web Store in developer mode."
      ],
      keywords: ["Chrome Extension", "getDisplayMedia", "AudioContext", "Gemini Notes", "Meeting Minutes"]
    };
  }
}
