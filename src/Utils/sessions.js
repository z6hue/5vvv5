/**
 * Dashboard session manager.
 * Tracks active editing sessions per user to prevent concurrent edits
 * and auto-expires idle sessions.
 */

const SESSION_TIMEOUT_MS = (parseInt(process.env.SESSION_TIMEOUT, 10) || 10) * 60 * 1000;

class SessionManager {
  constructor() {
    // userId -> { action, clanId, expiresAt }
    this.sessions = new Map();
    this._interval = setInterval(() => this.cleanup(), 60_000);
    this._interval.unref();
  }

  start(userId, action, clanId = null) {
    this.sessions.set(userId, {
      action,
      clanId,
      expiresAt: Date.now() + SESSION_TIMEOUT_MS,
    });
  }

  get(userId) {
    const session = this.sessions.get(userId);
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
      this.sessions.delete(userId);
      return null;
    }
    return session;
  }

  isEditing(userId) {
    return this.get(userId) !== null;
  }

  getAction(userId) {
    return this.get(userId)?.action || null;
  }

  end(userId) {
    this.sessions.delete(userId);
  }

  refresh(userId) {
    const session = this.get(userId);
    if (session) {
      session.expiresAt = Date.now() + SESSION_TIMEOUT_MS;
    }
  }

  cleanup() {
    const now = Date.now();
    for (const [userId, session] of this.sessions.entries()) {
      if (now > session.expiresAt) {
        this.sessions.delete(userId);
      }
    }
  }
}

module.exports = new SessionManager();
