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
        .setName("announce")
        .setDescription("Plaats een aankondiging"),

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
            .setCustomId("announceModal")
            .setTitle("Nieuwe Aankondiging");

        const titel = new TextInputBuilder()
            .setCustomId("titel")
            .setLabel("Titel")
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const bericht = new TextInputBuilder()
            .setCustomId("bericht")
            .setLabel("Bericht")
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(titel),
            new ActionRowBuilder().addComponents(bericht)
        );

        await interaction.showModal(modal);
    }
};