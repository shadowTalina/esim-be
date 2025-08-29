function getLocalPrefix(phone) {
    // Remove +216 or 216 if present
    const cleaned = phone.startsWith('+216')
        ? phone.slice(4)
        : phone.startsWith('216')
            ? phone.slice(3)
            : phone;

    return cleaned.length >= 1 ? cleaned[0] : null; // first digit (e.g., "5")
}

const operatorPrefixes = {
    TunisieTelecom: ['4', '9'],
    Ooredoo: ['2', '5'],
    Orange: ['3', '5'],
};

module.exports = { getLocalPrefix, operatorPrefixes }; 