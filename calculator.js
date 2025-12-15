window.initCalculatorPage = function () {
    const types = document.querySelectorAll(".calc-type");
    const container = document.getElementById("calc-container");

    if (!types.length) return;

    function showLethalWarning(show) {
        const calcRight = document.querySelector('.calc-right');
        let warning = document.getElementById('lethal-warning');

        if (show) {
            if (!warning) {
                warning = document.createElement('div');
                warning.id = 'lethal-warning';
                warning.className = 'lethal-warning';
                warning.innerHTML = `
                    <img src="img/death.png" alt="Опасная доза">

                `;

                if (calcRight) {
                    calcRight.insertBefore(warning, calcRight.firstChild);
                }
            }
        } else {
            if (warning) {
                warning.remove();
            }
        }
    }
    function calculateBAC(weight, drinkStrength, volume, hours) {
        const pureAlcohol = volume * (drinkStrength / 100) * 0.789;
        const widmarkFactor = 0.7;
        const maxBAC = (pureAlcohol / (weight * widmarkFactor)).toFixed(2);
        const eliminationRate = 0.15;
        const currentBAC = Math.max(0, (maxBAC - (hours * eliminationRate)).toFixed(2));

        return {
            maxBAC: parseFloat(maxBAC),
            currentBAC: parseFloat(currentBAC),
            pureAlcohol: pureAlcohol.toFixed(1)
        };
    }

    function load(type) {
        types.forEach(t => t.classList.remove("active"));
        document.querySelector(`.calc-type[data-type="${type}"]`).classList.add("active");

        showLethalWarning(false);

        if (type === "widmark") {
            container.innerHTML = `
                <h3>Калькулятор алкоголя в крови</h3>
                <p style="font-size: 14px; color: #5a3626; margin-bottom: 15px;">
                    Расчёт с учётом времени и скорости выведения
                </p>
                <label>Вес тела (кг): <input id="weight" type="number" min="40" max="200" value="70"></label>
                <label>Крепость напитка (%): <input id="drink-strength" type="number" min="1" max="96" value="40"></label>
                <label>Выпито (мл): <input id="volume" type="number" min="0" value="500"></label>
                <label>Время после приёма (часов):
                    <input id="hours" type="range" min="0" max="24" value="2" step="0.5" style="width: 100%;">
                    <span id="hours-value">2 ч</span>
                </label>
                <button class="btn" id="calcBAC">Рассчитать</button>
                <div id="result" style="margin-top: 20px;"></div>
            `;

            const hoursSlider = document.getElementById('hours');
            const hoursValue = document.getElementById('hours-value');

            hoursSlider.addEventListener('input', function() {
                hoursValue.textContent = this.value + ' ч';
            });
            
            document.getElementById("calcBAC").onclick = () => {
                const weight = Number(document.getElementById("weight").value);
                const drinkStrength = Number(document.getElementById("drink-strength").value);
                const volume = Number(document.getElementById("volume").value);
                const hours = Number(document.getElementById("hours").value);

                if (weight && drinkStrength && volume) {
                    const result = calculateBAC(weight, drinkStrength, volume, hours);
                    let status = "";
                    let statusColor = "#4b2b1f";
                    let warningLevel = 0;
                    if (result.currentBAC < 0.3) {
                        status = "Норма";
                        statusColor = "green";
                        warningLevel = 0;
                    } else if (result.currentBAC < 0.5) {
                        status = "Лёгкое опьянение";
                        statusColor = "#ff9900";
                        warningLevel = 1;
                    } else if (result.currentBAC < 1.0) {
                        status = "Среднее опьянение";
                        statusColor = "#ff6600";
                        warningLevel = 2;
                    } else if (result.currentBAC < 2.0) {
                        status = "Сильное опьянение";
                        statusColor = "#ff3300";
                        warningLevel = 3;
                    } else if (result.currentBAC < 3.0) {
                        status = "Тяжёлое отравление";
                        statusColor = "#cc0000";
                        warningLevel = 4;
                    } else {
                        status = "Опасность для жизни";
                        statusColor = "#990000";
                        warningLevel = 5;
                    }

                    const scaleHTML = `
                        <div style="margin: 15px 0; padding: 15px; background: rgba(255,255,255,0.1); border-radius: 8px;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 12px;">
                                <span style="color: green;">0‰</span>
                                <span style="color: #ff9900;">0.3‰</span>
                                <span style="color: #ff6600;">0.5‰</span>
                                <span style="color: #ff3300;">1.0‰</span>
                                <span style="color: #cc0000;">2.0‰</span>
                                <span style="color: #990000;">3.0‰</span>
                                <span>5.0‰</span>
                            </div>
                            <div style="height: 20px; background: linear-gradient(to right, green, #ff9900, #ff6600, #ff3300, #cc0000, #990000); border-radius: 10px; position: relative;">
                                <div style="position: absolute; top: -5px; left: ${Math.min(result.currentBAC / 5 * 100, 100)}%; width: 3px; height: 30px; background: #000; transform: translateX(-50%);"></div>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-top: 5px; font-size: 12px;">
                                <span>Норма</span>
                                <span>Лёгкое</span>
                                <span>Среднее</span>
                                <span>Сильное</span>
                                <span>Тяжёлое</span>
                                <span>Опасность</span>
                            </div>
                        </div>
                    `;


                    const resultsHTML = `
                        <div style="margin: 15px 0;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                                <div style="text-align: center; flex: 1; padding: 10px; background: rgba(255,255,255,0.05); border-radius: 6px; margin: 0 5px;">
                                    <div style="font-size: 12px; color: #5a3626;">Текущий уровень</div>
                                    <div style="font-size: 24px; font-weight: bold; color: ${statusColor};">${result.currentBAC}‰</div>
                                    <div style="font-size: 14px; color: ${statusColor};">${status}</div>
                                </div>
                                <div style="text-align: center; flex: 1; padding: 10px; background: rgba(255,255,255,0.05); border-radius: 6px; margin: 0 5px;">
                                    <div style="font-size: 12px; color: #5a3626;">Пиковый уровень</div>
                                    <div style="font-size: 24px; font-weight: bold; color: #4b2b1f;">${result.maxBAC}‰</div>
                                    <div style="font-size: 14px; color: #5a3626;">сразу после приёма</div>
                                </div>
                            </div>

                            ${scaleHTML}

                            <div style="margin-top: 15px; padding: 10px; background: rgba(216, 171, 133, 0.2); border-radius: 6px;">
                                <div style="font-size: 14px; color: #5a3626; margin-bottom: 5px;">
                                    <strong>Детали расчёта:</strong>
                                </div>
                                <div style="font-size: 13px; color: #5a3626;">
                                    • Чистый спирт: ${result.pureAlcohol} г<br>
                                    • Скорость выведения: ~0.15‰ в час<br>
                                    • До нормы (0.3‰): ~${Math.max(0, ((result.currentBAC - 0.3) / 0.15).toFixed(1))} часов<br>
                                    • До полного выведения: ~${(result.currentBAC / 0.15).toFixed(1)} часов
                                </div>
                            </div>
                        </div>
                    `;

                    document.getElementById("result").innerHTML = resultsHTML;
                    showLethalWarning(result.currentBAC >= 5.0);

                } else {
                    document.getElementById("result").innerHTML =
                        '<div style="color: #cc0000; padding: 10px; background: rgba(255,0,0,0.1); border-radius: 6px;">Пожалуйста, заполните все поля</div>';
                }
            };
        }

        if (type === "heads") {
            container.innerHTML = `
                <h3>Расчёт голов и хвостов</h3>
                <p style="font-size: 14px; color: #5a3626; margin-bottom: 15px;">
                    Для сахарной браги
                </p>
                <label>Объём браги (л): <input id="mash-volume" type="number" min="1" step="0.5" value="10"></label>
                <label>Крепость браги (%): <input id="mash-strength" type="number" min="5" max="20" value="12" step="0.5"></label>
                <button class="btn" id="calcHeads">Рассчитать</button>
                <div id="result"></div>
            `;

            document.getElementById("calcHeads").onclick = () => {
                const mashVolume = Number(document.getElementById("mash-volume").value);
                const mashStrength = Number(document.getElementById("mash-strength").value);

                if (mashVolume && mashStrength) {
                    const totalAlcohol = mashVolume * (mashStrength / 100) * 0.789;

                    const headsPercent = 0.08;
                    const bodyPercent = 0.75;
                    const tailsPercent = 0.17;

                    const headsVolume = (totalAlcohol * headsPercent / 0.4).toFixed(2);
                    const bodyVolume = (totalAlcohol * bodyPercent / 0.4).toFixed(2);
                    const tailsVolume = (totalAlcohol * tailsPercent / 0.4).toFixed(2);

                    document.getElementById("result").innerHTML = `
                        <div style="margin: 15px 0;">
                            <div style="display: flex; align-items: center; margin: 10px 0; padding: 10px; background: rgba(255, 230, 230, 0.3); border-radius: 6px; border-left: 4px solid #cc0000;">

                                <div style="flex: 1;">
                                    <strong style="color: #cc0000;">Головы (первач):</strong><br>
                                    <span>${headsVolume} л (первые 8%)</span>
                                </div>
                            </div>

                            <div style="display: flex; align-items: center; margin: 10px 0; padding: 10px; background: rgba(230, 255, 230, 0.3); border-radius: 6px; border-left: 4px solid green;">

                                <div style="flex: 1;">
                                    <strong style="color: green;">Тело (основной продукт):</strong><br>
                                    <span>${bodyVolume} л (75% спирта)</span>
                                </div>
                            </div>

                            <div style="display: flex; align-items: center; margin: 10px 0; padding: 10px; background: rgba(255, 240, 200, 0.3); border-radius: 6px; border-left: 4px solid #cc8e62;">

                                <div style="flex: 1;">
                                    <strong style="color: #cc8e62;">Хвосты (последняя фракция):</strong><br>
                                    <span>${tailsVolume} л (последние 17%)</span>
                                </div>
                            </div>

                            <div style="font-size: 14px; color: #5a3626; margin-top: 15px; padding: 10px; background: rgba(216, 171, 133, 0.2); border-radius: 6px;">
                                <strong>Общая информация:</strong><br>
                                • Спирт в браге: ${totalAlcohol.toFixed(2)} кг<br>
                                • Головы отбирают до температуры 78°C<br>
                                • Тело отбирают при 78-85°C<br>
                                • Хвосты отбирают выше 85°C
                            </div>
                        </div>
                    `;
                } else {
                    document.getElementById("result").innerHTML =
                        '<div style="color: #cc0000;">Введите объём и крепость браги</div>';
                }
            };
        }

        if (type === "raw") {
            container.innerHTML = `
                <h3>Расчёт сахара для браги</h3>
                <p style="font-size: 14px; color: #5a3626; margin-bottom: 15px;">
                    Расчёт ингредиентов для сахарной браги
                </p>
                <label>Желаемый объём браги (л): <input id="target-volume" type="number" min="1" step="1" value="10"></label>
                <label>Желаемая крепость (%): <input id="target-strength" type="number" min="5" max="20" value="12" step="0.5"></label>
                <button class="btn" id="calcRaw">Рассчитать</button>
                <div id="result"></div>
            `;

            document.getElementById("calcRaw").onclick = () => {
                const targetVolume = Number(document.getElementById("target-volume").value);
                const targetStrength = Number(document.getElementById("target-strength").value);

                if (targetVolume && targetStrength) {

                    const alcoholDensity = 0.789;
                    const sugarToAlcohol = 0.51;
                    const practicalEfficiency = 0.85;
                    const neededAlcohol = targetVolume * (targetStrength / 100) * alcoholDensity;
                    const sugarNeeded = (neededAlcohol / sugarToAlcohol / practicalEfficiency).toFixed(1);
                    const sugarVolume = sugarNeeded * 0.6;
                    const waterNeeded = (targetVolume - sugarVolume).toFixed(1);
                    const yeastNeeded = Math.ceil(targetVolume * 7);
                    document.getElementById("result").innerHTML = `
                        <div style="margin: 15px 0;">
                            <div style="display: flex; align-items: center; margin: 10px 0; padding: 10px; background: rgba(255, 255, 200, 0.3); border-radius: 6px; border-left: 4px solid #ffcc00;">
                                <div style="width: 40px; text-align: center;">
                                    <img src="img/sugar.svg" alt="Сахар" style="width: 30px; height: 30px;">
                                </div>
                                <div style="flex: 1;">
                                    <strong style="color: #4b2b1f;">Сахар:</strong><br>
                                    <span>${sugarNeeded} кг (≈ ${(sugarNeeded * 7).toFixed(0)} стаканов)</span>
                                </div>
                            </div>

                            <div style="display: flex; align-items: center; margin: 10px 0; padding: 10px; background: rgba(200, 230, 255, 0.3); border-radius: 6px; border-left: 4px solid #4a90e2;">
                                <div style="width: 40px; text-align: center;">
                                    <img src="img/water.svg" alt="Вода" style="width: 30px; height: 30px;">
                                </div>
                                <div style="flex: 1;">
                                    <strong style="color: #4a90e2;">Вода:</strong><br>
                                    <span>${waterNeeded} л (температура 25-30°C)</span>
                                </div>
                            </div>

                            <div style="display: flex; align-items: center; margin: 10px 0; padding: 10px; background: rgba(255, 230, 200, 0.3); border-radius: 6px; border-left: 4px solid #cc8e62;">
                                <div style="width: 40px; text-align: center;">
                                    <img src="img/yeast.svg" alt="Дрожжи" style="width: 30px; height: 30px;">
                                </div>
                                <div style="flex: 1;">
                                    <strong style="color: #cc8e62;">Дрожжи:</strong><br>
                                    <span>${yeastNeeded} г прессованных или ${(yeastNeeded / 5).toFixed(0)} г сухих</span>
                                </div>
                            </div>

                            <div style="font-size: 14px; color: #5a3626; margin-top: 15px; padding: 10px; background: rgba(216, 171, 133, 0.2); border-radius: 6px;">
                                <strong>Ожидаемые результаты:</strong><br>
                                • Объём браги: ${targetVolume} л<br>
                                • Крепость браги: ${targetStrength}%<br>
                                • Спирт в браге: ${neededAlcohol.toFixed(2)} кг<br>
                                • Выход 40% дистиллята: ${(neededAlcohol / 0.4).toFixed(1)} л<br>
                                • Брожение: 5-10 дней при 20-28°C
                            </div>
                        </div>
                    `;
                } else {
                    document.getElementById("result").innerHTML =
                        '<div style="color: #cc0000;">Введите объём и крепость браги</div>';
                }
            };
        }
    }

    types.forEach(t =>
        t.addEventListener("click", () =>
            load(t.dataset.type)
        )
    );
    if (types.length > 0) {
        load(types[0].dataset.type);
    }
};