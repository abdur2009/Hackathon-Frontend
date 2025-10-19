# HealthMate Deployment Guide

## Render Deployment

### Backend Deployment

1. **Create a new Web Service on Render:**
   - Connect your GitHub repository
   - Choose "Web Service"
   - Set the following configuration:
     - **Build Command:** `cd backend && npm install`
     - **Start Command:** `cd backend && node server.js`
     - **Environment:** Node

2. **Environment Variables:**
   ```
   NODE_ENV=production
   MONGODB_URI=your-mongodb-connection-string
   JWT_SECRET=your-jwt-secret
   PORT=10000
   FRONTEND_URL=https://your-frontend-url.onrender.com
   OPENAI_API_KEY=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
   ```

### Frontend Deployment

1. **Create a new Static Site on Render:**
   - Connect your GitHub repository
   - Choose "Static Site"
   - Set the following configuration:
     - **Build Command:** `npm install && npm run build`
     - **Publish Directory:** `dist`
     - **Environment Variables:**
       ```
       VITE_BACKEND_URL=https://hackathon-backend-ecmp.onrender.com/api
       ```

### Alternative: Using render.yaml

You can also use the `render.yaml` file included in the repository for automatic deployment configuration.

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   cd backend && npm install
   ```

2. **Set up environment variables:**
   - Copy `env.example` to `backend/.env`
   - Add your MongoDB URI and OpenAI API key

3. **Start the development server:**
   ```bash
   npm run dev:full
   ```

## Troubleshooting

- Make sure all environment variables are set correctly
- Check that MongoDB is accessible from Render
- Ensure the OpenAI API key is valid
- Verify that the frontend can reach the backend URL
