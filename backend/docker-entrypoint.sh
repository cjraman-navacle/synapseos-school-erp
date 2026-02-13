#!/bin/sh
set -e

# Ensure logs directory exists and is writable by nestjs
mkdir -p logs
chown -R nestjs:nodejs logs

# Execute the application as nestjs using su-exec
exec su-exec nestjs "$@"
