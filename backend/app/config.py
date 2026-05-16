from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    science_database_url: str = "mysql+pymysql://root:root@127.0.0.1:3306/cosmo_learn?charset=utf8mb4"
    science_allowed_origins: str = "http://localhost:8080,http://127.0.0.1:8080"
    science_admin_token: str | None = None


settings = Settings()
