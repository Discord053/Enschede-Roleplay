const {
    SlashCommandBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("bug")
        .setDescription("Meld een bug"),

    async execute(interaction) {

        const modal = new ModalBuilder()
            .setCustomId("bugModal")
            .setTitle("Bug Report");

        const titel = new TextInputBuilder()
            .setCustomId("titel")
            .setLabel("Bug Titel")
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const beschrijving = new TextInputBuilder()
            .setCustomId("beschrijving")
            .setLabel("Beschrijving")
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(titel),
            new ActionRowBuilder().addComponents(beschrijving)
        );

        await interaction.showModal(modal);
    }
};