FROM node:24-alpine AS build

WORKDIR /app

ARG VITE_AUTH_API_URL=http://localhost:8080
ARG VITE_EXPENSE_API_URL=http://localhost:9820
ARG VITE_DS_API_URL=http://localhost:8000

ENV VITE_AUTH_API_URL=$VITE_AUTH_API_URL
ENV VITE_EXPENSE_API_URL=$VITE_EXPENSE_API_URL
ENV VITE_DS_API_URL=$VITE_DS_API_URL

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
