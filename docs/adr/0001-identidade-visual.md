# ADR 0001: Identidade visual

## Status

Aceita

## Contexto

O Routine Manager é de uso diário e também projeto de portfólio. A interface
precisa ser calma, legível e não competir com os dados do usuário.

## Decisão

- Personalidade: minimalista e discreta.
- Destaque: índigo, usado apenas em ação principal, item ativo, foco e progresso.
- Interface espaçosa (referência: Notion), com bordas finas em vez de sombras.
- Tokens centralizados em variáveis CSS (Shadcn + Tailwind v4), com tema claro e escuro.
- Componentes: Shadcn/UI (preset Nova), ícones Lucide, fonte Poppins (pesos 400, 500 e 600).

## Consequências

- Mudar a identidade exige editar um arquivo (globals.css).
- Disciplina de uso: o destaque não pode se espalhar.
- Contraste precisa ser verificado a cada alteração de cor.
