const {
    SlashCommandBuilder,
    MessageFlags
} = require("discord.js");

const { QuickDB } = require("quick.db");
const db = new QuickDB();

const {
    isManagement
} = require("../utils/permissions");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("resetticketcount")
        .setDescription(
            "Reset de ticket teller"
        ),

    async execute(interaction) {

        if (
            !isManagement(
                interaction.member
            )
        ) {

            return interaction.reply({
                content:
                    "❌ Geen toestemming.",
                flags: MessageFlags.Ephemeral
            });

        }

        await db.set(
            "ticketCounter",
            0
        );

        await interaction.reply({
            content:
                "✅ Ticket teller gereset naar 0."
        });

    }
};