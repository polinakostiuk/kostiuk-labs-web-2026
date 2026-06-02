const usernameInput = document.getElementById("username");
const loadBtn = document.getElementById("load");
const resultEl = document.getElementById("result");

let currentController = null;
/* показати повідомлення про помилку */
function showError(message) {
    resultEl.textContent = "";

    const error = document.createElement("p");
    error.className = "error";
    error.textContent = message;

    resultEl.appendChild(error);
}
/* показати повідомлення про завантаження */
function showLoading() {
    resultEl.textContent = "";

    const loading = document.createElement("p");
    loading.className = "status";
    loading.textContent = "Завантаження...";

    resultEl.appendChild(loading);
}
/* найпопулярніша мова */
function getMostPopularLanguage(repos) {
    const languages = new Map();

    repos.forEach(repo => {
        if (!repo.language) return;

        languages.set(
            repo.language,
            (languages.get(repo.language) || 0) + 1
        );
    });

    let popularLanguage = "Немає даних";
    let maxCount = 0;

    for (const [language, count] of languages) {
        if (count > maxCount) {
            maxCount = count;
            popularLanguage = language;
        }
    }

    return popularLanguage;
}
/* сумарні зірки */
function getTotalStars(repos) {
    return repos.reduce(
        (sum, repo) => sum + repo.stargazers_count,
        0
    );
}
/* топ-3 репозиторіїв */
function getTopRepos(repos) {
    return [...repos]
        .sort(
            (a, b) =>
                b.stargazers_count - a.stargazers_count
        )
        .slice(0, 3);
}

function renderDashboard(user, repos) {
    resultEl.textContent = "";

    const profile = document.createElement("div");
    profile.className = "profile";

    const avatar = document.createElement("img");
    avatar.src = user.avatar_url;
    avatar.alt = user.login;

    const info = document.createElement("div");

    const name = document.createElement("h2");
    name.textContent = user.name || user.login;

    const bio = document.createElement("p");
    bio.textContent = user.bio || "Біографія відсутня";

    info.append(name, bio);
    profile.append(avatar, info);

    resultEl.appendChild(profile);

    const stats = document.createElement("div");
    stats.className = "stats";

    const statData = [
        {
            label: "Репозиторії",
            value: user.public_repos
        },
        {
            label: "Популярна мова",
            value: getMostPopularLanguage(repos)
        },
        {
            label: "Всього зірок",
            value: getTotalStars(repos)
        }
    ];

    statData.forEach(item => {
        const stat = document.createElement("div");
        stat.className = "stat";

        const label = document.createElement("div");
        label.className = "label";
        label.textContent = item.label;

        const value = document.createElement("div");
        value.className = "value";
        value.textContent = item.value;

        stat.append(label, value);
        stats.appendChild(stat);
    });

    resultEl.appendChild(stats);

    const topReposContainer =
        document.createElement("div");

    topReposContainer.className = "top-repos";

    const title = document.createElement("h3");
    title.textContent = "Топ-3 репозиторії";

    topReposContainer.appendChild(title);

    const topRepos = getTopRepos(repos);

    topRepos.forEach(repo => {
        const repoDiv = document.createElement("div");
        repoDiv.className = "repo";

        const repoName =
            document.createElement("div");

        repoName.className = "name";
        repoName.textContent = repo.name;

        const repoDesc =
            document.createElement("div");

        repoDesc.className = "desc";
        repoDesc.textContent =
            repo.description || "Без опису";

        const repoStars =
            document.createElement("div");

        repoStars.className = "stars";
        repoStars.textContent =
            `⭐ ${repo.stargazers_count}`;

        repoDiv.append(
            repoName,
            repoDesc,
            repoStars
        );

        topReposContainer.appendChild(repoDiv);
    });

    resultEl.appendChild(topReposContainer);
}

loadBtn.addEventListener("click", async () => {
    const username = usernameInput.value.trim();

    // Валідація
    if (!username) {
        showError("Введіть username");
        return;
    }

    if (username.includes(" ")) {
        showError(
            "Username не повинен містити пробілів"
        );
        return;
    }

    // Скасування попереднього запиту
    if (currentController) {
        currentController.abort();
    }

    currentController = new AbortController();

    const { signal } = currentController;

    showLoading();
    loadBtn.disabled = true;

    const startTime = performance.now();

    try {
        const profileUrl =
            `https://api.github.com/users/${username}`;

        const reposUrl =
            `https://api.github.com/users/${username}/repos?per_page=100`;

        const [profileResponse, reposResponse] =
            await Promise.all([
                fetch(profileUrl, { signal }),
                fetch(reposUrl, { signal })
            ]);

        if (!profileResponse.ok) {
            if (profileResponse.status === 404) {
                throw new Error(
                    "Користувача не існує"
                );
            }

            if (profileResponse.status === 403) {
                throw new Error(
                    "Перевищено rate limit, спробуйте через годину"
                );
            }

            throw new Error(
                `Помилка: ${profileResponse.status}`
            );
        }

        if (!reposResponse.ok) {
            if (reposResponse.status === 404) {
                throw new Error(
                    "Користувача не існує"
                );
            }

            if (reposResponse.status === 403) {
                throw new Error(
                    "Перевищено rate limit, спробуйте через годину"
                );
            }

            throw new Error(
                `Помилка: ${reposResponse.status}`
            );
        }

        const [user, repos] = await Promise.all([
            profileResponse.json(),
            reposResponse.json()
        ]);

        renderDashboard(user, repos);

        const endTime = performance.now();

        console.log(
            `Час виконання: ${(endTime - startTime).toFixed(2)} ms`
        );
    } catch (error) {
        if (error.name === "AbortError") {
            console.log(
                "Попередній запит скасовано"
            );
            return;
        }

        showError(error.message);
    } finally {
        loadBtn.disabled = false;
    }
});