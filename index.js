require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { QuickDB } = require("quick.db");
const mongoose = require("mongoose");

const Application =
    require("./src/models/Application");

const db = new QuickDB();

const {
    Client,
    Collection,
    GatewayIntentBits,
    Events,
    EmbedBuilder,
    ChannelType,
    PermissionsBitField,
    ButtonBuilder,
    ButtonStyle,
    ActionRowBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    MessageFlags
} = require("discord.js");

const transcripts = require("discord-html-transcripts");

const config = require("./src/config/config");
console.log(
    "URI:",
    process.env.MONGODB_URI
);
mongoose.connect(
    process.env.MONGODB_URI,
    {
        serverSelectionTimeoutMS: 5000
    }
)
    .then(() => {
        console.log(
            "✅ MongoDB verbonden"
        );

    })
    .catch(error => {

        console.error(
            "❌ MongoDB fout:",
            error
        );

    });

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMembers
    ]
});

client.commands = new Collection();

const commandsPath = path.join(__dirname, "src", "commands");

const commandFiles = fs
    .readdirSync(commandsPath)
    .filter(file => file.endsWith(".js"));

for (const file of commandFiles) {

    const filePath = path.join(commandsPath, file);
    const command = require(filePath);

    if (!command.data) continue;

    client.commands.set(command.data.name, command);
}

async function checkApplications() {

    const acceptedApplications =
        await Application.find({

            status: "Geaccepteerd",

            dmSent: false

        });

    for (const application of acceptedApplications) {

        const user =
            await client.users.fetch(
                application.discordId
            );

        await user.send({

            embeds: [

                new EmbedBuilder()

                    .setColor("#22c55e")

                    .setTitle(
                        "🎉 Sollicitatie Geaccepteerd"
                    )

                    .setDescription(

                        `Hallo ${application.discordUsername},

Gefeliciteerd!

Jouw sollicitatie voor ${application.department} is geaccepteerd.

**Bericht van Management:**

${application.acceptanceMessage || "Welkom bij Reallife Roleplay!"}

Binnenkort zal een managementlid contact met je opnemen.`

                    )

                    .setTimestamp()

            ]

        });

        application.dmSent = true;

        await application.save();

    }

}

client.once(
    Events.ClientReady,
    async () => {

        console.log(
            `✅ ${client.user.tag} is online!`
        );

        await checkApplications();

        setInterval(
            checkApplications,
            10000
        );

    }
);

