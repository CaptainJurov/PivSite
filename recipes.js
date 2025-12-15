window.initRecipesPage = function () {
    console.log("initRecipesPage вызвана");

    let RECIPES = {};
    let currentRecipe = null;
    let stepsVisible = false;

    setTimeout(() => {
        const recipeButtonsContainer = document.getElementById('recipe-buttons-container');
        const volumeInput = document.getElementById('recipe-volume');
        const ingredientsBlock = document.getElementById('ingredients');
        const title = document.getElementById('recipe-title');
        const volumeInfo = document.getElementById('recipe-volume-info');
        const showStepsBtn = document.getElementById('show-steps-btn');
        const stepsContainer = document.getElementById('recipe-steps');

        // Создаем блок для описания рецепта
        const descriptionBlock = document.createElement('div');
        descriptionBlock.className = 'recipe-description';
        if (title && title.parentNode) {
            title.parentNode.insertBefore(descriptionBlock, title.nextSibling);
        }

        function formatAmount(value, unit) {
            if (value === 0) return 'по необходимости';
            if (unit === 'л') return value.toFixed(2) + ' л';
            if (unit === 'кг') return value.toFixed(2) + ' кг';
            if (unit === 'г/л') return Math.round(value) + ' г/л';
            return Math.round(value) + ' ' + unit;
        }

        function calculateAmounts(recipeKey, volume) {
            const recipe = RECIPES[recipeKey];
            if (!recipe) return {};

            const amounts = {};
            recipe.ingredients.forEach(ing => {
                amounts[ing.key] = ing.perLiter * volume;
            });

            return amounts;
        }

        function renderIngredients() {
            if (!currentRecipe || !RECIPES[currentRecipe]) {
                title.textContent = 'Выберите рецепт';
                descriptionBlock.innerHTML = '';
                volumeInfo.textContent = 'Укажите объём напитка, чтобы увидеть количество ингредиентов.';
                ingredientsBlock.innerHTML = '';
                stepsContainer.style.display = 'none';
                showStepsBtn.style.display = 'none';
                return;
            }

            const recipe = RECIPES[currentRecipe];
            const volume = parseFloat(volumeInput.value) || 5;

            title.textContent = recipe.name;
            descriptionBlock.innerHTML = `
                <p class="recipe-desc">${recipe.description}</p>
                <div class="recipe-notes">
                    <strong>Примечания:</strong>
                    <pre>${recipe.notes}</pre>
                </div>
            `;

            volumeInfo.textContent = `Расчёт на ${volume} л готового напитка:`;

            const calculated = calculateAmounts(currentRecipe, volume);

            ingredientsBlock.innerHTML = recipe.ingredients
                .map(ing => {
                    const amount = calculated[ing.key];
                    return `
                    <div class="ingredient-item">
                        <img src="${ing.icon}" alt="${ing.label}">
                        <p>${ing.label}: <strong>${formatAmount(amount, ing.unit)}</strong></p>
                    </div>
                `;
                })
                .join('');

            if (recipe.steps && recipe.steps.length > 0) {
                showStepsBtn.style.display = 'block';
                showStepsBtn.textContent = stepsVisible ? 'Скрыть этапы' : 'Показать этапы';

                if (stepsVisible) renderSteps();
            } else {
                showStepsBtn.style.display = 'none';
                stepsContainer.style.display = 'none';
            }
        }

        function renderSteps() {
            if (!currentRecipe || !RECIPES[currentRecipe] || !RECIPES[currentRecipe].steps) {
                stepsContainer.style.display = 'none';
                return;
            }

            const recipe = RECIPES[currentRecipe];

            stepsContainer.innerHTML = recipe.steps
                .map((step, index) => `
                    <section class="step">
                        <h3>${step.title}</h3>
                        <div class="step-content">${step.content}</div>
                    </section>
                `)
                .join('');

            stepsContainer.style.display = 'block';
        }

        function loadRecipes() {
            return fetch('recipes.json')
                .then(response => {
                    if (!response.ok) throw new Error('Не удалось загрузить рецепты');
                    return response.json();
                })
                .then(data => {
                    RECIPES = data;
                    createRecipeButtons();
                    if (Object.keys(RECIPES).length > 0) {
                        selectRecipe(Object.keys(RECIPES)[0]);
                    }
                })
                .catch(error => {
                    console.error('Ошибка загрузки рецептов:', error);
                    recipeButtonsContainer.innerHTML = `
                        <div class="error-message">
                            <p>Не удалось загрузить рецепты</p>
                        </div>
                    `;
                });
        }

        function createRecipeButtons() {
            if (!recipeButtonsContainer) return;

            recipeButtonsContainer.innerHTML = '';

            Object.keys(RECIPES).forEach(recipeKey => {
                const recipe = RECIPES[recipeKey];
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'btn';
                button.dataset.recipe = recipeKey;
                button.textContent = recipe.name.split(' ')[0];

                button.addEventListener('click', () => {
                    selectRecipe(recipeKey);
                });

                recipeButtonsContainer.appendChild(button);
            });
        }

        function selectRecipe(recipeKey) {
            const allButtons = document.querySelectorAll('#recipe-buttons-container .btn');
            allButtons.forEach(b => b.classList.remove('active'));

            const selectedButton = document.querySelector(`#recipe-buttons-container .btn[data-recipe="${recipeKey}"]`);
            if (selectedButton) selectedButton.classList.add('active');

            currentRecipe = recipeKey;
            stepsVisible = false;
            renderIngredients();
        }

        if (volumeInput) {
            volumeInput.addEventListener('input', () => {
                if (currentRecipe) renderIngredients();
            });
        }

        if (showStepsBtn) {
            showStepsBtn.addEventListener('click', () => {
                stepsVisible = !stepsVisible;
                showStepsBtn.textContent = stepsVisible ? 'Скрыть этапы' : 'Показать этапы';

                if (stepsVisible) {
                    renderSteps();
                } else {
                    stepsContainer.style.display = 'none';
                }
            });
        }

        loadRecipes();

    }, 50);
};