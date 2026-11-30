const {
    SlashCommandBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder
} = require("discord.js");
const {
    isManagement
} = require("../utils/permissions");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("changelog")
        .setDescription("Maak een nieuwe changelog"),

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

        const modal = new ModalBuilder()
            .setCustomId("changelogModal")
            .setTitle("Nieuwe Changelog");

        const versie = new TextInputBuilder()
            .setCustomId("versie")
            .setLabel("Versie")
            .setStyle(TextInputStyle.Short)
            .setPlaceholder("v1.0.0")
            .setRequired(true);

        const titel = new TextInputBuilder()
            .setCustomId("titel")
            .setLabel("Titel")
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const beschrijving = new TextInputBuilder()
            .setCustomId("beschrijving")
            .setLabel("Beschrijving")
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(versie),
            new ActionRowBuilder().addComponents(titel),
            new ActionRowBuilder().addComponents(beschrijving)
        );

        await interaction.showModal(modal);
    }
};