client.on(
    "voiceStateUpdate",
    async (oldState, newState) => {

        const logChannel =
            client.channels.cache.get(
                config.channels.voiceLogs
            );

        if (!logChannel) return;

        const member =
            newState.member ||
            oldState.member;

        // JOIN
        if (
            !oldState.channelId &&
            newState.channelId
        ) {

            return logChannel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#22c55e")
                        .setTitle("📞 Voice Join")
                        .setDescription(
                            `${member} heeft **${newState.channel.name}** gejoint.`
                        )
                        .setTimestamp()
                ]
            });

        }

        // LEAVE / VOICE KICK
        if (
            oldState.channelId &&
            !newState.channelId
        ) {

            const logs =
                await oldState.guild.fetchAuditLogs({
                    limit: 1
                });

            const entry =
                logs.entries.first();

            if (
                entry &&
                entry.executor &&
                Date.now() - entry.createdTimestamp < 3000
            ) {

                return logChannel.send({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#ef4444")
                            .setTitle("🔨 Voice Kick")
                            .setDescription(
                                `${entry.executor} heeft ${member} uit voice verwijderd.`
                            )
                            .setTimestamp()
                    ]
                });

            }

            return logChannel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#ef4444")
                        .setTitle("📞 Voice Leave")
                        .setDescription(
                            `${member} heeft **${oldState.channel.name}** verlaten.`
                        )
                        .setTimestamp()
                ]
            });

        }

        // MOVE
        if (
            oldState.channelId &&
            newState.channelId &&
            oldState.channelId !==
            newState.channelId
        ) {

            return logChannel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#3b82f6")
                        .setTitle("🔄 Voice Move")
                        .setDescription(
                            `${member} is verplaatst van **${oldState.channel.name}** naar **${newState.channel.name}**.`
                        )
                        .setTimestamp()
                ]
            });

        }

        // SELF MUTE
        if (
            oldState.selfMute !==
            newState.selfMute
        ) {

            return logChannel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#f59e0b")
                        .setTitle("🎙️ Microfoon")
                        .setDescription(
                            `${member} heeft zichzelf ${newState.selfMute
                                ? "**gemute**"
                                : "**ge-unmute**"
                            }.`
                        )
                        .setTimestamp()
                ]
            });

        }

        // SELF DEAF
        if (
            oldState.selfDeaf !==
            newState.selfDeaf
        ) {

            return logChannel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#8b5cf6")
                        .setTitle("🔇 Geluid")
                        .setDescription(
                            `${member} heeft zichzelf ${newState.selfDeaf
                                ? "**gedeafed**"
                                : "**undeafed**"
                            }.`
                        )
                        .setTimestamp()
                ]
            });

        }

        // STREAM
        if (
            oldState.streaming !==
            newState.streaming
        ) {

            return logChannel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#ec4899")
                        .setTitle("📺 Stream")
                        .setDescription(
                            `${member} heeft een stream ${newState.streaming
                                ? "**gestart**"
                                : "**gestopt**"
                            }.`
                        )
                        .setTimestamp()
                ]
            });

        }

        // CAMERA
        if (
            oldState.selfVideo !==
            newState.selfVideo
        ) {

            return logChannel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#06b6d4")
                        .setTitle("📹 Camera")
                        .setDescription(
                            `${member} heeft de camera ${newState.selfVideo
                                ? "**aangezet**"
                                : "**uitgezet**"
                            }.`
                        )
                        .setTimestamp()
                ]
            });

        }

        // SERVER MUTE
        if (
            oldState.serverMute !==
            newState.serverMute
        ) {

            const logs =
                await newState.guild.fetchAuditLogs({
                    limit: 1
                });

            const entry =
                logs.entries.first();

            return logChannel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#dc2626")
                        .setTitle("🔨 Server Mute")
                        .setDescription(
                            `${entry?.executor || "Onbekend"} heeft ${member} ${newState.serverMute
                                ? "**gemute**"
                                : "**ge-unmute**"
                            }.`
                        )
                        .setTimestamp()
                ]
            });

        }

        // SERVER DEAF
        if (
            oldState.serverDeaf !==
            newState.serverDeaf
        ) {

            const logs =
                await newState.guild.fetchAuditLogs({
                    limit: 1
                });

            const entry =
                logs.entries.first();

            return logChannel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#7c3aed")
                        .setTitle("🔨 Server Deaf")
                        .setDescription(
                            `${entry?.executor || "Onbekend"} heeft ${member} ${newState.serverDeaf
                                ? "**gedeafed**"
                                : "**undeafed**"
                            }.`
                        )
                        .setTimestamp()
                ]
            });

        }

    }
);

//WELCOME MESSAGE

client.on(
    Events.GuildMemberAdd,
    async member => {

        const channel =
            member.guild.channels.cache.get(
                config.welcome.channel
            );

        if (!channel) return;

        const embed =
            new EmbedBuilder()
                .setColor("#2ecc71")
                .setTitle(
                    "👋 Welkom bij Reallife Roleplay"
                )
                .setDescription(
                    `Welkom ${member}!

Wij hopen dat je een leuke tijd zult hebben binnen onze community.

📖 Lees de regels
🎫 Open een ticket indien nodig
💡 Gebruik het suggestiesysteem

Je bent lid nummer **${member.guild.memberCount}**.

Veel plezier! ❤️`
                )
                .setThumbnail(
                    member.user.displayAvatarURL({
                        dynamic: true
                    })
                )
                .setTimestamp();

        await channel.send({
            content: `${member}`,
            embeds: [embed]
        });

    }
);

