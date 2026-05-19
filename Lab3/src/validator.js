function validatePassword(password) {
    const errors = [];
    const pwd = typeof password === 'string' ? password : '';
    const weakPasswords = ["password", "12345678", "qwerty", "admin"];

    if (pwd.length < 8) {
        errors.push("Довжина < 8");
    }
    if (!/[A-Z]/.test(pwd)) {
        errors.push("Немає великих літер");
    }
    if (!/[a-z]/.test(pwd)) {
        errors.push("Немає малих літер");
    }
    if (!/[0-9]/.test(pwd)) {
        errors.push("Немає цифр");
    }
    if (!/[!@#$%^&*]/.test(pwd)) {
        errors.push("Немає спецсимволів");
    }
    if (/\s/.test(pwd)) {
        errors.push("Містить пробіли");
    }
    const hasWeakWord = weakPasswords.some(weak => pwd.toLowerCase().includes(weak));
    if (hasWeakWord) {
        errors.push("Це слабкий пароль");
    }

    return {
        valid: errors.length === 0,
        errors: errors
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { validatePassword };
}
