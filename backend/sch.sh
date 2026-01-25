#!/bin/bash

# ----------------------
# Paths
# ----------------------
PROJECT_DIR="/home/tk-lpt-701/Documents/omni llx/backend/flagstaff-social"
SCRIPT_NAME="cronjob.py"
LOG_DIR="$PROJECT_DIR/logs"
LOG_FILE="$LOG_DIR/cronjob_run.log"

# Create logs folder if not exist
mkdir -p "$LOG_DIR"

# ----------------------
# # Cron job command
# # ----------------------
# CRON_CMD="*/5 * * * * cd \"$PROJECT_DIR\" && /usr/bin/env bash -c 'pipenv run python $SCRIPT_NAME >> $LOG_FILE 2>&1'"
# Cron job command for 12:00 AM daily
# ----------------------
CRON_CMD="0 0 * * * cd \"$PROJECT_DIR\" && /usr/bin/env bash -c 'pipenv run python $SCRIPT_NAME >> $LOG_FILE 2>&1'"

# Add cron job if not already present
(crontab -l 2>/dev/null | grep -v -F "$SCRIPT_NAME"; echo "$CRON_CMD") | crontab -

echo "✅ Cron job scheduled to run every day at 12:00 AM."
echo "Logs will be saved to: $LOG_FILE"
