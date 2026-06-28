import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY!);

export type Suggestion = {
  title: string;
  priority: "low" | "medium" | "high";
};

export async function suggestTasks(goal: string): Promise<Suggestion[]> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

  const prompt = `
Generate exactly 5 task suggestions for this goal:

"${goal}"

Return ONLY a JSON array.

Example:

[
  {
    "title": "Learn Python basics",
    "priority": "high"
  }
]

Priority must be: low, medium, or high.
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  try {
    const cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Gemini parse error:", error);

    return [
      {
        title: "Failed to generate tasks",
        priority: "low",
      },
    ];
  }
}

export async function summarizeNote(content: string): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

  const prompt = `
You are an AI assistant.

Summarize the following note.

Rules:
- Return ONLY the summary.
- Do NOT use markdown.
- Maximum 3 short sentences.
- Keep the important information.
- If the note is very short (1-2 words or a greeting), simply rewrite it in a clearer way instead of saying it is too short.
- Never answer "Text too short to summarise meaningfully."

Note:
"""
${content}
"""
`;

  try {
    const result = await model.generateContent(prompt);

    return result.response.text().trim();
  } catch (error) {
    console.error(error);
    return "Failed to generate summary.";
  }
}
