globalThis.fetch = async (url, options) => {
  const body = JSON.parse(options.body);
  if (url !== "https://api.resend.com/emails" || options.headers.Authorization !== "Bearer fixture" ||
      !body.text.includes(process.env.APP_BASE_URL + "/r/") || body.to[0] !== "test@example.com")
    return new Response("private error", { status: 400 });
  return Response.json({ id: "fixture" });
};
