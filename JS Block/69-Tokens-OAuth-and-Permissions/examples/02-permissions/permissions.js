const RIGHTS = {
    guest: ["order:create"],
    cook: ["order:create", "order:read-all", "order:update"],
    admin: ["order:create", "order:read-all", "order:update", "order:delete"]
};

export const can = (user, right) => RIGHTS[user?.role]?.includes(right) ?? false;

export const canRead = (user, order) =>
    can(user, "order:read-all") || (user !== undefined && order.userId === user.id);
