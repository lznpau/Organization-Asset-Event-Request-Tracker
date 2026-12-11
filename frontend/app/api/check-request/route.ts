import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({}); // Uses process.env.GEMINI_API_KEY

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { equipment, organization, date, returnDate, quantity, purpose, remarks } = body;

    const prompt = `
You are an assistant for a student organization asset & event request tracker.
Review this request and return:
1. "summary": one concise sentence for an admin (mentioning org, item, quantity, and date).
2. "flags": short strings flagging missing or risky details (e.g., vague purpose, missing/tight return date, high quantity, missing proof/remarks). Return [] if everything looks clear.

Request details:
- Equipment: ${equipment || "Not specified"}
- Organization: ${organization || "Not specified"}
- Needed Date: ${date || "Not specified"}
- Return Date: ${returnDate || "Not specified"}
- Quantity: ${quantity ?? "Not specified"}
- Purpose: ${purpose || "Not specified"}
- Remarks: ${remarks || "None"}
`.trim();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            flags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["summary", "flags"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return NextResponse.json({
      summary: parsed.summary || "Request ready for admin review.",
      flags: Array.isArray(parsed.flags) ? parsed.flags : [],
    });
  } catch (err) {
    console.error("AI check error:", err);
    return NextResponse.json(
      { error: "Could not run AI request check right now." },
      { status: 500 }
    );
  }
}