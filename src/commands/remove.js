const {
    SlashCommandBuilder,
    MessageFlags
} = require("discord.js");
const {
    isSupport
} = require("../utils/permissions");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("remove")
        .setDescription("Verwijder iemand uit een ticket")
        .addUserOption(option =>
            option
                .setName("gebruiker")
                .setDescription("De gebruiker die je wilt verwijderen")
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

        await interaction.channel.permissionOverwrites.delete(
            user.id
        );

        await interaction.reply({
            content: `✅ ${user} is verwijderd uit dit ticket.`
        });
    }
};