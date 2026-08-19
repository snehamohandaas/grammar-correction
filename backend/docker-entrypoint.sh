#!/bin/sh
# Apply pending migrations, then hand off to the container command.
set -e

echo "Applying database migrations..."
python manage.py migrate --noinput

exec "$@"
