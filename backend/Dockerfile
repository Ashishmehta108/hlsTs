FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Build the TypeScript files
RUN npm run build

# Expose port
EXPOSE 3000

# Start command
CMD ["npm", "start"]
