const {
    SlashCommandBuilder,
    EmbedBuilder,
    MessageFlags
} = require("discord.js");

const config = require("../config/config");
const {
    isManagement
} = require("../utils/permissions");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("reject-suggestie")
        .setDescription("Wijs een suggestie af")
        .addStringOption(option =>
            option
                .setName("berichtid")
                .setDescription("ID van de suggestie")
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

        if (
            !interaction.member.roles.cache.has(
                config.tickets.supportRole
            )
        ) {
            return interaction.reply({
                content: "❌ Geen toestemming.",
                flags: MessageFlags.Ephemeral
            });
        }

        const messageId =
            interaction.options.getString("berichtid");

        const channel =
            interaction.client.channels.cache.get(
                config.channels.suggestions
            );

        const message =
            await channel.messages.fetch(messageId);

        const oldEmbed = message.embeds[0];

        const embed = EmbedBuilder
            .from(oldEmbed)
            .spliceFields(3, 1, {
                name: "📊 Status",
                value: "❌ Afgewezen"
            });

        await message.edit({
            embeds: [embed]
        });

        await interaction.reply({
            content: "✅ Suggestie afgewezen."
        });

    }
};