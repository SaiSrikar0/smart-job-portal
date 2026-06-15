FROM python:3.11-slim

WORKDIR /app

# Prioritize IPv4 over IPv6 in DNS resolution to prevent PyPI connection timeouts in WSL2/Docker
RUN echo "precedence ::ffff:0:0/96 100" >> /etc/gai.conf

COPY requirements.txt .

# Install CPU version of PyTorch first to reduce image size and build time
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu

RUN pip install --no-cache-dir -r requirements.txt

# Download spaCy model at build time to prevent latency at runtime
RUN python -m spacy download en_core_web_sm

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
