# #!/bin/bash
# cd "$(dirname "$0")"
# echo "Installing dependencies..."
# pip install -r requirements.txt -q
# echo "Starting FastAPI server on http://localhost:8000"
# echo "Swagger docs: http://localhost:8000/docs"
# uvicorn app.main:app --reload --host 0.0.0.0 --port 8000



#!/bin/bash
cd "$(dirname "$0")"

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
  echo "Creating virtual environment..."
  python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

echo "Installing dependencies..."
pip install -r requirements.txt -q

echo ""
echo "Starting FastAPI server on http://localhost:8000"
echo "Swagger docs:  http://localhost:8000/docs"
echo "ReDoc:         http://localhost:8000/redoc"
echo ""
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
