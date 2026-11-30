const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    PermissionsBitField,
    MessageFlags
} = require("discord.js");
const {
    isSupport
} = require("../utils/permissions");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("add")
        .setDescription("Voeg iemand toe aan een ticket")
        .addUserOption(option =>
            option
                .setName("gebruiker")
                .setDescription("De gebruiker die je wilt toevoegen")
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
                require("../config/config").tickets.supportRole
            )
        ) {
            return interaction.reply({
                content: "❌ Alleen supportmedewerkers kunnen dit gebruiken.",
                flags: MessageFlags.Ephemeral
            });
        }

        const user =
            interaction.options.getUser("gebruiker");

        await interaction.channel.permissionOverwrites.edit(
            user.id,
            {
                ViewChannel: true,
                SendMessages: true,
                ReadMessageHistory: true
            }
        );

        await interaction.reply({
            content: `✅ ${user} is toegevoegd aan dit ticket.`
        });
    }
};