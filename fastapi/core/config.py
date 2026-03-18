from dotenv import load_dotenv
from pydantic_settings import BaseSettings

load_dotenv()

class Config(BaseSettings):
    app_name: str = "indie-web-api"
    debug: bool = True
    db_user: str = ""
    db_password: str = ""
    db_name: str = "web.db"

    @property
    def db_url(self):
        return f"sqlite:///./db/{self.db_name}"

config = Config()
