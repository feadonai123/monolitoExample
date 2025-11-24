# Arquitetura Modular Monolítica

Documentação da arquitetura de Monólito Modular onde cada módulo é completamente isolado, comunica-se por façades e pode expor seu próprio servidor sob demanda.

## Prioridades da abordagem

- Simplicidade operacional  
- Boundaries claros entre domínios  
- Zero boilerplate de DI (sem factories)  
- Baixo acoplamento entre domínios  
- Alto isolamento modular  

## 1. Princípios Fundamentais

### 1.1 Modularidade forte (bounded contexts)

Cada módulo é um domínio autônomo que contém:

- `facade` (API pública)
- `usecases/`
- `repositories/`
- `gateways/`
- `controllers/`
- `server.ts` (opcional)

**Regra:** nada além da façade pode ser importado por outros módulos.

### 1.2 Comunicação exclusiva via façade

Um módulo nunca importa diretamente:

- use cases de outro módulo  
- repositories de outro módulo  
- gateways de outro módulo  
- controllers de outro módulo  

Exemplos permitidos:

- `orders → users/facade`
- `billing → users/facade`

### 1.3 Sem DI ou factories

Use cases, repositories e gateways são importados diretamente. Exemplo:

```
import { userRepository } from "../repositories/userRepository"
```

**Benefícios**

- Menos boilerplate e complexidade
- Menos dependência de frameworks

**Trade-offs**

- Testes unitários menos isolados
- Mocking depende de `jest.mock`
- Acoplamento interno maior (aceitável pela simplicidade operacional)

### 1.4 Servidor por módulo (opcional)

Quando necessário, executar com:

- `npm run users`
- `npm run billing`

Usos típicos:

- Endpoints internos isolados  
- Webhooks externos  
- Workers HTTP  
- Integrações com APIs de terceiros  

## 2. Estrutura Geral

```
/shared
  prisma/    # conexão e schema comum
  utils/     # utilidades simples
  logs/      # logger transversal

/modules
  users/
    facade.ts
    usecases/
      createUser.ts
      getUser.ts
    repositories/
      userRepository.ts
    gateways/
      authGateway.ts
    controllers/
      userController.ts
    server.ts         # opcional

  billing/
    facade.ts
    usecases/
    repositories/
    gateways/
      qitechGateway.ts
    controllers/
```

## 3. Papéis das Camadas

### 3.1 Use cases

- Implementam regra de negócio  
- Importam repositories/gateways diretamente  
- Sem camadas intermediárias  
- Independentes de framework web  

Exemplo:

```
import { userRepository } from "../repositories/userRepository"
import { qitechGateway } from "../gateways/qitechGateway"

export async function createBilling(input) {
  const user = await userRepository.find(input.userId)
  return qitechGateway.createCharge(user, input.amount)
}
```

### 3.2 Repositories

- Acesso direto ao banco via Prisma  
- Exclusivos do módulo  
- Consumidos diretamente pelos use cases  

**Proibido:** `moduleA/usecase → moduleB/repository` (❌)

### 3.3 Gateways

- Boundary oficial para integrações externas (QiTech, Stripe, e-mail, SMS, notificações, etc.)  
- Nenhum módulo faz `fetch` direto; sempre usa o gateway  

Exemplo:

```
export const qitechGateway = {
  createCharge: async (user, amount) => {
    // chamada HTTP real
  },
}
```

### 3.4 Controllers

- Recebem requisições HTTP e validam input  
- Chamam use cases do próprio módulo  
- Chamam façades de outros módulos (nunca use cases externos)  

Fluxos:

- **Dentro do módulo:** `controller → useCase`
- **Entre módulos:** `controller(A) → facade(B) → useCases(B)`

### 3.5 Façade

- API pública do módulo  
- Exponibiliza somente o necessário para outros domínios  

```
import { createUser } from "./usecases/createUser"
import { getUser } from "./usecases/getUser"

export const userFacade = {
  createUser,
  getUser,
}
```

**Não pode:**

- Conter lógica de negócio  
- Virar um God Object  
- Conhecer detalhes internos de outros módulos  

## 4. Módulos Transversais (`/shared`)

Reservado para infraestrutura e utilidades (nunca regra de negócio):

- Logger compartilhado  
- Handlers de erro  
- Utilidades genéricas  
- Conexão Prisma  
- Middlewares HTTP reutilizáveis  

## 5. Fluxos de Execução

- **Fluxo interno:** `HTTP → controller → useCase → repository/gateway`  
- **Entre módulos:** `HTTP → controller(A) → facade(B) → useCase → repository/gateway`  
- **Serviços externos:** `useCase → gateway → API externa`  

## 6. Projeto de exemplo neste repositório

Este repo acompanha um exemplo prático com dois módulos:

- `modules/moduleB`: fornece o método `moduleBFacade.getMotivation`, que retorna uma mensagem pronta.  
- `modules/moduleA`: expõe um servidor HTTP (`npm run moduleA:server`) cujo controller chama o use case `buildWelcomeMessage`, que por sua vez consome a façade de `moduleB`.  

Fluxo demonstrado:

```
HTTP /greet → controller (moduleA) → useCase (moduleA) → facade (moduleB) → useCase (moduleB)
```

Envie uma requisição para `http://localhost:3333/greet?name=Alice` após iniciar o servidor para ver a resposta integrada.