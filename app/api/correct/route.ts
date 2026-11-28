
export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    if (!text || typeof text !== "string" || !text.trim()) {
      return Response.json(
        { error: "Please enter some text." },
        { status: 400 }
      );
    }

    if (text.length > 20000) {
      return Response.json(
        { error: "Maximum 20,000 characters allowed." },
        { status: 400 }
      );
    }

    const params = new URLSearchParams();
    params.append("text", text);
    params.append("language", "en-US");

    const response = await fetch(
      "https://api.languagetool.org/v2/check",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      }
    );

    if (!response.ok) {
      throw new Error("Grammar service unavailable.");
    }

    const data = await response.json();

    let correctedText = text;

    const matches = [...data.matches].sort(
      (a: { offset: number }, b: { offset: number }) =>
        b.offset - a.offset
    );

    for (const match of matches) {
      if (!match.replacements || match.replacements.length === 0) {
        continue;
      }

      const replacement = match.replacements[0].value;

      correctedText =
        correctedText.slice(0, match.offset) +
        replacement +
        correctedText.slice(match.offset + match.length);
    }

    return Response.json({
      correctedText,
      matches: data.matches,
      totalMistakes: data.matches.length,
    });

  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "Unable to correct text. Please try again." },
      { status: 500 }
    );
  }
}

