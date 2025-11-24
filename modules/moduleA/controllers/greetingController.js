import { buildWelcomeMessage } from "../usecases/buildWelcomeMessage.js";

export async function greetingController(req, res) {
  const payload = await buildWelcomeMessage();
  res.status(200).json({ module: "A", message: payload });
}

