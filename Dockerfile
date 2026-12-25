FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    MPLCONFIGDIR=/tmp/matplotlib \
    DB_PATH=/tmp/history.db \
    CORS_ORIGINS=*

RUN useradd -m -u 1000 user
WORKDIR /app

# Install system libraries needed by OpenMP/XGBoost/Matplotlib/Pillow
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --upgrade pip && pip install -r requirements.txt

COPY --chown=user:user app.py ./
COPY --chown=user:user models ./models
COPY --chown=user:user reports ./reports

USER user

EXPOSE 7860

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "7860"]
