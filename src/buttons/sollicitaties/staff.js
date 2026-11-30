module.exports = async interaction => {

    await interaction.update({
        content:
`# 👮 Staff Sollicitatie

**Discord Gebruikersnaam:**

**Voornaam:**

**Leeftijd:**

**Hoe lang speel je al op ERP?:**

**Waarom wil je staff worden? (Minimaal 50 woorden):**

**Wat maakt jou geschikt voor staff?:**

**Heb je ervaring als staff?:**

**Hoeveel uur per week ben je beschikbaar?:**`,
        components: []
    });

};