import { AIProvider, MeetingNotes } from './types';

export class GeminiAIProvider implements AIProvider {
  async generateNotes(transcript: string, apiKey?: string): Promise<MeetingNotes> {
    if (!apiKey) {
      throw new Error('Gemini API Key is required. Please add it in settings.');
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const prompt = `
You are MeetScribe, an AI meeting assistant that generates professional meeting minutes.

Your task is to analyze the following meeting transcript and generate structured, executive-quality meeting notes.

IMPORTANT RULES:
- Base every conclusion only on the transcript.
- Never invent people, tasks, deadlines, or decisions.
- If something is unclear, use "Unassigned" or an empty string.
- Keep the language professional, concise, and easy to scan.
- Remove filler words, repeated sentences, false starts, and conversational noise.
- Merge duplicate information.
- Write as if these notes will be shared with an entire team after the meeting.

Transcript:
${transcript}
`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              title: {
                type: 'STRING',
                description: 'Short meeting title (generate one from context)',
              },
              summary: {
                type: 'STRING',
                description: 'A 2-5 sentence executive summary describing the meeting.',
              },
              discussionHighlights: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    topic: { type: 'STRING', description: 'Topic name' },
                    points: {
                      type: 'ARRAY',
                      items: { type: 'STRING', description: 'Important discussion point' },
                    },
                  },
                  required: ['topic', 'points'],
                },
              },
              decisions: {
                type: 'ARRAY',
                items: { type: 'STRING', description: 'Explicit decisions made' },
              },
              actionItems: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    task: { type: 'STRING', description: 'Task description' },
                    assignee: { type: 'STRING', description: "Person responsible or 'Unassigned'" },
                    dueDate: { type: 'STRING', description: 'Due date or empty string' },
                  },
                  required: ['task', 'assignee', 'dueDate'],
                },
              },
              risks: {
                type: 'ARRAY',
                items: { type: 'STRING', description: 'Potential blocker, concern, or dependency' },
              },
              nextSteps: {
                type: 'ARRAY',
                items: { type: 'STRING', description: 'Immediate follow-up activity' },
              },
              keywords: {
                type: 'ARRAY',
                items: { type: 'STRING', description: 'Important keyword describing the meeting' },
              },
            },
            required: [
              'title',
              'summary',
              'discussionHighlights',
              'decisions',
              'actionItems',
              'risks',
              'nextSteps',
              'keywords',
            ],
          },
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API Error: ${response.statusText} (${errorText})`);
    }

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!responseText) {
      throw new Error('Received empty response from Gemini.');
    }

    try {
      return JSON.parse(responseText.trim()) as MeetingNotes;
    } catch (e) {
      console.error('Failed to parse Gemini response text as JSON:', responseText);
      throw new Error('Failed to parse meeting notes response as structured JSON.');
    }
  }
}
