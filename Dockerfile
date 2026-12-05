# 👩‍🍳 Stage 1: build the React page with Node
FROM node:22-slim AS page
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 🐍 Stage 2: the Python app (your old Dockerfile)
FROM python:3.11-slim
COPY --from=ghcr.io/astral-sh/uv:0.13.9 /uv /bin/
WORKDIR /app
COPY . .
RUN uv sync --frozen --no-dev
COPY --from=page /frontend/dist ./static
CMD ["uv", "run", "--no-dev", "fastapi", "run", "main.py"]