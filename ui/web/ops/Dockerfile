FROM node:20.19.3 AS builder

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

ARG VITE_BASE_PATH
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY

ENV NODE_ENV=${ENVIRONMENT:-"production"}
ENV VITE_BASE_PATH=${VITE_BASE_PATH}
ENV VITE_SUPABASE_URL=${VITE_SUPABASE_URL}
ENV VITE_SUPABASE_ANON_KEY=${VITE_SUPABASE_ANON_KEY}

RUN yarn build

FROM nginx:1.29-alpine

ARG VITE_BASE_PATH

RUN mkdir -p /usr/share/nginx/html${VITE_BASE_PATH}

COPY --from=builder /app/dist/ /usr/share/nginx/html${VITE_BASE_PATH}

COPY ops/nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]