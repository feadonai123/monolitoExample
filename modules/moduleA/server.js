import http from "node:http";
import { greetingController } from "./controllers/greetingController.js";
import { logger } from "../../shared/logger.js";

export function startModuleAServer(port = 3333) {
  const server = http.createServer((req, res) => {
    if (req.url?.startsWith("/greet")) {
      greetingController(req, res).catch((error) => {
        logger.info("Erro no controller do módulo A", { error });
        res.writeHead(500);
        res.end("Erro interno");
      });
      return;
    }

    res.writeHead(404);
    res.end("Not found");
  });

  server.listen(port, () => {
    logger.info(`Servidor do módulo A ativo em http://localhost:${port}`);
  });

  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startModuleAServer();
}

