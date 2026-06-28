import os
from logging.config import fileConfig

from alembic import command
from alembic.config import Config


def run_upgrade_head():
    base_dir = os.path.dirname(__file__)
    alembic_ini = os.path.join(base_dir, 'alembic.ini')
    cfg = Config(alembic_ini)
    # alembic env.py will pick up DATABASE_URL from our env
    command.upgrade(cfg, 'head')


if __name__ == '__main__':
    print('Running Alembic upgrade to head...')
    run_upgrade_head()
    print('Migrations applied (if any).')
