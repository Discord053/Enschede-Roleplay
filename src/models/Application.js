const mongoose = require("mongoose");

const applicationSchema =
    new mongoose.Schema({

        robloxUsername: String,

        discordUsername: String,

        discordId: String,

        age: String,

        country: String,

        availability: String,

        department: String,

        position: String,

        motivation: String,

        experience: String,

        conflictHandling: String,

        whyYou: String,

        extraInfo: String,

        status: {

            type: String,

            default:
                "In Behandeling"

        },

        dmSent: {

            type: Boolean,

            default: false

        },

        rejectionReason: {
            type: String,
            default: ""
        },

        acceptanceMessage: {
            type: String,
            default: ""
        },

        createdAt: {

            type: Date,

            default: Date.now

        }

    });

module.exports =
    mongoose.model(
        "Application",
        applicationSchema
    );