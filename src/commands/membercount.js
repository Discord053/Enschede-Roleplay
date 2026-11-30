const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("membercount")
        .setDescription("Toon het aantal leden van de server"),

    async execute(interaction) {

        const guild = interaction.guild;

        await guild.members.fetch();

        const totalMembers =
            guild.memberCount;

        const bots =
            guild.members.cache.filter(
                member => member.user.bot
            ).size;

        const users =
            totalMembers - bots;

        const embed = new EmbedBuilder()
            .setColor("#0099ff")
            .setTitle("📊 Server Statistieken")
            .addFields(
                {
                    name: "👥 Totaal Leden",
                    value: `${totalMembers}`,
                    inline: true
                },
                {
                    name: "🙋 Gebruikers",
                    value: `${users}`,
                    inline: true
                },
                {
                    name: "🤖 Bots",
                    value: `${bots}`,
                    inline: true
                }
            )
            .setThumbnail(
                guild.iconURL({
                    dynamic: true
                })
            )
            .setTimestamp()
            .setFooter({
                text: `Opgevraagd door ${interaction.user.tag}`,
                iconURL: interaction.user.displayAvatarURL({
                    dynamic: true
                })
            });

        await interaction.reply({
            embeds: [embed]
        });

    }
};