# Lanchonete - Backend MVP

Rápido scaffold em FastAPI + SQLite para o MVP da mini-lanchonete.

Instalação (Windows):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Rodar localmente:

```powershell
cd backend
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Endpoints úteis:
- `GET /products/` - lista produtos
- `POST /products/` - cria produto
- `POST /sales/` - registra venda (body com `items` e `payment_method`)
- `GET /cash/?date=YYYY-MM-DD` - resumo do caixa
- `POST /flow/` - registrar fluxo de clientes

Arquivo de dados: `backend/data.db` (criado automaticamente)
