FROM node:20-slim

WORKDIR /app

COPY package*.json ./

# "npm ci" installs exactly the versions in package-lock.json.
# "--omit=dev" leaves out Jest and nodemon, which are not needed to run the app.
RUN npm ci --omit=dev

COPY . .

# Do not run the app as root inside the container
USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["npm", "start"]
