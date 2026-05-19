const { validatePassword } = require('./validator.js');

const testCases = [
    {
        name: "Ідеальний пароль (усі правила виконано)",
        input: "Abc1!def",
        expectedValid: true,
        expectedErrorsCount: 0
    },
    {
        name: "Занадто короткий пароль без усього",
        input: "abc",
        expectedValid: false,
        expectedErrorsCount: 4 // Довжина, немає великих, немає цифр, немає спецсимволів
    },
    {
        name: "Слабкий пароль у верхньому регістрі (case-insensitive)",
        input: "PASSWORD123!",
        expectedValid: false,
        expectedErrorsCount: 2 // Немає малих літер, це слабкий пароль
    },
    {
        name: "Порожній рядок",
        input: "",
        expectedValid: false,
        expectedErrorsCount: 5 // Довжина, великі, малі, цифри, спецсимволи
    },
    {
        name: "Пароль із пробілом",
        input: "Valid1! code",
        expectedValid: false,
        expectedErrorsCount: 1 // Містить пробіли
    },
    {
        name: "Слабкий пароль 'admin' з великої літери",
        input: "Admin123!",
        expectedValid: false,
        expectedErrorsCount: 1 // Це слабкий пароль
    }
];

// для запуску тестувальника
function runTests() {
    console.log("=== ЗАПУСК ТЕСТІВ ВАЛІДАТОРА ПАРОЛІВ ===\n");
    let passedCount = 0;

    testCases.forEach((test, index) => {
        const result = validatePassword(test.input);

        // Перевірка чи збігається статус valid та кількість помилок
        const isSuccess = result.valid === test.expectedValid &&
            result.errors.length === test.expectedErrorsCount;

        if (isSuccess) {
            console.log(`Тест ${index + 1} пройдено: "${test.name}"`);
            passedCount++;
        } else {
            console.log(` Тест ${index + 1} ПРОВАЛЕНО: "${test.name}"`);
            console.log(`   Очікували: valid=${test.expectedValid}, помилок=${test.expectedErrorsCount}`);
            console.log(`   Отримали:  valid=${result.valid}, помилок=${result.errors.length} (${JSON.stringify(result.errors)})`);
        }
    });

    console.log(`\nРезультат: ${passedCount} з ${testCases.length} тестів пройдено.`);
}

runTests();
