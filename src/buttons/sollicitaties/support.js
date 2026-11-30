module.exports = async interaction => {

    await interaction.update({
        content:
`# 🎫 Support Sollicitatie

**Discord Gebruikersnaam:**

**Voornaam:**

**Leeftijd:**

**Waarom wil je support worden? (Minimaal 50 woorden):**

**Hoe ga je om met vervelende spelers?:**

**Heb je eerdere ervaring?:**

**Hoeveel uur per week ben je beschikbaar?:**`,
        components: []
    });

};