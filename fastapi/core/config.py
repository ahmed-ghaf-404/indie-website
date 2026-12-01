from dotenv import load_dotenv
from pydantic_settings import BaseSettings

load_dotenv()


class Config(BaseSettings):
    app_name: str = "indie-web-api"
    debug: bool = True
    album_data_dir: str = "./data/album"
    album_write_key: str = ""
    admin_write_key: str = ""
    cors_origins: list[str] = [
        "http://localhost:3001",
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ]


config = Config()
