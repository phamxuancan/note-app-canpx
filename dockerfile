FROM node:20-alpine

WORKDIR /app

# Cài vite (dùng npx nên không cần global)
RUN npm install -g npm@latest

# Khi container chạy lần đầu:
# - Nếu chưa có package.json → tạo project React
CMD sh -c "\
  if [ ! -f package.json ]; then \
    npm create vite@latest . -- --template react; \
    npm install; \
  fi && \
  npm run dev -- --host \
"
