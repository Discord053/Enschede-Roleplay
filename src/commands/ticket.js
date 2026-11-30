const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("ticket")
        .setDescription("Open het ticketpaneel"),

    async execute(interaction) {

        const embed = new EmbedBuilder()
            .setColor("#00b0f4")
            .setTitle("🎫 Enschede Roleplay Support")
            .setDescription(
                [
                    "Welkom bij het Enschede Roleplay ticketsysteem.",
                    "",
                    "Selecteer hieronder een categorie om een ticket te openen.",
                    "",
                    "📋 Algemene Ondersteuning",
                    "🚫 Beroep Tegen Straf",
                    "🐛 Bug Report",
                    "💰 Donatie Support",
                    "🤝 Partner Aanvraag"
                ].join("\n")
            )
            .setFooter({
                text: "Enschede Roleplay Support System"
            })
            .setTimestamp();

        const select = new StringSelectMenuBuilder()
            .setCustomId("ticket_select")
            .setPlaceholder("Selecteer een categorie...")
            .addOptions([
                {
                    label: "Algemene Ondersteuning",
                    value: "support",
                    emoji: "📋"
                },
                {
                    label: "Beroep Tegen Straf",
                    value: "appeal",
                    emoji: "🚫"
                },
                {
                    label: "Bug Report",
                    value: "bug",
                    emoji: "🐛"
                },
                {
                    label: "Donatie Support",
                    value: "donation",
                    emoji: "💰"
                },
                {
                    label: "Partner Aanvraag",
                    value: "partner",
                    emoji: "🤝"
                }
            ]);

        const row = new ActionRowBuilder()
            .addComponents(select);

        await interaction.reply({
            embeds: [embed],
            components: [row]
        });
    }
};