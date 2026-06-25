# Stage 1: Install dependencies and build app
FROM node:20-slim AS builder

WORKDIR /app

COPY package.json ./
RUN npm install

# Copy application files
COPY . .

# Expose port and run dev server
EXPOSE 5173
CMD ["npm", "run", "dev"]
