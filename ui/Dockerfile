FROM node:20-alpine

WORKDIR /app

# Install dependencies first for better caching
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Expose Vite dev port
EXPOSE 5173

# Run vite with --host to allow access from other containers/host
CMD ["npm", "run", "dev", "--", "--host"]
