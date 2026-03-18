freeze:
	fastapi/venv/bin/python -m pip freeze > fastapi/requirements.txt
	echo "requirements.txt updated"

install:
	fastapi/venv/bin/python -m pip install -r fastapi/requirements.txt

# Up Docker Compose
up:
	podman compose up -d

# Down Docker Compose
down:
	podman compose down
