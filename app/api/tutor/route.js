import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { question, userProgress, weakAreas } = await req.json();

    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.MISTRAL_API_KEY}`
      },
      body: JSON.stringify({
        model: "mistral-tiny",
        messages: [
          {
            role: "user",
            content: `You are a helpful tutor for Internee.pk students. User's completed modules: ${userProgress?.join(", ") || "None"}. User's weak areas: ${weakAreas?.join(", ") || "None"}. Student asks: ${question} Provide a friendly, helpful response. Keep it short and simple.`
          }
        ]
      })
    });

    const data = await response.json();
    const reply = data.choices[0].message.content;

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ reply: "Sorry, I'm having trouble. Please try again." });
  }
}