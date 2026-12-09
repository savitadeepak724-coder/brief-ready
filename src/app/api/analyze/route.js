import { NextResponse } from "next/server";
import { analyzeClientRequest, verifyQuoteInSource } from "@/lib/workspaceData";

export async function POST(request) {
  try {
    const body = await request.json();
    const rawMessage = typeof body?.message === "string" ? body.message.trim() : "";

    if (!rawMessage) {
      return NextResponse.json(
        { error: "Please paste a client project request before analyzing." },
        { status: 400 }
      );
    }

    if (rawMessage.length > 12000) {
      return NextResponse.json(
        { error: "Pasted message is too long (max 12,000 characters)." },
        { status: 400 }
      );
    }

    const analysis = analyzeClientRequest(rawMessage);

    // Server-side Quote-Verification Guard: never allow fabricated quotes
    const verifiedCards = analysis.cards.map((card) => {
      if (!card.rawPhrase) return card;
      const exists = verifyQuoteInSource(rawMessage, card.rawPhrase);
      return exists
        ? card
        : {
            ...card,
            quote: "Not mentioned verbatim in client message",
            rawPhrase: "",
            quoteVerified: false,
            state: card.state === "approved" ? "not_approved" : card.state,
          };
    });

    return NextResponse.json({
      ...analysis,
      cards: verifiedCards,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to analyze the pasted request." },
      { status: 500 }
    );
  }
}
