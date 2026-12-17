// Loaded exclusively by the HTTP integration fixture. Never contact a provider.
globalThis.fetch = async (url, options) => {
  if (url !== "https://api.groq.com/openai/v1/chat/completions" ||
      options.headers.Authorization !== "Bearer test-only-key")
    throw Error("Unexpected outbound request in mock provider");
  const body = JSON.parse(options.body);
  const description = body.messages[1].content;
  const line = {
    model: "gpt-6.2-sol", requests: 30000, input: 1000, output: 250,
    task: "chat", quality: "good enough is fine", prefix: 0, batch: 0,
  };
  if (description === "fixture: provider error")
    return new Response("private provider error", { status: 500 });
  const result = description === "fixture: manual"
    ? { status: "manual", lines: [], inferred: [] }
    : { status: "ok", lines: [description === "fixture: invalid" ? { ...line, input: -1 } : line],
        inferred: [["requests", "input", "output", "quality", "prefix", "batch"]] };
  return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(result) } }] });
};
