
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const { google } = require("googleapis");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

const app = express();

app.set("trust proxy", 1);

const TOKEN_FILE =
  process.env.GMAIL_TOKEN_FILE ||
  path.join(__dirname, "gmail-tokens.json");

const ALLOWED_EMPLOYEE_EMAILS = new Set(
  [
    "aparnaa.vattal@gmail.com",
    "ramya.vattal@gmail.com",
    "SWETHA_EMAIL@gmail.com",
    "MANOJ_EMAIL@gmail.com",
  ].map((email) => email.toLowerCase())
);

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

const SCOPES = [
  "https://www.googleapis.com/auth/gmail.send",
  "openid",
  "email",
];

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 15 * 60 * 1000,
    },
  })
);

function readTokens() {
  if (!fs.existsSync(TOKEN_FILE)) return {};
  return JSON.parse(fs.readFileSync(TOKEN_FILE, "utf8"));
}

function saveTokens(tokens) {
  fs.mkdirSync(path.dirname(TOKEN_FILE), { recursive: true });
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(tokens, null, 2), {
    mode: 0o600,
  });
}

function sendOAuthPopupResult(res, connected) {
  const frontendOrigin = process.env.FRONTEND_URL;

  res
    .status(200)
    .type("html")
    .send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>WorkLog Gmail Authorization</title>
</head>
<body>
  <p>${connected ? "Gmail connected successfully." : "Gmail authorization failed."}</p>
  <p>You can close this window and return to WorkLog.</p>
  <script>
    (function () {
      const result = {
        type: "WORKLOG_GMAIL_AUTH_RESULT",
        connected: ${connected ? "true" : "false"}
      };
      if (window.opener) {
        window.opener.postMessage(result, ${JSON.stringify(frontendOrigin)});
      }
      window.close();
    })();
  </script>
</body>
</html>`);
}

app.get("/", (req, res) => {
  res.send("WorkLog backend is running");
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/auth/google", (req, res) => {
  const state = crypto.randomBytes(32).toString("hex");
  req.session.oauthState = state;

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
    state,
  });

  req.session.save((error) => {
    if (error) {
      return res.status(500).send("Unable to start Gmail authorization.");
    }
    res.redirect(authUrl);
  });
});

app.get("/oauth2callback", async (req, res) => {
  try {
    if (req.query.error) {
      return res.status(400).send("Gmail authorization was cancelled.");
    }

    if (
      !req.query.code ||
      !req.query.state ||
      req.query.state !== req.session.oauthState
    ) {
      return res.status(400).send("Invalid OAuth state.");
    }

    const { tokens } = await oauth2Client.getToken(req.query.code);
    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({
      auth: oauth2Client,
      version: "v2",
    });

    const userInfo = await oauth2.userinfo.get();
    const email = userInfo.data.email?.toLowerCase();

    if (!email || !userInfo.data.verified_email) {
      return res.status(400).send("Unable to verify Gmail account.");
    }

    if (!ALLOWED_EMPLOYEE_EMAILS.has(email)) {
      return res.status(403).send("This Gmail account is not authorized for WorkLog.");
    }

    const tokenStore = readTokens();
    const previousTokens = tokenStore[email] || {};

    tokenStore[email] = {
      ...previousTokens,
      ...tokens,
      refresh_token: tokens.refresh_token || previousTokens.refresh_token,
      connected_at: previousTokens.connected_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    saveTokens(tokenStore);
    delete req.session.oauthState;

    req.session.save((error) => {
      if (error) {
        return res.status(500).send("Unable to complete Gmail authorization.");
      }
      sendOAuthPopupResult(res, true);
    });
  } catch (error) {
    console.error("OAuth callback error:", error.message);
    res.status(500).send("Gmail authorization failed.");
  }
});

app.get("/api/gmail/status", (req, res) => {
  const email = String(req.query.email || "").trim().toLowerCase();

  if (!ALLOWED_EMPLOYEE_EMAILS.has(email)) {
    return res.status(400).json({ connected: false, email: null });
  }

  const tokens = readTokens()[email];
  const connected = Boolean(tokens && tokens.refresh_token);

  res.json({
    connected,
    email: connected ? email : null,
  });
});

app.post("/api/send-report", async (req, res) => {
  try {
    const {
      report,
      subject: requestedSubject,
      employeeName,
      employeeEmail,
    } = req.body;

    if (!report || !report.trim()) {
      return res.status(400).json({
        success: false,
        message: "Report content is required.",
      });
    }

    const email = String(employeeEmail || "").trim().toLowerCase();

    if (!ALLOWED_EMPLOYEE_EMAILS.has(email)) {
      return res.status(403).json({
        success: false,
        message: "This employee account is not authorized.",
      });
    }

    const userTokens = readTokens()[email];

    if (!userTokens || !userTokens.refresh_token) {
      return res.status(401).json({
        success: false,
        message: "Gmail authorization is missing. Connect Gmail again.",
      });
    }

    const userOAuthClient = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    userOAuthClient.setCredentials(userTokens);

    userOAuthClient.on("tokens", (newTokens) => {
      const updatedStore = readTokens();
      updatedStore[email] = {
        ...updatedStore[email],
        ...newTokens,
        refresh_token:
          newTokens.refresh_token || updatedStore[email].refresh_token,
        updated_at: new Date().toISOString(),
      };
      saveTokens(updatedStore);
    });

    const gmail = google.gmail({
      version: "v1",
      auth: userOAuthClient,
    });

    const subject =
      typeof requestedSubject === "string" && requestedSubject.trim()
        ? requestedSubject.replace(/[\r\n]+/g, " ").trim()
        : `Daily Work Report - ${employeeName || "Employee"}`;

    const message = [
      `From: ${email}`,
      `To: ${process.env.REPORT_TO}`,
      `Subject: ${subject}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=UTF-8",
      "",
      report,
    ].join("\r\n");

    const raw = Buffer.from(message).toString("base64url");

    await gmail.users.messages.send({
      userId: "me",
      requestBody: { raw },
    });

    res.json({
      success: true,
      message: "Report sent successfully.",
    });
  } catch (error) {
    console.error("Send report error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to send report. Gmail may need to be reconnected.",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`WorkLog backend running on port ${PORT}`);
});
