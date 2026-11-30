const {
    SlashCommandBuilder,
    MessageFlags
} = require("discord.js");


const config =
    require("../config/config");
const {
    isManagement
} = require("../utils/permissions");

module.exports = {

    data: new SlashCommandBuilder()
        .setName("giveaway-reroll")
        .setDescription(
            "Kies een nieuwe winnaar"
        )
        .addStringOption(option =>
            option
                .setName("id")
                .setDescription(
                    "Giveaway ID"
                )
                .setRequired(true)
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
                flags: 64
            });

        }
        const giveawayId =
            interaction.options.getString(
                "id"
            );

        const giveaway =
            giveaways.get(
                giveawayId
            );

        if (!giveaway) {

            return interaction.reply({
                content:
                    "❌ Giveaway niet gevonden.",
                flags: MessageFlags.Ephemeral
            });

        }

        if (
            giveaway.participants.length === 0
        ) {

            return interaction.reply({
                content:
                    "❌ Geen deelnemers.",
                flags: MessageFlags.Ephemeral
            });

        }

        const winner =
            giveaway.participants[
            Math.floor(
                Math.random() *
                giveaway.participants.length
            )
            ];

        await interaction.reply({
            content:
                `🎉 Nieuwe winnaar: <@${winner}>`
        });

    }

};