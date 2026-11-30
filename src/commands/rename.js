const {
    SlashCommandBuilder,
    MessageFlags
} = require("discord.js");

const config = require("../config/config");
const {
    isSupport
} = require("../utils/permissions");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("rename")
        .setDescription("Hernoem een ticket")
        .addStringOption(option =>
            option
                .setName("naam")
                .setDescription("Nieuwe ticketnaam")
                .setRequired(true)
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
                flags: 64
            });

        }

        if (
            !interaction.member.roles.cache.has(
                config.tickets.supportRole
            )
        ) {
            return interaction.reply({
                content: "❌ Alleen supportmedewerkers kunnen tickets hernoemen.",
                flags: MessageFlags.Ephemeral
            });
        }

        const naam =
            interaction.options.getString("naam");

        const formattedName = naam
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^a-z0-9-]/g, "");

        await interaction.channel.setName(
            `ticket-${formattedName}`
        );

        await interaction.reply({
            content:
                `✅ Ticket hernoemd naar \`ticket-${formattedName}\``
        });

        const logs =
            interaction.client.channels.cache.get(
                config.channels.ticketLogs
            );

        if (logs) {

            await logs.send({
                embeds: [
                    {
                        title: "✏️ Ticket Hernoemd",
                        color: 0xf39c12,
                        fields: [
                            {
                                name: "Stafflid",
                                value: `${interaction.user}`
                            },
                            {
                                name: "Nieuwe Naam",
                                value: `ticket-${formattedName}`
                            }
                        ],
                        timestamp: new Date().toISOString()
                    }
                ]
            });

        }
    }
};