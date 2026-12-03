# D&D Campaign Manager

App para tocar campanhas de D&D 5e online: fichas de personagem, rolagem de dados compartilhada e ferramentas de mestre, tudo por campanha.

## Funcionalidades

- **Campanhas por código de convite.** Cada campanha tem um `inviteCode` único; quem cria vira `GM`, quem entra com o código vira `PLAYER`.
- **Ficha de personagem (D&D 5e).** Atributos, perícias com proficiência/expertise, ataques, espaços de magia, bônus de proficiência, inspiração — uma ficha por jogador por campanha.
- **Rolador de dados compartilhado.** Notação tipo `2d6+3`, `4d6kh3` (mantém os 3 maiores, pra gerar atributo), `/adv` e `/dis` (vantagem/desvantagem), rótulo opcional (`/r 2d8+5 Ataque`). Toda rolagem fica visível pra campanha inteira, com os dados individuais, os descartados e o total. Atualização por polling (busca rolagens novas desde o último timestamp), não websocket.
- **Notas de sessão** (o mestre registra, visíveis a todos os membros) **e notas pessoais** (privadas, por jogador).
- **Gestão de membros** da campanha, com papel de GM ou PLAYER.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Prisma + PostgreSQL
- NextAuth (credentials: e-mail/senha com bcrypt, sessão JWT)
- Tailwind CSS

## Como rodar localmente

Variáveis de ambiente (`.env`):

```
DATABASE_URL=postgresql://usuario:senha@host:5432/banco
NEXTAUTH_SECRET=uma-string-aleatoria-longa
NEXTAUTH_URL=http://localhost:3000
```

```bash
npm install
npm run db:push      # aplica o schema do Prisma no banco
npm run dev           # http://localhost:3000
```

`npm run build` já roda `prisma generate` antes do build do Next; `npm run start` roda `prisma db push` antes de subir em produção.
