from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str
    secret_key: str
    jwt_algoritmo: str = "HS256"
    token_minutos: int = 480  # 8 horas: una jornada de trabajo

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()