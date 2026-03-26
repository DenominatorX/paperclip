#!/bin/bash

# Ensure these environment variables are set:
# PAPERCLIP_API_KEY
# PAPERCLIP_URL
# PAPERCLIP_AGENT_ID

# The correct endpoint is /api/heartbeat, and the agentId and status must be sent in the request body.
# The X-Paperclip-Run-Id header is not mentioned as required for the heartbeat endpoint.

curl -X POST 
  -H "Authorization: Bearer $PAPERCLIP_API_KEY" 
  -H "Content-Type: application/json" 
  -d '{
    "agentId": "$PAPERCLIP_AGENT_ID",
    "status": "idle" 
    /* You can change "idle" to "working" or "error" as needed. 
       Other fields like "currentTaskId" and "payload" can also be added if necessary. */
  }' 
  "$PAPERCLIP_URL/api/heartbeat"
