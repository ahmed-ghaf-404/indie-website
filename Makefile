freeze:
	fastapi/venv/bin/python -m pip freeze > fastapi/requirements.txt
	echo "requirements.txt updated"

install:
	fastapi/venv/bin/python -m pip install -r fastapi/requirements.txt

# Up Docker Compose
up:
	podman compose up -d

up build:
	podman compose up -d --build

# Down Docker Compose
down:
	podman compose down

# backup db
backup db:
	mv fastapi/db/web.db fastapi/db/web.db.bk

recompose frontend:
	docker-compose up -d --build react-app
