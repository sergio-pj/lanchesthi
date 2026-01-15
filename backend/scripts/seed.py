import sys
import os
from sqlmodel import Session

# Garantir que o diretório pai (backend/) esteja no sys.path para importar o pacote `app`
THIS_DIR = os.path.dirname(__file__)
PROJECT_ROOT = os.path.abspath(os.path.join(THIS_DIR, ".."))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from app.database import engine, create_db_and_tables
from app.models import Product


def seed():
    create_db_and_tables()
    with Session(engine) as session:
        p1 = Product(name="Bolo de Chocolate", price=25.0, quantity=10, alert_threshold=3)
        p2 = Product(name="Coxinha", price=5.0, quantity=50, alert_threshold=10)
        p3 = Product(name="Pão de Queijo", price=3.5, quantity=40, alert_threshold=10)
        session.add_all([p1, p2, p3])
        session.commit()
        print("Seed concluído: produtos adicionados")


if __name__ == '__main__':
    seed()
