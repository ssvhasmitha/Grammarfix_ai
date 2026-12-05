
import { createClient } from "@supabase/supabase-js";

type LanguageToolMatch = {
  message: string;
  offset: number;
  length: number;
  replacements: { value: string }[];
  rule?: {
    category?: {
      name?: string;
    };
  };
};

export async function POST(request: Request) {
  try {
    // Read the request body once
    const body = await request.json();
    const originalText = body?.text;

    if (
      typeof originalText !== "string" ||
      !originalText.trim()
    ) {
      return Response.json(
        { error: "Please enter some text to correct." },
        { status: 400 }
      );
    }

    if (originalText.length > 20000) {
      return Response.json(
        { error: "Maximum 20,000 characters allowed." },
        { status: 400 }
      );
    }

    // Get Supabase credentials
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SECRET_KEY ||
      process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase environment variables are missing.");
    }

    // Send text to LanguageTool
    const formData = new URLSearchParams();
    formData.append("text", originalText);
    formData.append("language", "en-US");

    const languageToolResponse = await fetch(
      "https://api.languagetool.org/v2/check",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      }
    );

    if (!languageToolResponse.ok) {
      throw new Error(
        `LanguageTool request failed: ${languageToolResponse.status}`
      );
    }

    const responseText = await languageToolResponse.text();

    if (!responseText) {
      throw new Error("LanguageTool returned an empty response.");
    }

    let languageToolData;

    try {
      languageToolData = JSON.parse(responseText);
    } catch {
      throw new Error("LanguageTool returned an invalid response.");
    }

    const matches: LanguageToolMatch[] = Array.isArray(
      languageToolData.matches
    )
      ? languageToolData.matches
      : [];

    // Apply corrections from the end to preserve character offsets
    let correctedText = originalText;

    const sortedMatches = [...matches].sort(
      (a, b) => b.offset - a.offset
    );

    for (const match of sortedMatches) {
      const replacement = match.replacements?.[0]?.value;

      if (
        typeof replacement === "string" &&
        Number.isInteger(match.offset) &&
        Number.isInteger(match.length) &&
        match.offset >= 0 &&
        match.length >= 0 &&
        match.offset + match.length <= correctedText.length
      ) {
        correctedText =
          correctedText.substring(0, match.offset) +
          replacement +
          correctedText.substring(match.offset + match.length);
      }
    }

    // Save the correction to Supabase
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: savedRecord, error: databaseError } = await supabase
      .from("grammar_history")
      .insert({
        original_text: originalText,
        corrected_text: correctedText,
        total_mistakes: matches.length,
      })
      .select()
      .single();

    if (databaseError) {
      console.error("Supabase error:", databaseError.message);
      throw new Error("Could not save the correction to Supabase.");
    }

    return Response.json({
      success: true,
      originalText,
      correctedText,
      matches,
      totalMistakes: matches.length,
      savedRecord,
    });
  } catch (error) {
    console.error("Correction API error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "An unexpected server error occurred.";

    return Response.json(
      { error: message },
      { status: 500 }
    );
  }
}
