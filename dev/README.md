# Pasta `dev/` — demos e previews

Esta pasta contém versões de demonstração que você pode abrir localmente sem precisar instalar dependências.

Arquivos principais:
- `preview.html` — versão em React via CDN (útil para testar o SPA rapidamente sem npm).
- `caixa.html` — versão estática HTML/CSS/JS da tela **Caixa** (usa `caixa.css` e `caixa.js`).
- `caixa.css`, `caixa.js` — estilos e lógica para `caixa.html`.

Como abrir (Windows):

- Pelo Explorer: dê duplo-clique no arquivo desejado (`preview.html` ou `caixa.html`).
- Pelo PowerShell (abre no navegador padrão):

```powershell
start dev\preview.html
# ou
start dev\caixa.html
```

Notas:
- Estas páginas são apenas demos/mocks; não salvam dados no backend.
- Se quiser rodar o frontend completo (mais funcionalidades), veja `frontend/README.md` — isso requer `node`/`npm`.
- O backend está em `backend/` e usa Python; veja `backend/README.md` para instruções de criação de virtualenv e execução.

Se quiser que eu mova outras demos para cá, ou gere versões estáticas adicionais (`historico`, `estoque`, `fluxo`), diga qual devo criar a seguir.
