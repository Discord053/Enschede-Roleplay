const config =
    require("../config/config");

function hasRole(member, roleId) {

    return member.roles.cache.has(
        roleId
    );

}

function isOwner(member) {

    return hasRole(
        member,
        config.permissions.owner
    );

}

function isManagement(member) {

    return (
        isOwner(member) ||
        hasRole(
            member,
            config.permissions.management
        )
    );

}

function isSupport(member) {

    return (
        isManagement(member) ||
        hasRole(
            member,
            config.permissions.support
        )
    );

}

module.exports = {
    isOwner,
    isManagement,
    isSupport
};