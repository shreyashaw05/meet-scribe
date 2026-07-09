export interface MeetingNotes {
  title: string;
  summary: string;
  discussionHighlights: Array<{
    topic: string;
    points: string[];
  }>;
  decisions: string[];
  actionItems: Array<{
    task: string;
    assignee: string;
    dueDate: string;
  }>;
  risks: string[];
  nextSteps: string[];
  keywords: string[];
}

export interface AIProvider {
  generateNotes: (transcript: string, apiKey?: string) => Promise<MeetingNotes>;
}
