import html
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates

app = FastAPI()

templates = Jinja2Templates(directory="templates")


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})


@app.post("/api")
async def api(data: dict):
    # Sanitize input to prevent XSS before reflecting in response
    name = html.escape(str(data.get("name", "Guest")))
    return JSONResponse({"response": f"Hello {name}!"})


@app.get("/health")
def health():
    return {"status": "ok"}
