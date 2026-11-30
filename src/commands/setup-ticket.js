const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    PermissionFlagsBits,
    MessageFlags
} = require("discord.js");

const config = require("../config/config");
const {
    isManagement
} = require("../utils/permissions");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("setup-ticket")
        .setDescription("Plaats het ticketpanel")
        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator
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

        // Alleen toegestaan in ticket setup kanaal

        if (
            interaction.channel.id !==
            config.channels.ticketSetup
        ) {

            return interaction.reply({
                content: `❌ Dit command kan alleen gebruikt worden in <#${config.channels.ticketSetup}>`,
                flags: MessageFlags.Ephemeral
            });

        }

        // Voorkom dubbele ticketpanelen

        const messages =
            await interaction.channel.messages.fetch({
                limit: 100
            });

        const existingPanel =
            messages.find(
                msg =>
                    msg.author.id === interaction.client.user.id &&
                    msg.embeds.length > 0 &&
                    msg.embeds[0].title ===
                    "🎫 Enschede Roleplay Support"
            );

        if (existingPanel) {

            return interaction.reply({
                content:
                    "❌ Er staat al een ticketpanel in dit kanaal.",
                flags: MessageFlags.Ephemeral
            });

        }

        const embed = new EmbedBuilder()
            .setColor("#0099ff")
            .setTitle("🎫 Enschede Roleplay Support")
            .setDescription(
                `Welkom bij het Enschede Roleplay ticketsysteem.

Selecteer hieronder waarvoor je ondersteuning nodig hebt.

📋 Algemene Ondersteuning
🚫 Beroep Tegen Straf
🐛 Bug Report
💰 Donatie Support
🤝 Partner Aanvraag

Klik op het dropdown-menu hieronder om een ticket te openen.`
            )
            .setThumbnail(
                interaction.guild.iconURL({
                    dynamic: true
                })
            )
            .setFooter({
                text: "Enschede Roleplay Support System"
            })
            .setTimestamp();

        const select =
            new StringSelectMenuBuilder()
                .setCustomId("ticket_select")
                .setPlaceholder(
                    "Selecteer een categorie..."
                )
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

        const row =
            new ActionRowBuilder()
                .addComponents(select);

        await interaction.channel.send({
            embeds: [embed],
            components: [row]
        });

        await interaction.reply({
            content:
                "✅ Ticketpanel succesvol geplaatst.",
            flags: MessageFlags.Ephemeral
        });

    }
};