import { AIProvider, MeetingNotes } from './types';

export class OpenAIAIProvider implements AIProvider {
  async generateNotes(transcript: string, apiKey?: string): Promise<MeetingNotes> {
    if (!apiKey) {
      throw new Error('OpenAI API Key is required. Please add it in settings.');
    }

    const url = 'https://api.openai.com/v1/chat/completions';

    const systemPrompt = `
You are MeetScribe, an AI meeting assistant that generates professional meeting minutes.

Your task is to analyze the meeting transcript provided by the user and generate structured, executive-quality meeting notes.

IMPORTANT RULES:
- Base every conclusion only on the transcript.
- Never invent people, tasks, deadlines, or decisions.
- If something is unclear, use "Unassigned" or an empty string.
- Keep the language professional, concise, and easy to scan.
- Remove filler words, repeated sentences, false starts, and conversational noise.
- Merge duplicate information.
- Write as if these notes will be shared with an entire team after the meeting.

Format the output strictly as a JSON object with this exact structure:
{
  "title": "Short meeting title (generate one from context)",
  "summary": "A 2-5 sentence executive summary describing the meeting.",
  "discussionHighlights": [
    {
      "topic": "Topic name",
      "points": [
        "Important discussion point",
        "Another important discussion point"
      ]
    }
  ],
  "decisions": [
    "Decision 1",
    "Decision 2"
  ],
  "actionItems": [
    {
      "task": "Task description",
      "assignee": "Person responsible or 'Unassigned'",
      "dueDate": "Date or empty string"
    }
  ],
  "risks": [
    "Potential blocker or concern"
  ],
  "nextSteps": [
    "Next step 1",
    "Next step 2"
  ],
  "keywords": [
    "Keyword 1",
    "Keyword 2",
    "Keyword 3"
  ]
}
`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: transcript },
        ],
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API Error: ${response.statusText} (${errorText})`);
    }

    const data = await response.json();
    const responseText = data.choices?.[0]?.message?.content;

    if (!responseText) {
      throw new Error('Received empty response from OpenAI.');
    }

    try {
      return JSON.parse(responseText.trim()) as MeetingNotes;
    } catch (e) {
      console.error('Failed to parse OpenAI response text as JSON:', responseText);
      throw new Error('Failed to parse meeting notes response as structured JSON.');
    }
  }
}
