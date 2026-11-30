const {
    SlashCommandBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("suggestie")
        .setDescription("Dien een suggestie in"),

    async execute(interaction) {

        const modal = new ModalBuilder()
            .setCustomId("suggestieModal")
            .setTitle("Nieuwe Suggestie");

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
            new ActionRowBuilder().addComponents(titel),
            new ActionRowBuilder().addComponents(beschrijving)
        );

        await interaction.showModal(modal);
    }
};