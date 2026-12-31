import os
import sys

os.environ.setdefault("DATABASE_URL", "postgresql://teste")
os.environ.setdefault("MCP_TOKEN", "token-de-teste")
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
