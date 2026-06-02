import ActivityLog from "../models/ActivityLog.js";

export function logActivity({ actor, action, entity, entityId, meta }) {
  return ActivityLog.create({ actor, action, entity, entityId, meta }).catch(() => null);
}
