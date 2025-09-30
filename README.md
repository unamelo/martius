# Martius
AI-augemented career advisor platform.

@Clone from private personal project belongs to classrom

## Overview

### Martius: Career Advisor Platform
- A full-stack app that integrates with LLM
- Built with Claude 3.7 Sonnet + MCP/v0.dev
- **Stacks**: React/Tailwind/Shadcn/UI, FastAPI, Supabase


## Setup Instructions

#### Prerequisites

- Node.js (v18+) - Project developed with v22.14.0
- Python (v3.8+) - For backend dependencies
- Supabase API secret and OpenRouter API provided in Private info / API key / etc submission

**Clone this repository**
   ```bash
   git clone https://github.com/unamelo/martius.git
   ```

2. **Install frontend dependencies**
   ```bash
   # Navigate to the frontend directory
   cd frontend
   
   # Install dependencies
   npm install
   ```

3. **Configure environment variables**
   ```bash
   # Create a .env file in the frontend directory
   cp .env.example .env
   ```

4. **Start the development server**
   ```bash
   npm run dev

   # If you encounter port conflicts, change frontend\vite.config.ts to:     

     export default defineConfig({
        plugins: [react(), tailwindcss()],
        resolve: {
            alias: {
            "@": path.resolve(__dirname, "./src"),
            },
        },
        server: {
            port: _PORT_NUMBER,
        },
        });
   ```

5. **Access the application**
   
   Open your browser and navigate to `http://localhost:5173` or the port number you defined

### Backend Setup

1. **Set up Python environment**
   ```bash
   # Navigate to the backend directory
   cd backend
   
   # Create and activate virtual environment
   python -m venv venv
   source venv/bin/activate  # On Windows, use: venv\Scripts\activate
   
   # Install dependencies
   pip install -r requirements.txt
   ```

2. **Configure environment variables**
   ```bash
   # Create a .env file in the backend directory
   cp .env.example .env
   
   # Edit the .env file with the API keys provided in Private info / API key / etc submission
   ```

3. **Start the backend server**
   ```bash
   python3 run.py    # On Windows, use: python run.py

   # If you encounter port conflicts, change ai_project\backend\run.py to:
    if __name__ == "__main__":
        uvicorn.run("app.main:app", host="0.0.0.0", port=_PORT_NUMBER, reload=True)
   ```

4. **Verify the API is running**
   
   The API should be available at `http://127.0.0.1:8000`

   View Documentation at `http://127.0.0.1:8000/docs`

   **Replace** the port number if you have changed it

## Features
- Users are able to register and login using email and password
- Define their professional profile
- Ask LLM model about career advice
- Save advice items and plans for further reference


