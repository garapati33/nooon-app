// app/api/scrape/route.ts

import { NextRequest, NextResponse } from "next/server";

const ASSISTANT_ID = "asst_yjo9UZU0wc5JzUOiJ2ANTEr3";
const OPENAI_KEY = process.env.OPENAI_KEY;

interface HotelInfo {
  name: string;
  email: string | null;
  phone_number: string | null;
  address: string;
  city: string;
  state: string;
  country: string;
  ratings: number | null;
  photos: string[];
  description: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, url } = body;

    if (!OPENAI_KEY) {
      return NextResponse.json({ error: "Missing OpenAI API key" }, { status: 500 });
    }

    // Create thread
    const threadRes = await fetch("https://api.openai.com/v1/threads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "OpenAI-Beta": "assistants=v2",
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
    });
    const thread = await threadRes.json();
    const threadId = thread.id;
    console.log("Created thread:", threadId);

    // Send message
    await fetch(`https://api.openai.com/v1/threads/${threadId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "OpenAI-Beta": "assistants=v2",
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({
        role: "user",
        content: `Scrape hotel data from the following website. This is the hotel name: ${name}. Scrape this URL: ${url} and return a JSON object with these fields: name, email, phone_number, address, city, state, country, ratings, photos, description.`,
      }),
    });

    // Run assistant
    const runRes = await fetch(`https://api.openai.com/v1/threads/${threadId}/runs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "OpenAI-Beta": "assistants=v2",
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({ assistant_id: ASSISTANT_ID }),
    });
    const run = await runRes.json();
    const runId = run.id;

    // Poll for completion
    let status = run.status;
    let attempts = 0;
    const maxAttempts = 15;

    while (status !== "completed" && status !== "failed" && attempts < maxAttempts) {
      await new Promise(res => setTimeout(res, 2000));
      attempts++;

      const statusRes = await fetch(`https://api.openai.com/v1/threads/${threadId}/runs/${runId}`, {
        headers: {
          Authorization: `Bearer ${OPENAI_KEY}`,
          "OpenAI-Beta": "assistants=v2",
        },
      });
      const statusData = await statusRes.json();
      status = statusData.status;
    }

    if (status === "failed" || attempts >= maxAttempts) {
      return NextResponse.json({ error: "Assistant run failed or timed out" }, { status: 500 });
    }

    // Get messages
    const messagesRes = await fetch(`https://api.openai.com/v1/threads/${threadId}/messages`, {
      headers: {
        Authorization: `Bearer ${OPENAI_KEY}`,
        "OpenAI-Beta": "assistants=v2",
      },
    });

    const messages = await messagesRes.json();
    const content = messages.data?.[0]?.content?.[0]?.text?.value;

    try {
      const hotelData: HotelInfo = JSON.parse(content);
      return NextResponse.json(hotelData);
    } catch (err) {
      return NextResponse.json({ error: "Failed to parse hotel data" }, { status: 500 });
    }
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
