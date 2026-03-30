FROM node:24.11.1

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY . .

# (opcional, mas bom)
RUN npx prisma generate

EXPOSE 3000

CMD ["npm", "run", "dev"]
