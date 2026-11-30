const {
    SlashCommandBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    MessageFlags
} = require("discord.js");

const {
    isSupport
} = require("../utils/permissions");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("sollicitaties")
        .setDescription(
            "Start een sollicitatieformulier"
        ),

    async execute(interaction) {

        if (
            !isSupport(
                interaction.member
            )
        ) {

            return interaction.reply({
                content:
                    "❌ Geen toestemming.",
                flags: MessageFlags.Ephemeral
            });

        }

        const menu =
            new StringSelectMenuBuilder()
                .setCustomId(
                    "sollicitatie_select"
                )
                .setPlaceholder(
                    "Selecteer een sollicitatie..."
                )
                .addOptions([
                    {
                        label:
                            "Staff Sollicitatie",
                        value: "staff",
                        emoji: "👮"
                    },
                    {
                        label:
                            "Support Sollicitatie",
                        value: "support",
                        emoji: "🎫"
                    },
                    {
                        label:
                            "Developer Sollicitatie",
                        value: "developer",
                        emoji: "🛠️"
                    }
                ]);

        const row =
            new ActionRowBuilder()
                .addComponents(menu);

        await interaction.reply({
            content:
                "Selecteer een sollicitatie:",
            components: [row]
        });

    }
};