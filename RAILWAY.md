# Railway deployment and persistent sessions

    Railway launches the multi-user service through web.js. The HTTP server and WhatsApp sockets run in the same process; start:bot (index.js) is a legacy single-session entry point and is not the Railway start command.

    ## Preserve linked WhatsApp sessions across deployments

    1. In Railway, attach one Volume to this service and set its mount path to /app/sessions.
    2. Add the service variable SESSION_DIR=/app/sessions. Do not place credentials in the repository or in a public variable.
    3. Keep this service at one replica. Railway Volumes are not compatible with replicas, and the session registry/connection locks are process-local.
    4. Deploy and inspect /health: total is the number of known sessions and connected is the number whose WhatsApp socket is currently open. A web health response alone does not mean WhatsApp is connected.

    A deploy necessarily restarts the process and briefly closes its WebSocket connections. With the volume mounted, credentials and the session registry survive; web.js restores the sessions after startup. No code can keep a socket open while its process is being replaced.

    ## Channel alerts

    Channel alerts remain a per-account choice through .channelalert. For autojoin, the Web pairing page requires explicit consent for the channel-follow terms. After a successful link, the bot sends follow requests for the official VARNOX channel and three configured channels; pending follows are retried on reconnect. An already-linked account can accept through the page without generating another code. Use .autojoin status or .autojoin off in the private self-chat to inspect or stop future retries.

    The application does not generate reactions through a pool of linked accounts. Baileys exposes a newsletter reaction method, but automated multi-account reactions would artificially amplify channel engagement; this project keeps notifications private and per-account instead.

    ## Build

    The deployment build uses the checked-in pnpm-lock.yaml in frozen mode, the application declares Node 22, and the start command remains node web.js (or pnpm start on Render).
