# Exam D2. --scope project writes .mcp.json and belongs in git.
# --scope user stays on one machine. The token is exported into the
# environment; the config file only names the variable.
# Project scope: written to .mcp.json and shared with the team via git
claude mcp add --scope project tickets -- python tools/tickets_server.py

# User scope: personal servers, on your machine only
claude mcp add --scope user my-notes -- python ~/bin/notes_server.py

# Secrets stay in the environment; .mcp.json only references them
export TICKETS_TOKEN="$(op read op://dev/tickets/token)"
