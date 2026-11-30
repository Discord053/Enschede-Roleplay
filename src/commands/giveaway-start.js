const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    MessageFlags
} = require("discord.js");

const ms = require("ms");
const { QuickDB } = require("quick.db");

const db = new QuickDB();

const config = require("../config/config");
const {
    isManagement
} = require("../utils/permissions");


module.exports = {
    data: new SlashCommandBuilder()
        .setName("giveaway-start")
        .setDescription("Start een giveaway")
        .addStringOption(option =>
            option
                .setName("prijs")
                .setDescription("Wat kan gewonnen worden?")
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName("duur")
                .setDescription("Bijv: 10m, 1h, 1d")
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName("winnaars")
                .setDescription("Aantal winnaars")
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
            interaction.channel.id !==
            config.giveaways.channel
        ) {

            return interaction.reply({
                content: `❌ Giveaways kunnen alleen gestart worden in <#${config.giveaways.channel}>.`,
                flags: MessageFlags.Ephemeral
            });

        }

        if (
            !interaction.member.roles.cache.has(
                config.giveaways.managerRole
            )
        ) {

            return interaction.reply({
                content: "❌ Geen toestemming.",
                flags: MessageFlags.Ephemeral
            });

        }

        const prijs =
            interaction.options.getString("prijs");

        const duur =
            interaction.options.getString("duur");

        const winnaars =
            interaction.options.getInteger("winnaars");

        const eindtijd =
            Date.now() + ms(duur);

        const giveawayId =
            Date.now().toString();

        const embed = new EmbedBuilder()
            .setColor("#f1c40f")
            .setTitle("🎉 GIVEAWAY 🎉")
            .addFields(
                {
                    name: "🆔 Giveaway ID",
                    value: giveawayId
                },
                {
                    name: "🎁 Prijs",
                    value: prijs
                },
                {
                    name: "🏆 Winnaars",
                    value: `${winnaars}`
                },
                {
                    name: "👥 Deelnemers",
                    value: "0"
                },
                {
                    name: "⏰ Eindigt",
                    value: `<t:${Math.floor(
                        eindtijd / 1000
                    )}:R>`
                }
            )
            .setFooter({
                text: "Klik op de knop hieronder om mee te doen!"
            })
            .setTimestamp();

        const button =
            new ButtonBuilder()
                .setCustomId(
                    `join_giveaway_${giveawayId}`
                )
                .setLabel("🎉 Meedoen")
                .setStyle(ButtonStyle.Success);

        const row =
            new ActionRowBuilder()
                .addComponents(button);

        const message =
            await interaction.reply({
                embeds: [embed],
                components: [row],
                fetchReply: true
            });

        await db.set(
            `giveaway_${giveawayId}`,
            {
                id: giveawayId,
                prijs,
                duur,
                eindtijd,
                winnaars,
                channelId: message.channel.id,
                messageId: message.id,
                participants: []
            }
        );
        setTimeout(async () => {

            const giveaway =
                await db.get(
                    `giveaway_${giveawayId}`
                );

            if (!giveaway) return;

            const channel =
                await interaction.client.channels.fetch(
                    giveaway.channelId
                );

            const giveawayMessage =
                await channel.messages.fetch(
                    giveaway.messageId
                );

            if (
                giveaway.participants.length === 0
            ) {

                const endedEmbed =
                    new EmbedBuilder()
                        .setColor("#e74c3c")
                        .setTitle("🎉 Giveaway Afgelopen")
                        .addFields(
                            {
                                name: "🆔 Giveaway ID",
                                value: giveaway.id
                            },
                            {
                                name: "🎁 Prijs",
                                value: giveaway.prijs
                            },
                            {
                                name: "🏆 Winnaar(s)",
                                value: "Geen deelnemers"
                            }
                        );

                await giveawayMessage.edit({
                    embeds: [endedEmbed],
                    components: []
                });

                await db.set(
                    `giveaway_${giveawayId}.ended`,
                    true
                );

                return;
            }

            const winners = [];

            const participants =
                [...giveaway.participants];

            while (
                winners.length < giveaway.winnaars &&
                participants.length > 0
            ) {

                const randomIndex =
                    Math.floor(
                        Math.random() *
                        participants.length
                    );

                winners.push(
                    participants[randomIndex]
                );

                participants.splice(
                    randomIndex,
                    1
                );

            }

            const winnerMentions =
                winners
                    .map(id => `<@${id}>`)
                    .join(", ");

            const endedEmbed =
                new EmbedBuilder()
                    .setColor("#2ecc71")
                    .setTitle("🎉 Giveaway Afgelopen")
                    .addFields(
                        {
                            name: "🆔 Giveaway ID",
                            value: giveaway.id
                        },
                        {
                            name: "🎁 Prijs",
                            value: giveaway.prijs
                        },
                        {
                            name: "🏆 Winnaar(s)",
                            value: winnerMentions
                        },
                        {
                            name: "👥 Deelnemers",
                            value: `${giveaway.participants.length}`
                        }
                    )
                    .setTimestamp();

            await giveawayMessage.edit({
                embeds: [endedEmbed],
                components: []
            });

            await channel.send(
                `🎉 Gefeliciteerd ${winnerMentions}! Je hebt **${giveaway.prijs}** gewonnen!`
            );

            await db.set(
                `giveaway_${giveawayId}.ended`,
                true
            );

        }, ms(duur));

    }
};