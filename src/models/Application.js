const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({

    robloxUsername: {
        type: String,
        required: true
    },

    discordUsername: {
        type: String,
        required: true
    },

    position: {
        type: String,
        required: true
    },

    motivation: {
        type: String,
        required: true
    },

    status: {
        type: String,
        default: "In Behandeling"
    },

    createdAt: {
        type: Date,
        default: Date.now
    },
    discordId: {
        type: String,
        default: ""
    },

    age: {
        type: String,
        default: ""
    },

    country: {
        type: String,
        default: ""
    },

    availability: {
        type: String,
        default: ""
    },

    department: {
        type: String,
        default: ""
    },

    experience: {
        type: String,
        default: ""
    },

    conflictHandling: {
        type: String,
        default: ""
    },

    whyYou: {
        type: String,
        default: ""
    },

    extraInfo: {
        type: String,
        default: ""
    },

    staffMessage: {
        type: String,
        default: ""
    }

});

module.exports = mongoose.model(
    "Application",
    applicationSchema
);