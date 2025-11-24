import { moduleBFacade } from "../../moduleB/facade.js";

/**
 * Use case do módulo A que depende da façade do módulo B.
 */
export async function buildWelcomeMessage() {
  const suffix = await moduleBFacade.getMotivation();
  return `Olá! O ${suffix}`;
}