client.on(Events.InteractionCreate, async interaction => {

    // SOLLICITATIES SELECT MENU

    if (
        interaction.isStringSelectMenu() &&
        interaction.customId ===
        "sollicitatie_select"
    ) {
        console.log(
            "SOLLICITATIE MENU GETRIGGERD"
        );

        const selected =
            interaction.values[0];

        const handler =
            require(
                `./src/buttons/sollicitaties/${selected}.js`
            );

        await handler(
            interaction
        );

    }

    // ANNOUNCEMENT MODAL

    if (
        interaction.isModalSubmit() &&
        interaction.customId === "announceModal"
    ) {

        const titel =
            interaction.fields.getTextInputValue(
                "titel"
            );

        const bericht =
            interaction.fields.getTextInputValue(
                "bericht"
            );

        const channel =
            client.channels.cache.get(
                config.channels.announcements
            );

        const embed = new EmbedBuilder()
            .setColor("#e67e22")
            .setTitle("📣 Reallife Roleplay Aankondiging")
            .addFields(
                {
                    name: "📝 Titel",
                    value: titel
                },
                {
                    name: "📢 Bericht",
                    value: bericht
                }
            )
            .setFooter({
                text: `Geplaatst door ${interaction.user.username}`
            })
            .setTimestamp();

        await channel.send({
            embeds: [embed]
        });

        await interaction.reply({
            content:
                "✅ Aankondiging succesvol geplaatst.",
            flags: 64
        });
    }


    // CHANGELOG MODAL

    if (
        interaction.isModalSubmit() &&
        interaction.customId === "changelogModal"
    ) {

        const versie =
            interaction.fields.getTextInputValue(
                "versie"
            );

        const titel =
            interaction.fields.getTextInputValue(
                "titel"
            );

        const beschrijving =
            interaction.fields.getTextInputValue(
                "beschrijving"
            );

        const channel =
            client.channels.cache.get(
                config.channels.changelog
            );

        const embed = new EmbedBuilder()
            .setColor("#3498db")
            .setTitle("📢 Reallife Roleplay Changelog")
            .addFields(
                {
                    name: "📦 Versie",
                    value: versie
                },
                {
                    name: "📝 Titel",
                    value: titel
                },
                {
                    name: "📋 Wijzigingen",
                    value: beschrijving
                }
            )
            .setFooter({
                text: `Geplaatst door ${interaction.user.username}`
            })
            .setTimestamp();

        await channel.send({
            embeds: [embed]
        });

        await interaction.reply({
            content:
                "✅ Changelog succesvol geplaatst.",
            flags: MessageFlags.Ephemeral
        });
    }


    // GIVEAWAY BUTTON

    if (
        interaction.isButton() &&
        interaction.customId.startsWith(
            "join_giveaway_"
        )
    ) {

        const giveawayId =
            interaction.customId.replace(
                "join_giveaway_",
                ""
            );

        const giveaway =
            await db.get(
                `giveaway_${giveawayId}`
            );


        if (!giveaway) {

            return interaction.reply({
                content:
                    "❌ Deze giveaway bestaat niet meer.",
                flags: MessageFlags.Ephemeral
            });

        }

        if (
            giveaway.participants.includes(
                interaction.user.id
            )
        ) {

            return interaction.reply({
                content:
                    "❌ Je doet al mee aan deze giveaway.",
                flags: MessageFlags.Ephemeral
            });

        }

        giveaway.participants.push(
            interaction.user.id
        );

        await db.set(
            `giveaway_${giveawayId}`,
            giveaway
        );



        const channel =
            await interaction.client.channels.fetch(
                giveaway.channelId
            );

        const message =
            await channel.messages.fetch(
                giveaway.messageId
            );

        const oldEmbed =
            message.embeds[0];

        const updatedEmbed =
            EmbedBuilder.from(oldEmbed);

        updatedEmbed.data.fields[3].value =
            `${giveaway.participants.length}`;

        await message.edit({
            embeds: [updatedEmbed]
        });

        await interaction.reply({
            content:
                "✅ Je doet mee aan deze giveaway!",
            flags: MessageFlags.Ephemeral
        });

    }

    // CLOSE TICKET MODAL

    if (
        interaction.isModalSubmit() &&
        interaction.customId === "close_ticket_modal"
    ) {

        try {

            const reason =
                interaction.fields.getTextInputValue(
                    "close_reason"
                );

            await interaction.reply({
                content:
                    "🔒 Ticket wordt gesloten en opgeslagen..."
            });

            const logs =
                client.channels.cache.get(
                    config.channels.ticketLogs
                );

            const transcript =
                await transcripts.createTranscript(
                    interaction.channel,
                    {
                        limit: -1,
                        returnType: "attachment",
                        filename:
                            `${interaction.channel.name}.html`
                    }
                );

            if (logs) {

                const embed =
                    new EmbedBuilder()
                        .setColor("#ff0000")
                        .setTitle("🔒 Ticket Gesloten")
                        .addFields(
                            {
                                name: "Gesloten Door",
                                value: `${interaction.user}`
                            },
                            {
                                name: "Reden",
                                value: reason
                            },
                            {
                                name: "Kanaal",
                                value:
                                    interaction.channel.name
                            }
                        )
                        .setTimestamp();

                await logs.send({
                    embeds: [embed],
                    files: [transcript]
                });
            }

            setTimeout(async () => {

                await interaction.channel.delete();

            }, 5000);
        } catch (error) {

            console.error(
                "[TICKET CLOSE ERROR]",
                error
            );

            if (
                !interaction.replied &&
                !interaction.deferred
            ) {

                await interaction.reply({
                    content:
                        "❌ Er is iets fout gegaan tijdens het sluiten van het ticket.",
                    flags: MessageFlags.Ephemeral
                });

            }

        }

    }

    // COMMANDS

    if (interaction.isChatInputCommand()) {

        const command = client.commands.get(
            interaction.commandName
        );

        if (!command) return;

        try {

            await command.execute(
                interaction
            );

        } catch (error) {

            console.error(
                `[COMMAND ERROR] ${interaction.commandName}`,
                error
            );

            try {

                if (
                    !interaction.replied &&
                    !interaction.deferred
                ) {

                    await interaction.reply({
                        content:
                            "❌ Er is een fout opgetreden tijdens het uitvoeren van dit command.",
                        flags: MessageFlags.Ephemeral
                    });

                }

            } catch (replyError) {

                console.error(
                    "[ERROR HANDLER FAILED]",
                    replyError
                );

            }

        }

    }

    // SUGGESTIE MODAL

    if (
        interaction.isModalSubmit() &&
        interaction.customId === "suggestieModal"
    ) {

        const titel =
            interaction.fields.getTextInputValue("titel");

        const beschrijving =
            interaction.fields.getTextInputValue(
                "beschrijving"
            );

        const channel =
            client.channels.cache.get(
                config.channels.suggestions
            );

        const embed = new EmbedBuilder()
            .setColor("#0099ff")
            .setTitle("💡 Nieuwe Suggestie")
            .addFields(
                {
                    name: "👤 Auteur",
                    value: `${interaction.user}`,
                    inline: true
                },
                {
                    name: "📌 Titel",
                    value: titel
                },
                {
                    name: "📝 Beschrijving",
                    value: beschrijving
                },
                {
                    name: "📊 Status",
                    value: "🟡 In Behandeling"
                }
            )
            .setTimestamp();

        const message = await channel.send({
            embeds: [embed]
        });

        await message.react("✅");
        await message.react("❌");

        await interaction.reply({
            content: "✅ Suggestie verzonden.",
            flags: MessageFlags.Ephemeral
        });
    }

    // BUG MODAL

    if (
        interaction.isModalSubmit() &&
        interaction.customId === "bugModal"
    ) {

        const titel =
            interaction.fields.getTextInputValue("titel");

        const beschrijving =
            interaction.fields.getTextInputValue(
                "beschrijving"
            );

        const channel =
            client.channels.cache.get(
                config.channels.bugs
            );

        const embed = new EmbedBuilder()
            .setColor("#ff0000")
            .setTitle("🐛 Nieuwe Bug Report")
            .addFields(
                {
                    name: "👤 Reporter",
                    value: `${interaction.user}`,
                    inline: true
                },
                {
                    name: "📌 Titel",
                    value: titel
                },
                {
                    name: "📝 Beschrijving",
                    value: beschrijving
                }
            )
            .setTimestamp();

        await channel.send({
            embeds: [embed]
        });

        await interaction.reply({
            content: "✅ Bug report verzonden.",
            flags: MessageFlags.Ephemeral
        });
    }

    // TICKET SELECT MENU

    if (
        interaction.isStringSelectMenu() &&
        interaction.customId === "ticket_select"
    ) {

        const existingTicket =
            interaction.guild.channels.cache.find(
                channel =>
                    channel.parentId === config.tickets.category &&
                    channel.topic === interaction.user.id
            );

        if (existingTicket) {

            return interaction.reply({
                content: `❌ Je hebt al een open ticket: ${existingTicket}`,
                flags: MessageFlags.Ephemeral
            });

        }

        let ticketNumber =
            await db.get("ticketCounter");

        if (!ticketNumber)
            ticketNumber = 0;

        ticketNumber++;

        await db.set(
            "ticketCounter",
            ticketNumber
        );

        const formatted =
            ticketNumber
                .toString()
                .padStart(4, "0");

        const ticketChannel =
            await interaction.guild.channels.create({

                name: `ticket-${formatted}`,

                topic: interaction.user.id,

                type: ChannelType.GuildText,

                parent: config.tickets.category,

                permissionOverwrites: [
                    {
                        id: interaction.guild.id,
                        deny: [
                            PermissionsBitField.Flags.ViewChannel
                        ]
                    },
                    {
                        id: interaction.user.id,
                        allow: [
                            PermissionsBitField.Flags.ViewChannel,
                            PermissionsBitField.Flags.SendMessages,
                            PermissionsBitField.Flags.ReadMessageHistory
                        ]
                    },
                    {
                        id: config.tickets.supportRole,
                        allow: [
                            PermissionsBitField.Flags.ViewChannel,
                            PermissionsBitField.Flags.SendMessages,
                            PermissionsBitField.Flags.ReadMessageHistory
                        ]
                    }
                ]
            });

        const claimButton =
            new ButtonBuilder()
                .setCustomId("claim_ticket")
                .setLabel("📌 Claim Ticket")
                .setStyle(ButtonStyle.Primary);

        const closeButton =
            new ButtonBuilder()
                .setCustomId("close_ticket")
                .setLabel("🔒 Sluit Ticket")
                .setStyle(ButtonStyle.Danger);

        const row =
            new ActionRowBuilder()
                .addComponents(
                    claimButton,
                    closeButton
                );

        const ticketTypes = {
            support: "📋 Algemene Ondersteuning",
            appeal: "🚫 Beroep Tegen Straf",
            bug: "🐛 Bug Report",
            donation: "💰 Donatie Support",
            partner: "🤝 Partner Aanvraag"
        };

        const categoryName =
            ticketTypes[interaction.values[0]]
            || interaction.values[0];

        const embed = new EmbedBuilder()
            .setColor("#0099ff")
            .setTitle("🎫 Reallife Roleplay Support")
            .setDescription(
                `Welkom ${interaction.user},

Bedankt voor het openen van een supportticket.

### 📂 Categorie
${categoryName}

### 📌 Status
🟢 Open

Een medewerker van het Reallife Roleplay Team zal je zo snel mogelijk helpen.

Gelieve geduldig te wachten en geen onnodige mentions te versturen.`
            )
            .setThumbnail(
                interaction.guild.iconURL({ dynamic: true })
            )
            .setFooter({
                text: "Reallife Roleplay Support System"
            })
            .setTimestamp();

        await ticketChannel.send({
            content: `<@&${config.tickets.supportRole}>`,
            embeds: [embed],
            components: [row]
        });

        await interaction.reply({
            content: `✅ Ticket aangemaakt: ${ticketChannel}`,
            flags: MessageFlags.Ephemeral
        });

        const logs =
            client.channels.cache.get(
                config.channels.ticketLogs
            );

        if (logs) {

            const logEmbed =
                new EmbedBuilder()
                    .setColor("#00ff00")
                    .setTitle("🎫 Ticket Geopend")
                    .addFields(
                        {
                            name: "Gebruiker",
                            value: `${interaction.user}`
                        },
                        {
                            name: "Kanaal",
                            value: `${ticketChannel}`
                        },
                        {
                            name: "Categorie",
                            value: categoryName
                        }
                    )
                    .setTimestamp();

            await logs.send({
                embeds: [logEmbed]
            });
        }
    }
    // CLAIM BUTTON

    if (
        interaction.isButton() &&
        interaction.customId === "claim_ticket"
    ) {

        if (
            !interaction.member.roles.cache.has(
                config.tickets.supportRole
            )
        ) {

            return interaction.reply({
                content:
                    "❌ Alleen supportmedewerkers kunnen tickets claimen.",
                flags: MessageFlags.Ephemeral
            });

        }

        const oldEmbed =
            interaction.message.embeds[0];

        const description =
            oldEmbed.description.replace(
                "🟢 Open",
                `🟡 Geclaimd door ${interaction.user}`
            );

        const updatedEmbed =
            EmbedBuilder.from(oldEmbed)
                .setDescription(description);

        const disabledClaimButton =
            ButtonBuilder.from(
                interaction.message.components[0].components[0]
            )
                .setDisabled(true)
                .setLabel("✅ Ticket Geclaimd")
                .setStyle(ButtonStyle.Success);


        const closeButton =
            ButtonBuilder.from(
                interaction.message.components[0].components[1]
            );

        const row =
            new ActionRowBuilder()
                .addComponents(
                    disabledClaimButton,
                    closeButton
                );

        await interaction.update({
            embeds: [updatedEmbed],
            components: [row]
        });

        const logs =
            client.channels.cache.get(
                config.channels.ticketLogs
            );

        if (logs) {

            const logEmbed =
                new EmbedBuilder()
                    .setColor("#f1c40f")
                    .setTitle("📌 Ticket Geclaimd")
                    .addFields(
                        {
                            name: "Stafflid",
                            value: `${interaction.user}`
                        },
                        {
                            name: "Ticket",
                            value: interaction.channel.name
                        }
                    )
                    .setTimestamp();

            await logs.send({
                embeds: [logEmbed]
            });
        }
    }

    // CLOSE BUTTON

    if (
        interaction.isButton() &&
        interaction.customId === "close_ticket"
    ) {

        if (
            !interaction.member.roles.cache.has(
                config.tickets.supportRole
            )
        ) {

            return interaction.reply({
                content: "❌ Alleen supportmedewerkers kunnen tickets sluiten.",
                flags: MessageFlags.Ephemeral
            });

        }

        const modal = new ModalBuilder()
            .setCustomId("close_ticket_modal")
            .setTitle("Ticket Sluiten");

        const reasonInput =
            new TextInputBuilder()
                .setCustomId("close_reason")
                .setLabel("Reden van sluiten")
                .setStyle(TextInputStyle.Paragraph)
                .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(
                reasonInput
            )
        );

        await interaction.showModal(modal);
    }

});
process.on(
    "unhandledRejection",
    async error => {

        console.error(
            "[UNHANDLED REJECTION]",
            error
        );

        const channel =
            client.channels.cache.get(
                config.channels.botErrors
            );

        if (channel) {

            await channel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#ff0000")
                        .setTitle("🚨 Bot Error")
                        .setDescription(
                            `\`\`\`${error}\`\`\``
                        )
                        .setTimestamp()
                ]
            });

        }

    }
);

process.on(
    "uncaughtException",
    error => {

        console.error(
            "[UNCAUGHT EXCEPTION]",
            error
        );

    }
);

process.on(
    "uncaughtExceptionMonitor",
    error => {

        console.error(
            "[UNCAUGHT EXCEPTION MONITOR]",
            error
        );

    }
);
client.login(process.env.TOKEN);