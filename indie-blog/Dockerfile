# Use Node 20 slim to reduce vulnerabilities
FROM node:20-slim

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy all project files
COPY . .

# Build React app
RUN npm run build

# Install serve to serve static files
RUN npm install -g serve

# Expose port 3000
EXPOSE 3000

# Command to serve the build folder
# For Vite: "dist", for CRA: "build"
CMD ["serve", "-s", "dist", "-l", "3000"]