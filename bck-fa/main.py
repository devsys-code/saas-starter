from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="FastAPI Backend", version="1.0.0")


class WelcomeResponse(BaseModel):
  message: str


@app.get("/")
def read_root() -> WelcomeResponse:
  return WelcomeResponse(message="¡Bienvenido a la API de FastAPI!")
