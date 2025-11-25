#!/bin/sh
set -e

echo "🚀 Docker Entrypoint - Starting initialization..."

# -------------------------------
# Export database credentials
# -------------------------------
export PGPASSWORD=${PGPASSWORD:-postgres}

# -------------------------------
# Wait for Postgres
# -------------------------------
echo "📦 Checking database connection..."
POSTGRES_HOST=${PGHOST:-postgres-dev}
POSTGRES_DB=${PGDATABASE:-template_dev}
POSTGRES_USER=${PGUSER:-postgres}

until psql -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c '\q' >/dev/null 2>&1; do
  echo "⏳ Waiting for Postgres at $POSTGRES_HOST..."
  sleep 2
done
echo "✅ Postgres is ready!"

# -------------------------------
# Wait for Redis
# -------------------------------
# REDIS_HOST=${REDIS_HOST:-redis-dev}
# REDIS_PORT=${REDIS_PORT:-6379}

# until redis-cli -h "$REDIS_HOST" -p "$REDIS_PORT" ping >/dev/null 2>&1; do
#   echo "⏳ Waiting for Redis at $REDIS_HOST:$REDIS_PORT..."
#   sleep 2
# done
# echo "✅ Redis is ready!"

# -------------------------------
# Run Prisma migrations & generate client
# -------------------------------
echo "📋 Running Prisma migrations..."
npx prisma migrate deploy

echo "🔧 Generating Prisma client..."
npx prisma generate

# -------------------------------
# Seed dev database (if development)
# -------------------------------
if [ "$NODE_ENV" = "development" ]; then
  echo "🌱 Seeding database (development mode)..."
  npm run seed || echo "⚠️  Seeding failed or already completed"
fi

echo "✅ Database initialization complete!"

# -------------------------------
# Clean up old build artifacts
# -------------------------------
if [ -d "/app/dist" ]; then
  rm -rf /app/dist || true
fi

# -------------------------------
# Start the app
# -------------------------------
exec "$@"
